import { getEfficiencyLabel } from "./energyStatus";

export interface RenewableAssets {
  solarPanels: "Detected" | "Not Detected" | "Unknown";
  batteryStorage: "Detected" | "Not Detected" | "Unknown";
  heatPump: "Detected" | "Not Detected" | "Unknown";
  solarWaterHeating: "Detected" | "Not Detected" | "Unknown";
  evChargers: "Detected" | "Not Detected" | "Unknown";
  detectionConfidence: number;
}

export interface RenewablePotential {
  solarPotentialScore: number;
  roofSolarExposureScore: number;
  estimatedUsableRoofAreaSqm: number;
  shadingRisk: "Low" | "Medium" | "High";
  renewableUpgradePriority: number;
}

export interface RenewableTool {
  toolName: string;
  fit: "High" | "Medium" | "Low";
  estimatedCostMin: number;
  estimatedCostMax: number;
  estimatedAnnualSavings: number;
  estimatedPaybackYears: number;
  impact: "High" | "Medium" | "Low";
  difficulty: "Low" | "Medium" | "High";
  reason: string;
}

export interface BuildingFootprint {
  id: string; // e.g. "osm-12345"
  osmId: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  center: [number, number];
  footprint: [number, number][];
  coordinates: [number, number][]; // Keep compatible with user request
  areaSqm: number;
  monthlyElectricityBill: number;
  occupancyPercent: number;
  hvacAgeYears: number;
  energyEfficiencyScore: number;
  energyLabel: "Efficient" | "Moderate" | "Inefficient" | "Critical";
  wasteRiskScore: number;
  estimatedMonthlySavings: number;
  estimatedAnnualSavings: number;
  co2ReductionTons: number;
  status: string;
  address: string;
  
  // New Renewable Readiness metrics
  renewableAssets: RenewableAssets;
  renewablePotential: RenewablePotential;
  recommendedRenewableTools: RenewableTool[];
  renewablePotentialScore?: number;
}

/**
 * Computes a fast stable hash of the osmId to generate deterministic mock energy metrics. This allows
 * each real building roof footprint to maintain its same energy character and color throughout the session.
 */
