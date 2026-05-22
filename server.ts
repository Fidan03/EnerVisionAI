import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini SDK with telemetry header if key is available
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (GEMINI_API_KEY) {
  console.log("EnerVision AI backend: GEMINI_API_KEY detected. AI recommendations enabled.");
  ai = new GoogleGenAI({
    apiKey: GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.log("EnerVision AI backend: GEMINI_API_KEY NOT detected. Running in Smart Heuristic Mode.");
}

// In-memory data store for the MVP
let buildings = [
  {
    id: "b1",
    name: "Pacific Plaza Office Tower",
    type: "office",
    latitude: 37.7749,
    longitude: -122.4194, // San Francisco, CA
    areaSqm: 18500,
    monthlyElectricityBill: 24500,
    occupancyPercent: 82,
    hvacAgeYears: 12,
    tariffOffPeak: 0.09,
    tariffStandard: 0.14,
    tariffPeak: 0.28
  },
  {
    id: "b2",
    name: "Metropolitan Medical Center",
    type: "hospital",
    latitude: 34.0522,
    longitude: -118.2437, // Los Angeles, CA
    areaSqm: 32000,
    monthlyElectricityBill: 68000,
    occupancyPercent: 95,
    hvacAgeYears: 6,
    tariffOffPeak: 0.10,
    tariffStandard: 0.16,
    tariffPeak: 0.32
  },
  {
    id: "b3",
    name: "Lakeside Corporate Park",
    type: "factory",
    latitude: 41.8781,
    longitude: -87.6298, // Chicago, IL
    areaSqm: 24000,
    monthlyElectricityBill: 41200,
    occupancyPercent: 70,
    hvacAgeYears: 16,
    tariffOffPeak: 0.08,
    tariffStandard: 0.12,
    tariffPeak: 0.24
  }
];

// Helper to estimate environmental data based on latitude and longitude
// Can hit NASA POWER API or simulate logically if timeout/error occurs.
async function fetchEnvironmentalData(lat: number, lng: number, type: string, area: number, hvacAge: number): Promise<any> {
  const url = `https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=T2M,RH2M,ALLSKY_SFC_SW_DWN,WS10M&community=SB&longitude=${lng}&latitude=${lat}&format=JSON`;
  
  let temperature = 21.5;
  let humidity = 62;
  let solarRadiation = 210;
  let windSpeed = 4.2;
  let usedNasa = false;

  try {
    // Attempt dynamic fetch to NASA POWER API with a 3 second timeout
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 3500);
    
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(id);

    if (response.ok) {
      const data = await response.json();
      const params = data?.properties?.parameter;
      if (params) {
        // T2M contains annual climatology. Let's find annual key or average
        if (params.T2M && params.T2M.ANN) temperature = params.T2M.ANN;
        if (params.RH2M && params.RH2M.ANN) humidity = params.RH2M.ANN;
        // Solar radiation is returned in kWh/m²/day, convert equivalent scale or use
        if (params.ALLSKY_SFC_SW_DWN && params.ALLSKY_SFC_SW_DWN.ANN) solarRadiation = params.ALLSKY_SFC_SW_DWN.ANN * 60; // scale roughly to W/m² scale
        if (params.WS10M && params.WS10M.ANN) windSpeed = params.WS10M.ANN;
        usedNasa = true;
      }
    }
  } catch (err) {
    console.log("NASA POWER API fetch bypassed or failed, utilizing geographical climate heuristics.");
  }

  // If NASA power failed or we want to calibrate, add geographical heuristic offsets:
  if (!usedNasa) {
    const absoluteLat = Math.abs(lat);
    // Rough thermal climate lines
    if (absoluteLat < 15) { // Tropical/Equator
      temperature = 28.5 + (Math.sin(lng) * 2);
      humidity = 78;
      solarRadiation = 280;
      windSpeed = 3.1;
    } else if (absoluteLat < 35) { // Subtropical / Southern US / Mediterranean
      temperature = 22.0 + (Math.sin(lng) * 3);
      humidity = 55;
      solarRadiation = 250;
      windSpeed = 3.8;
    } else if (absoluteLat < 50) { // Temperate
      temperature = 14.2 + (Math.sin(lng) * 4);
      humidity = 64;
      solarRadiation = 180;
      windSpeed = 4.5;
    } else { // High Latitudes
      temperature = 6.4 + (Math.sin(lng) * 3);
      humidity = 70;
      solarRadiation = 110;
      windSpeed = 5.2;
    }
  }

  // Derive Satellite Environmental Scores based on location, building parameters
  // Roof Solar exposure score is determined by solar radiation and building area
  const baseRoofScore = Math.min(100, Math.round((solarRadiation / 350) * 100));
  const roofSolarExposureScore = Math.max(20, Math.min(100, Math.round(baseRoofScore * (1 + (area > 20000 ? 0.1 : -0.1)))));

  // Urban heat exposure score: lower latitudes and bigger industrial/mall buildings have higher scores
  const isUrbanType = ["mall", "office", "hospital"].includes(type);
  const urbanHeatScore = Math.min(100, Math.max(10, Math.round(
    (temperature > 20 ? 60 : 30) + (isUrbanType ? 25 : 5) + (Math.abs(lng) % 15)
  )));

  // Cooling demand risk: based on temperature, roof solar exposure, and hvac age
  let riskVal = (temperature * 2.5) + (roofSolarExposureScore * 0.3) + (hvacAge * 1.5);
  let coolingDemandRisk: 'Low' | 'Medium' | 'High' | 'Extreme' = 'Low';
  if (riskVal > 115) coolingDemandRisk = 'Extreme';
  else if (riskVal > 85) coolingDemandRisk = 'High';
  else if (riskVal > 55) coolingDemandRisk = 'Medium';

  // Peak heat window estimation
  let peakHeatWindow = "13:00 - 16:30";
  if (lat > 0) {
    peakHeatWindow = "12:30 - 16:00";
  } else {
    peakHeatWindow = "13:30 - 17:00";
  }

  // Weather-adjusted HVAC load estimate in kW
  const weatherAdjustedHvacLoadEstimate = Math.round(
    (area * 0.045) * (1 + (temperature - 21) * 0.04) * (1 + (humidity - 50) * 0.01)
  );

  return {
    temperature: parseFloat(temperature.toFixed(1)),
    humidity: parseFloat(humidity.toFixed(1)),
    solarRadiation: parseFloat(solarRadiation.toFixed(1)),
    windSpeed: parseFloat(windSpeed.toFixed(1)),
    urbanHeatScore,
    roofSolarExposureScore,
    coolingDemandRisk,
    peakHeatWindow,
    weatherAdjustedHvacLoadEstimate,
    usedNasa
  };
}

// Generate smart heuristic recommendations if Gemini is not configured
function getHeuristicRecommendations(b: any, env: any): any[] {
  const recommendations = [];
  const wastePercent = calculateWasteScoreAndSavings(b, env).wasteRiskScore;

  // Rec 1: Pre-cooling based on custom electricity tariff rates
  if (b.tariffPeak - b.tariffStandard > 0.05) {
    const saving = Math.round(b.monthlyElectricityBill * 0.045);
    recommendations.push({
      title: "Pre-cool building before peak tariff hours",
      description: `Target optimal air thermal mass storage by reducing setpoints by 1.5°C between 10:00 and 12:00, then cooling conservatively at peak standard rates. Avoids expensive pricing window during ${env.peakHeatWindow}.`,
      priority: "High",
      estimatedMonthlySaving: saving,
      difficulty: "Easy",
      reason: `Peak electricity tariff is $${b.tariffPeak}/kWh compared to Standard $${b.tariffStandard}/kWh. Highly effective load shift strategy.`
    });
  }

  // Rec 2: HVAC load reduction during peak pricing
  const peakTimeSaving = Math.round(b.monthlyElectricityBill * 0.05);
  recommendations.push({
    title: "Shed HVAC load during critical periods",
    description: `Temporarily shift HVAC temperature setpoints up by 1.0°C during the afternoon peak window (${env.peakHeatWindow}) to minimize compressor mechanical stress and high tariff penalties.`,
    priority: "High",
    estimatedMonthlySaving: peakTimeSaving,
    difficulty: "Easy",
    reason: `Aligns cooling setpoints during the hottest period with satellite-derived urban heat score of ${env.urbanHeatScore}/100.`
  });

  // Rec 3: High cooling risk weather activation
  if (env.coolingDemandRisk === 'High' || env.coolingDemandRisk === 'Extreme') {
    const riskSaving = Math.round(b.monthlyElectricityBill * 0.03);
    recommendations.push({
      title: "Mitigate extreme rooftop heat loads",
      description: `Rooftop has high solar exposure (${env.roofSolarExposureScore}/100 W/m²). Engage cooling tower blowdowns earlier and ensure ventilation dampers are regulated to curb radiant roof warmth intake.`,
      priority: "Medium",
      estimatedMonthlySaving: riskSaving,
      difficulty: "Medium",
      reason: `Rooftop thermal exposure is extremely intense. Adjusting bypass valves mitigates condenser scaling during peak cooling.`
    });
  }

  // Rec 4: Occupancy adjustments
  if (b.occupancyPercent < 85) {
    const occSaving = Math.round(b.monthlyElectricityBill * (0.003 * (100 - b.occupancyPercent)));
    recommendations.push({
      title: "Zone-based occupancy scheduling",
      description: `Lessen cooling air volume flow in sparse zones during business cycles. Reduce ventilation fan speeds on partial-volume schedules to align with current ${b.occupancyPercent}% occupancy levels.`,
      priority: "Medium",
      estimatedMonthlySaving: Math.max(120, occSaving),
      difficulty: "Medium",
      reason: `Building occupancy averages ${b.occupancyPercent}%, showing notable potential to lower empty-zone thermal delivery.`
    });
  }

  // Rec 5: Old Equipment maintenance
  if (b.hvacAgeYears > 10) {
    const maintSaving = Math.round(b.monthlyElectricityBill * 0.055);
    recommendations.push({
      title: "HVAC condenser tune-up and sensor calibration",
      description: `Old systems experience up to 15% efficiency decay over 10 years. Administer immediate sensor recalibration and verify thermal expansion valve fluid pressure to eliminate mechanical friction.`,
      priority: "High",
      estimatedMonthlySaving: maintSaving,
      difficulty: "Hard",
      reason: `HVAC system is ${b.hvacAgeYears} years old. Minor system wear is causing disproportionately high standard energy drag.`
    });
  } else {
    // Newer system optimization
    const fineSaving = Math.round(b.monthlyElectricityBill * 0.025);
    recommendations.push({
      title: "Optimize heat recovery loop sequences",
      description: "Ensure the air-side loop bypass matches cooling coils feedback. Set dynamic enthalpy controls for free outdoor air cooling.",
      priority: "Low",
      estimatedMonthlySaving: fineSaving,
      difficulty: "Easy",
      reason: `HVAC is relatively modern (${b.hvacAgeYears} years old), focus is on control sequence refinement rather than compressor wear.`
    });
  }

  // Rec 6: Abnormal night load
  if (b.type === "office" || b.type === "university" || b.type === "mall") {
    const nightSaving = Math.round(b.monthlyElectricityBill * 0.04);
    recommendations.push({
      title: "Enforce nighttime deep setback schedule",
      description: "Enforce a night shutdown sequence from 22:00 to 06:00, capping nighttime indoor temperature allowances at 28.5°C. Cut unnecessary exhaust fans and idle dampers completely.",
      priority: "High",
      estimatedMonthlySaving: nightSaving,
      difficulty: "Easy",
      reason: "Non-24/7 properties suffer substantial waste through continuous idle run-times."
    });
  }

  return recommendations;
}

// Deep savings mathematics
function calculateWasteScoreAndSavings(b: any, env: any) {
  // Let's determine a clear "Energy Waste Risk Score (0 to 100)"
  let agePenalty = Math.min(30, b.hvacAgeYears * 1.8);
  let occupancyPenalty = Math.max(5, Math.min(25, (100 - b.occupancyPercent) * 0.4));
  let coolingRiskPenalty = env.coolingDemandRisk === 'Extreme' ? 25 : env.coolingDemandRisk === 'High' ? 18 : env.coolingDemandRisk === 'Medium' ? 10 : 3;
  let tariffPenalty = (b.tariffPeak - b.tariffOffPeak > 0.15) ? 20 : 10;
  
  let wasteRiskScore = Math.round(agePenalty + occupancyPenalty + coolingRiskPenalty + tariffPenalty);
  wasteRiskScore = Math.max(15, Math.min(95, wasteRiskScore)); // bounded beautifully

  // Savings rate calculation requested:
  // - Base savings rate: 8%
  // - Add up to 8% if waste risk is high (e.g., wasteRiskScore / 100 * 8%)
  // - Add up to 5% if HVAC is old (e.g. Math.min(5, (b.hvacAgeYears / 25) * 5))
  // - Add up to 3% if satellite heat exposure (roofSolarExposureScore) is high (e.g. (roofSolarExposureScore / 100) * 3%)
  // - Maximum estimated savings should be capped at 24%
  const wasteRiskAddition = (wasteRiskScore / 100) * 8;
  const oldHvacAddition = Math.min(5, (b.hvacAgeYears / 20) * 5);
  const heatExposureAddition = (env.roofSolarExposureScore / 100) * 3;

  let savingsRate = 8 + wasteRiskAddition + oldHvacAddition + heatExposureAddition;
  savingsRate = Math.min(24, Math.round(savingsRate * 10) / 10); // cap at 24% and round tenths

  const monthlySavings = (b.monthlyElectricityBill * (savingsRate / 100));
  const annualSavings = monthlySavings * 12;

  // CO2 reduction = estimated kWh saved × local emissions factor
  // avg electricity price = $0.12/kWh
  // emissions factor = 0.42 kg CO2 per kWh
  const estimatedMonthlyKwhSaved = monthlySavings / 0.12;
  const estimatedAnnualKwhSaved = estimatedMonthlyKwhSaved * 12;
  const co2ReductionKg = Math.round(estimatedAnnualKwhSaved * 0.42);

  return {
    wasteRiskScore,
    savingsRate,
    monthlySavings: Math.round(monthlySavings),
    annualSavings: Math.round(annualSavings),
    estimatedAnnualKwhSaved: Math.round(estimatedAnnualKwhSaved),
    co2ReductionKg
  };
}

// Daily scheduling generator based on parameters
function generateDailySchedule(b: any, env: any): any[] {
  // Generate daily tariff-aware HVAC schedule period actions
  const is24Seven = b.type === "hospital" || b.type === "hotel";
  
  return [
    {
      timeWindow: "22:00 - 06:00",
      action: is24Seven ? "Deep Night Setback Sequence" : "Complete Standby Setback & Damper Hold",
      status: "optimal",
      description: is24Seven 
        ? "Conserve thermal output in non-critical corridors; shift default thermostat to 27.5°C."
        : "Turn off compressor systems; lock fresh-air intake dampers to retain cooled mass envelope.",
      powerTarget: "-45% Load"
    },
    {
      timeWindow: "06:00 - 09:00",
      action: "Morning Cool-Down & Damper Purge",
      status: "standby",
      description: `Incorporate exterior air flow cooling of only ${env.windSpeed} m/s during cool morning breeze. Transition setpoint to standard business parameters.`,
      powerTarget: "-10% Load"
    },
    {
      timeWindow: "09:00 - 12:00",
      action: "Predictive Thermal Pre-Cooling",
      status: "saving",
      description: `Run chiller at full baseline load before tariff rate spike. Pre-chill structure to 20°C utilizing low Standard tariff rate of $${b.tariffStandard}/kWh.`,
      powerTarget: "+15% Storage"
    },
    {
      timeWindow: "12:00 - 17:00",
      action: "Tariff Peak Shaving Control Sequence",
      status: "optimal",
      description: `Aggressively curb compressor load in alignment with satellite peak heat warning. Temperature setpoints safely drift to 24.5°C over peak peak tariff rate ($${b.tariffPeak}/kWh).`,
      powerTarget: "-25% Curtailment"
    },
    {
      timeWindow: "17:00 - 22:00",
      action: "Gradual Thermal Normalization",
      status: "conservative",
      description: "Return thermostat to standard comfortable operational setpoint. Maintain partial variable drive pump frequencies for ventilation.",
      powerTarget: "-15% Load"
    }
  ];
}

// Gemini Dynamic Recommendation API
async function generateAiRecommendations(building: any, env: any): Promise<any[]> {
  if (!ai) {
    return getHeuristicRecommendations(building, env);
  }

  const prompt = `
    You are an expert energy manager and building HVAC control technician.
    We are compiling a customized smart energy recommendation plan for the commercial building profile detailed below.
    
    === BUILDING DETAILS ===
    Name: "${building.name}"
    Type: "${building.type}" (e.g. office, hotel, mall, hospital, university, factory)
    Area: ${building.areaSqm} sqm
    Monthly Electricity Bill: $${building.monthlyElectricityBill}
    HVAC System Age: ${building.hvacAgeYears} years
    Occupancy: ${building.occupancyPercent}%
    Electricity Tariff Pricing Rate Details: 
      - Off-Peak Rate: $${building.tariffOffPeak}/kWh
      - Standard Rate: $${building.tariffStandard}/kWh
      - Peak Rate: $${building.tariffPeak}/kWh

    === SATELLITE & WEATER CLIMATE PROFILE ===
    Average Temperature: ${env.temperature}°C
    Average Humidity: ${env.humidity}%
    Solar Radiation: ${env.solarRadiation} W/m²
    Wind Speed: ${env.windSpeed} m/s
    Urban Heat Island Exposure Score: ${env.urbanHeatScore}/100
    Rooftop Solar Exposure Score: ${env.roofSolarExposureScore}/100
    Cooling Demand Risk Category: "${env.coolingDemandRisk}"
    Peak Heat Time Window: "${env.peakHeatWindow}"

    === TASK ===
    Generate 5 distinct, highly practical, and commercially impactful HVAC & building recommendations.
    Return exactly 5 recommendations in a JSON array.

    CRITICAL RULES:
    1. Focus on HVAC control schedules, electricity tariff peak-shaving, pre-cooling, occupancy zoning, maintenance actions, and rooftop heat containment actions.
    2. Tailor recommendations with specific values based on the building type:
       - Malls and Retail should focus on active shopping hours and cooling spikes.
       - Hospitals should preserve 24/7 patient thermal safety but look at recovery loops and heat recovery.
       - Factories should focus on industrial processes thermal dissipation.
       - Offices/Universities should focus on overnight shutdowns/setbacks.
    3. The estimatedMonthlySaving for each recommendation must be an integer, reasonably portioned so that the sum of the five does not exceed the overall calculated target monthly savings of the building. The bill represents $${building.monthlyElectricityBill}, so individual recommendations should typically save between 1% and 6% of the monthly bill ($${Math.round(building.monthlyElectricityBill * 0.01)} - $${Math.round(building.monthlyElectricityBill * 0.06)}).
    4. Provide actionable titles and thorough descriptions of exact strategies (temperatures, times, valve actions).
    5. Reason must explain how the recommendation is backed by the satellite metrics (heat score, rooftop solar exposure, etc.) or building tariff details.

    Format the JSON output to strictly match this response structure:
    [
      {
        "title": "Strategy Title",
        "description": "Specific HVAC instruction details...",
        "priority": "High" | "Medium" | "Low",
        "estimatedMonthlySaving": 350,
        "difficulty": "Easy" | "Medium" | "Hard",
        "reason": "Why this matches building age, tariff structure, or satellite data..."
      }
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional B2B Commercial Energy Consultant. Format your response strictly as a bulletproof JSON array of 5 HVAC optimizations.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              priority: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
              estimatedMonthlySaving: { type: Type.INTEGER },
              difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
              reason: { type: Type.STRING }
            },
            required: ["title", "description", "priority", "estimatedMonthlySaving", "difficulty", "reason"]
          }
        }
      }
    });

    const resultText = response.text ? response.text.trim() : "";
    if (resultText) {
      const parsed = JSON.parse(resultText);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error("Gemini API call failed or schema returned mismatch. Reverting to heuristic recommendations safely.", err);
  }

  return getHeuristicRecommendations(building, env);
}

// API Routes
app.get("/api/config-status", (req, res) => {
  res.json({
    geminiConfigured: !!ai,
    localTime: new Date().toISOString()
  });
});

app.get("/api/buildings", (req, res) => {
  res.json(buildings);
});

app.get("/api/buildings/:id", async (req, res) => {
  const b = buildings.find(item => item.id === req.params.id);
  if (!b) {
    return res.status(404).json({ error: "Building profile not found" });
  }

  try {
    const env = await fetchEnvironmentalData(b.latitude, b.longitude, b.type, b.areaSqm, b.hvacAgeYears);
    const metrics = calculateWasteScoreAndSavings(b, env);
    const schedule = generateDailySchedule(b, env);
    
    // Dynamically retrieve smart Gemini AI recommendations (fallback heuristics automatically active if no key)
    const recommendations = await generateAiRecommendations(b, env);

    // Compute active notifications/alerts (Only necessary alerts)
    const alerts = [];
    if (metrics.wasteRiskScore > 65) {
      alerts.push({
        id: "a1",
        type: "waste",
        severity: "critical",
        title: "High Energy Waste Exposure Flagged",
        description: `Overall energy waste risk score is at ${metrics.wasteRiskScore}/100. Corrective mechanical adjustments can slash bills up to ${metrics.savingsRate}%.`,
        value: `${metrics.wasteRiskScore}%`
      });
    }
    
    if (b.tariffPeak - b.tariffStandard > 0.10) {
      alerts.push({
        id: "a2",
        type: "tariff",
        severity: "warning",
        title: "Critical Afternoon Peak Tariff Active",
        description: `Peak tariff is highly penalized ($${b.tariffPeak}/kWh). Implement automated pre-cooling load shift immediately.`,
        value: `$${b.tariffPeak}/kWh`
      });
    }

    if (b.type === "office" || b.type === "university" || b.type === "mall") {
      alerts.push({
        id: "a3",
        type: "night",
        severity: "info",
        title: "Night HVAC Cut-Off System Hold",
        description: `Property type (${b.type}) can support off-hours setbacks between 22:00 and 06:00 to shave idle power drag.`,
        value: "Setback"
      });
    }

    if (b.hvacAgeYears > 12) {
      alerts.push({
        id: "a4",
        type: "maintenance",
        severity: "warning",
        title: "Mechanical HVAC Maintenance Risk High",
        description: `Compressor machinery is ${b.hvacAgeYears} years old. Diagnostic thermal logs predict refrigerant friction and sensor calibration gaps.`,
        value: `${b.hvacAgeYears} Years`
      });
    }

    if (env.roofSolarExposureScore > 75) {
      alerts.push({
        id: "a5",
        type: "heat",
        severity: "critical",
        title: "Extreme Satellite Rooftop Heat Load",
        description: `Satellite telemetry indicates major roof exposure of ${env.roofSolarExposureScore}/100. Thermostatic sensors should preempt solar gains by 45 minutes to avoid rapid cooling overload.`,
        value: `${env.roofSolarExposureScore}/100`
      });
    }

    res.json({
      building: b,
      environmental: env,
      metrics,
      recommendations,
      schedule,
      alerts
    });
  } catch (error: any) {
    res.status(500).json({ error: "Failed to compile building thermal profile", details: error.message });
  }
});

app.post("/api/buildings", async (req, res) => {
  const {
    name,
    type,
    latitude,
    longitude,
    areaSqm,
    monthlyElectricityBill,
    occupancyPercent,
    hvacAgeYears,
    tariffOffPeak,
    tariffStandard,
    tariffPeak
  } = req.body;

  if (!name || !type || !latitude || !longitude || !areaSqm || !monthlyElectricityBill) {
    return res.status(400).json({ error: "Missing required building parameters for profile analysis" });
  }

  const newId = "b_" + Date.now();
  const nextBuilding = {
    id: newId,
    name,
    type,
    latitude: parseFloat(latitude),
    longitude: parseFloat(longitude),
    areaSqm: parseFloat(areaSqm),
    monthlyElectricityBill: parseFloat(monthlyElectricityBill),
    occupancyPercent: parseFloat(occupancyPercent) || 85,
    hvacAgeYears: parseFloat(hvacAgeYears) || 5,
    tariffOffPeak: parseFloat(tariffOffPeak) || 0.08,
    tariffStandard: parseFloat(tariffStandard) || 0.12,
    tariffPeak: parseFloat(tariffPeak) || 0.20
  };

  buildings.push(nextBuilding);
  res.status(201).json(nextBuilding);
});

app.delete("/api/buildings/:id", (req, res) => {
  const initialLength = buildings.length;
  buildings = buildings.filter(item => item.id !== req.params.id);
  if (buildings.length === initialLength) {
    return res.status(404).json({ error: "No profile matches target ID" });
  }
  res.json({ success: true, deletedId: req.params.id });
});

// Serve frontend client
async function main() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EnerVision AI full-stack server active at http://0.0.0.0:${PORT}`);
  });
}

main().catch(err => {
  console.error("Critical server boot failure:", err);
});