function getHashFromOsmId(osmId: string): number {
  let hash = 0;
  for (let i = 0; i < osmId.length; i++) {
    hash = osmId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

const COMMON_STREETS = [
  "Neftchilar Avenue",
  "Nizami Street",
  "Uzeyir Hajibeyov Street",
  "Khaqani Street",
  "Rizvan Mammadov Street",
  "Huseyn Javid Avenue",
  "Zarifa Aliyeva Street",
  "Istiglaliyyat Street",
  "Rashid Behbudov Street"
];

const BUILDING_TYPES = [
  "Office",
  "Hotel",
  "Mall",
  "Hospital",
  "University",
  "Factory",
  "Commercial Complex",
  "Business Hub"
];

const STATUS_OPTIONS = {
  Efficient: ["Optimal State", "Fully Calibrated", "Standard Compliant"],
  Moderate: ["Needs Calibration", "HVAC Inefficient", "Minor Thermal Leak"],
  Inefficient: ["Needs Optimization", "High Envelope Waste", "Excess Peak Load"],
  Critical: ["Critical Heat Waste", "Urgent HVAC Retrofit", "Major Energy Leak"]
};

// HELPER FUNCTIONS FOR CALCULATING MVP RENEWABLE RECOMMENDATIONS
export function calculateSolarPVRecommendation(
  buildingAreaSqm: number,
  usableRoofSqm: number,
  shadingRisk: "Low" | "Medium" | "High",
  solarScore: number,
  monthlyBill: number,
  hash: number
): RenewableTool {
  // 1 kW requires ~6 sqm of roof area
  const capacityKW = Math.round((usableRoofSqm * 0.7) / 6);
  const costPerWatt = 1.40 + (hash % 4) * 0.10; // range $1.40 - $1.80
  const costMin = Math.round(capacityKW * 1000 * costPerWatt * 0.9);
  const costMax = Math.round(capacityKW * 1000 * costPerWatt * 1.1);
  
  // 1 kW generates ~1,500 kWh/year
  const generatedKWh = capacityKW * 1500;
  const annualSavings = Math.round(generatedKWh * 0.12); // standard Baku tariff approx representation

  const fit = shadingRisk === "Low" && solarScore > 65 ? "High" : shadingRisk === "High" ? "Low" : "Medium";
  const payback = annualSavings > 0 ? parseFloat((costMin / annualSavings).toFixed(1)) : 8.5;

  return {
    toolName: "Rooftop Solar PV Expansion",
    fit,
    estimatedCostMin: costMin,
    estimatedCostMax: costMax,
    estimatedAnnualSavings: annualSavings,
    estimatedPaybackYears: Math.max(3.5, Math.min(12, payback)),
    impact: annualSavings > 15000 ? "High" : annualSavings > 5000 ? "Medium" : "Low",
    difficulty: "Medium",
    reason: `Abundant roof space (${usableRoofSqm} m²) with ${shadingRisk} obstruction risk supports a profitable ${capacityKW} kWp system.`
  };
}

export function calculateBatteryRecommendation(
  buildingType: string,
  solarScore: number,
  hasSolarPanels: boolean,
  monthlyBill: number,
  hash: number
): RenewableTool {
  // Sized 100 - 500 kWh depending on electricity scale
  const capacityKWh = Math.min(500, Math.max(100, Math.round(monthlyBill / 80)));
  const costPerKWh = 300 + (hash % 6) * 50; // $300 - $600
  const costMin = capacityKWh * costPerKWh;
  const costMax = Math.round(costMin * 1.2);

  // Peak tariff shifting saves roughly 10% to 15% of annual bill
  const annualSavings = Math.round(monthlyBill * 12 * 0.11);
  const payback = parseFloat((costMin / annualSavings).toFixed(1));

  const isPeakCommercial = ["Office", "Mall", "Factory", "Hospital"].includes(buildingType);
  const fit = isPeakCommercial || hasSolarPanels ? "High" : "Medium";

  return {
    toolName: "Battery Energy Storage System (BESS)",
    fit,
    estimatedCostMin: costMin,
    estimatedCostMax: costMax,
    estimatedAnnualSavings: annualSavings,
    estimatedPaybackYears: Math.max(4.2, Math.min(10, payback)),
    impact: capacityKWh > 250 ? "High" : "Medium",
    difficulty: "High",
    reason: `Baku smart grid peak shifting of ${capacityKWh} kWh delivers significant high-tariff demand arbitrage savings.`
  };
}

export function calculateSolarWaterHeatingRecommendation(
  buildingType: string,
  hash: number
): RenewableTool {
  const isHighThermalUser = ["Hotel", "Hospital", "Gym", "Dormitory", "Restaurant", "Commercial Complex"].includes(buildingType);
  
  let costMin = 12000;
  let costMax = 28000;
  let annualSavings = 2500;

  if (["Hotel", "Hospital"].includes(buildingType)) {
    costMin = 65000;
    costMax = 185000;
    annualSavings = 22000;
  }

  const fit = isHighThermalUser ? "High" : "Low";
  const payback = parseFloat((costMin / annualSavings).toFixed(1));

  return {
    toolName: "Solar Water Thermal Heating",
    fit,
    estimatedCostMin: costMin,
    estimatedCostMax: costMax,
    estimatedAnnualSavings: annualSavings,
    estimatedPaybackYears: Math.max(3.8, Math.min(11, payback)),
    impact: isHighThermalUser ? "High" : "Low",
    difficulty: "Medium",
    reason: isHighThermalUser 
      ? `Large sanitary hot water demands for key commercial cycles make glazed collector retrofits highly lucrative.`
      : `Minimal sanitary hot water usage on site lowers priority for thermal collector retrofits.`
  };
}

export function calculateHeatPumpRecommendation(
  hvacAgeYears: number,
  efficiencyScore: number,
  buildingAreaSqm: number,
  hash: number
): RenewableTool {
  const needsThermalRenovation = hvacAgeYears > 10 || efficiencyScore < 60;
  
  let costMin = 25000;
  let costMax = 75000;
  let annualSavings = 4800;

  if (buildingAreaSqm > 15000) {
    costMin = 120000;
    costMax = 290000;
    annualSavings = 28000;
  } else if (buildingAreaSqm > 5000) {
    costMin = 60000;
    costMax = 130000;
    annualSavings = 11000;
  }

  const fit = needsThermalRenovation ? "High" : "Medium";
  const payback = parseFloat((costMin / annualSavings).toFixed(1));

  return {
    toolName: "Commercial Aerothermal Heat Pump",
    fit,
    estimatedCostMin: costMin,
    estimatedCostMax: costMax,
    estimatedAnnualSavings: annualSavings,
    estimatedPaybackYears: Math.max(5.0, Math.min(12, payback)),
    impact: buildingAreaSqm > 12000 ? "High" : "Medium",
    difficulty: "High",
    reason: `Replacing vintage heat compressors with modern aerothermal equipment (COP > 3.8) boosts building baseline rating.`
  };
}

export function calculateSmartControllerRecommendation(
  efficiencyScore: number,
  hasAssets: boolean,
  hash: number
): RenewableTool {
  const costMin = 8000;
  const costMax = 22000;
  const annualSavings = 2900;
  
  const fit = efficiencyScore < 75 || hasAssets ? "High" : "Medium";
  const payback = parseFloat((costMin / annualSavings).toFixed(1));

  return {
    toolName: "AI IoT Smart Peak Controller",
    fit,
    estimatedCostMin: costMin,
    estimatedCostMax: costMax,
    estimatedAnnualSavings: annualSavings,
    estimatedPaybackYears: Math.max(2.1, Math.min(6, payback)),
    impact: "Medium",
    difficulty: "Low",
    reason: `Applies machine learning scheduling to staging HVAC systems, eliminating unneeded night standby loads.`
  };
}

export function calculateEVSolarCanopyRecommendation(
  buildingType: string,
  hash: number
): RenewableTool {
  const isPublicTerminal = ["Mall", "Office", "University", "Hotel", "Hospital", "Commercial Complex"].includes(buildingType);
  
  const costMin = 45000;
  const costMax = 115000;
  const annualSavings = 9400;

  const fit = isPublicTerminal ? "High" : "Medium";
  const payback = parseFloat((costMin / annualSavings).toFixed(1));

  return {
    toolName: "Solar Canopy EV Parking Station",
    fit,
    estimatedCostMin: costMin,
    estimatedCostMax: costMax,
    estimatedAnnualSavings: annualSavings,
    estimatedPaybackYears: Math.max(4.5, Math.min(11, payback)),
    impact: "Medium",
    difficulty: "Medium",
    reason: `Engages visiting customers and personnel with shade parking while selling local canopy solar generation.`
  };
}

export function assignMockEnergyData(
  osmId: string,
  rawName: string | undefined,
  rawType: string | undefined,
  center: [number, number],
  footprint: [number, number][]
): BuildingFootprint {
  const hash = getHashFromOsmId(osmId);

  // Generate deterministic name
  let name = rawName || "";
  const typeIndex = hash % BUILDING_TYPES.length;
  const derivedType = rawType || BUILDING_TYPES[typeIndex];

  if (!name) {
    name = `Baku ${derivedType} #${osmId.slice(-4)}`;
  }

  // Energy Score between 35 and 95
  const energyEfficiencyScore = 35 + (hash % 61); // 35 to 95
  const energyLabel = getEfficiencyLabel(energyEfficiencyScore);

  // Waste risk score inversely correlated helper
  const baseWasteRisk = Math.round(100 - energyEfficiencyScore);
  const wasteRiskAdjustment = (hash % 15) - 7;
  const wasteRiskScore = Math.min(98, Math.max(10, baseWasteRisk + wasteRiskAdjustment));

  // Floor area in square meters
  const areaSqm = 1500 + (hash % 28500);

  // Monthly electricity bill deterministic metric
  const energyMultiplier = (100 - energyEfficiencyScore) / 100;
  const monthlyElectricityBill = Math.round((areaSqm * 1.5 * energyMultiplier) + 3000 + (hash % 12000));

  // Occupancy rate & HVAC age
  const occupancyPercent = 55 + (hash % 41); // 55% to 95%
  const hvacAgeYears = 2 + (hash % 16); // 2 to 17 years

  // Estimated Monthly savings potential
  const estimatedMonthlySavings = Math.round(monthlyElectricityBill * (wasteRiskScore / 100) * 0.35);
  const estimatedAnnualSavings = estimatedMonthlySavings * 12;

  // CO2 multiplier: roughly 1 ton per 250 USD savings
  const co2ReductionTons = Math.round(estimatedMonthlySavings * 0.05);

  // Status message
  const statusArray = STATUS_OPTIONS[energyLabel];
  const status = statusArray[hash % statusArray.length];

  // Address matching
  const streetIndex = hash % COMMON_STREETS.length;
  const houseNum = 1 + (hash % 145);
  const address = `${COMMON_STREETS[streetIndex]} ${houseNum}, Baku, Azerbaijan`;

  // NEW: DETERMINISTIC "RENEWABLE READINESS" MOCK DATA ASSIGNMENT (SESSION STABLE)
  const solarDetect = hash % 3 === 0 ? "Detected" : hash % 3 === 1 ? "Not Detected" : "Unknown";
  const batteryDetect = hash % 5 === 0 ? "Detected" : "Not Detected";
  const heatPumpDetect = hash % 4 === 0 ? "Detected" : hash % 4 === 1 ? "Not Detected" : "Unknown";
  const waterHeatingDetect = hash % 6 === 0 ? "Detected" : "Not Detected";
  const evDetect = hash % 3 === 2 ? "Detected" : "Not Detected";

  const detectionConfidence = 78 + (hash % 21); // 78% to 98% detection confidence representation

  const renewableAssets: RenewableAssets = {
    solarPanels: solarDetect,
    batteryStorage: batteryDetect,
    heatPump: heatPumpDetect,
    solarWaterHeating: waterHeatingDetect,
    evChargers: evDetect,
    detectionConfidence
  };

  const solarPotentialScore = 45 + (hash % 51); // 45 to 95 score
  const roofSolarExposureScore = 40 + (hash % 56); // 40 to 95 score
  const estimatedUsableRoofAreaSqm = Math.round(areaSqm / (2 + (hash % 4))); // 15% - 50% of floor area represents flat roof footprint
  const shadingRisk: "Low" | "Medium" | "High" = hash % 3 === 0 ? "Low" : hash % 3 === 1 ? "Medium" : "High";
  
  // Renewable upgrade priority calculated stably
  const basePriority = Math.round((solarPotentialScore * 0.4) + (waterHeatingDetect === "Not Detected" ? 25 : 0) + (solarDetect === "Not Detected" ? 35 : 0));
  const renewableUpgradePriority = Math.min(99, Math.max(30, basePriority));

  const renewablePotential: RenewablePotential = {
    solarPotentialScore,
    roofSolarExposureScore,
    estimatedUsableRoofAreaSqm,
    shadingRisk,
    renewableUpgradePriority
  };

  // Compile recommended renewable tools ranking list
  const hasSolar = solarDetect === "Detected";
  const hasAnyDetected = solarDetect === "Detected" || batteryDetect === "Detected" || heatPumpDetect === "Detected";

  const solarTool = calculateSolarPVRecommendation(areaSqm, estimatedUsableRoofAreaSqm, shadingRisk, solarPotentialScore, monthlyElectricityBill, hash);
  const batteryTool = calculateBatteryRecommendation(derivedType, solarPotentialScore, hasSolar, monthlyElectricityBill, hash);
  const waterTool = calculateSolarWaterHeatingRecommendation(derivedType, hash);
  const heatPumpTool = calculateHeatPumpRecommendation(hvacAgeYears, energyEfficiencyScore, areaSqm, hash);
  const smartTool = calculateSmartControllerRecommendation(energyEfficiencyScore, hasAnyDetected, hash);
  const evTool = calculateEVSolarCanopyRecommendation(derivedType, hash);

  // Sorting priorities by high/medium suitability
  const recommendedRenewableTools = [
    solarTool,
    batteryTool,
    waterTool,
    heatPumpTool,
    smartTool,
    evTool
  ].sort((a, b) => {
    const scoreMap = { High: 3, Medium: 2, Low: 1 };
    return scoreMap[b.fit] - scoreMap[a.fit] || b.estimatedAnnualSavings - a.estimatedAnnualSavings;
  });

  return {
    id: `osm-${osmId}`,
    osmId,
    name,
    type: derivedType,
    latitude: center[0],
    longitude: center[1],
    center,
    footprint,
    coordinates: footprint,
    areaSqm,
    monthlyElectricityBill,
    occupancyPercent,
    hvacAgeYears,
    energyEfficiencyScore,
    energyLabel,
    wasteRiskScore,
    estimatedMonthlySavings,
    estimatedAnnualSavings,
    co2ReductionTons,
    status,
    address,

    // Attach renewable properties
    renewableAssets,
    renewablePotential,
    recommendedRenewableTools,
    renewablePotentialScore: solarPotentialScore
  };
}

export function attachMockEnergyData(buildings: any[]): BuildingFootprint[] {
  return buildings.map(building => {
    const score = getStableScoreFromId(building.osmId);

    const base = assignMockEnergyData(
      building.osmId,
      building.name,
      building.type,
      building.center,
      building.coordinates
    );

    return {
      ...base,
      energyEfficiencyScore: score,
      energyLabel: getEfficiencyLabel(score),
      wasteRiskScore: 100 - score + 10,
      estimatedMonthlySavings: estimateSavings(score, base.monthlyElectricityBill),
      status: getEfficiencyLabel(score),
      renewablePotentialScore: base.renewablePotentialScore || (40 + (getStableScoreFromId(building.osmId) % 55))
    };
  });
}

function getStableScoreFromId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash) + id.charCodeAt(i);
  }
  return 40 + Math.abs(hash % 55);
}

function estimateSavings(score: number, monthlyBill?: number): number {
  const bill = monthlyBill || 15000;
  const wastePercent = (100 - score + 10) / 100;
  return Math.round(bill * wastePercent * 0.35);
}

