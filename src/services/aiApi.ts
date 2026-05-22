import { EnvironmentalData, Recommendation } from "../types/energy";

export async function generateRecommendations(
  buildingData: {
    buildingName: string;
    buildingType: string;
    areaSqm: number;
    monthlyElectricityBill: number;
    occupancyPercent: number;
    hvacAgeYears: number;
    offPeakTariff: number;
    standardTariff: number;
    peakTariff: number;
  },
  environmentalData: EnvironmentalData,
  calculation: {
    wasteRiskScore: number;
    savingsRate: number;
    monthlySavings: number;
  }
): Promise<Recommendation[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const recommendations: Recommendation[] = [];
      const bill = buildingData.monthlyElectricityBill;
      const rate = calculation.savingsRate;

      // Ensure the sum of recommendations looks coherent against monthly savings
      const targetSavings = calculation.monthlySavings;

      // 1. Peak demand tariff shaving (Pre-cooling)
      if (buildingData.peakTariff - buildingData.standardTariff > 0.04) {
        recommendations.push({
          title: "Pre-Cooling Thermal Mass Storage Strategy",
          description: `Reduce HVAC setpoint by 1.5°C between 09:30 and 11:30 using standard tariff pricing ($${buildingData.standardTariff}/kWh). Then allow the temperature to drift up to 24.5°C during the seasonal peak window (${environmentalData.peakHeatWindow}) to avoid standard peak tariffs ($${buildingData.peakTariff}/kWh).`,
          priority: "High",
          estimatedMonthlySaving: Math.round(targetSavings * 0.35),
          difficulty: "Easy",
          reason: `High peak penalty spread of $${(buildingData.peakTariff - buildingData.standardTariff).toFixed(2)}/kWh. Shifting load saves cooling cost without comfort disruption.`
        });
      } else {
        recommendations.push({
          title: "Baseline Peak Tariff Shaving",
          description: "Stagger chiller compressor startup over 15-minute intervals in the morning to decrease peak demand capacity charges.",
          priority: "Medium",
          estimatedMonthlySaving: Math.round(targetSavings * 0.20),
          difficulty: "Easy",
          reason: "Reduces peak demand spikes which trigger high structural tariff rate tiers."
        });
      }

      // 2. Zone-based Occupancy Optimization
      if (buildingData.occupancyPercent < 80) {
        recommendations.push({
          title: "Zone-Based Occupancy CFM Dampening",
          description: `Adapt primary air flow volume to zone occupancy of ${buildingData.occupancyPercent}%. Reprogram variable air volume (VAV) terminal dampers in peripheral corridors and lounge spaces.`,
          priority: "Medium",
          estimatedMonthlySaving: Math.round(targetSavings * 0.25),
          difficulty: "Medium",
          reason: `Average occupancy of ${buildingData.occupancyPercent}% implies empty offices/rooms are getting full mechanical cooling standard volumes.`
        });
      } else {
        recommendations.push({
          title: "Dynamic IAQ Occupancy Ventilation Control",
          description: "Install CO2-based demand controlled ventilation in meeting rooms and entry halls to throttle outdoor air damper cycles dynamically.",
          priority: "Low",
          estimatedMonthlySaving: Math.round(targetSavings * 0.15),
          difficulty: "Medium",
          reason: "Maximizes fan motor savings when occupancy fluctuates throughout the day."
        });
      }

      // 3. High Solar Energy/Roof Exposure mitigation
      if (environmentalData.roofSolarExposureScore > 70) {
        recommendations.push({
          title: "High Solar Radiation Damper Deflection",
          description: `Rooftop has extreme solar load (${environmentalData.roofSolarExposureScore}/100 score under ${environmentalData.solarRadiation} W/m²). Prime ventilation intake dampers to bypass heat-soaked air pockets during afternoon cycles.`,
          priority: "High",
          estimatedMonthlySaving: Math.round(targetSavings * 0.20),
          difficulty: "Medium",
          reason: `Rooftops absorb severe solar radiant heat. Optimizing dampers defends against hot-air ingestion on sunny afternoons.`
        });
      }

      // 4. HVAC Mechanical Maintenance
      if (buildingData.hvacAgeYears > 10) {
        recommendations.push({
          title: "Compressor Tune-Up & Lubricating Fluid Flush",
          description: `Schedule diagnostic calibration to trace and correct up to 15% efficiency decay common on systems over 10 years old. Replace stale condenser filters and clean bypass coils.`,
          priority: "High",
          estimatedMonthlySaving: Math.round(targetSavings * 0.30),
          difficulty: "Hard",
          reason: `Your HVAC system is ${buildingData.hvacAgeYears} years old. Mechanical drag and scaling are causing unnecessary energy draw.`
        });
      } else {
        recommendations.push({
          title: "Chilled Water Bypass Sequences Alignment",
          description: "Perform sequence tune-ups on bypass valve logic to ensure water is not short-cycling in chiller coils.",
          priority: "Low",
          estimatedMonthlySaving: Math.round(targetSavings * 0.12),
          difficulty: "Medium",
          reason: "HVAC is relatively new, so tuning focus is on automation and plumbing logic rather than machinery replacement."
        });
      }

      // 5. Deep Night Setback Sequences
      if (["Office", "University", "Mall"].includes(buildingData.buildingType)) {
        recommendations.push({
          title: "Enforce Night shutdown setback cycles",
          description: "Introduce a night sequence between 21:00 and 06:00, raising setback limit threshold to 28°C and cutting perimeter exhaust fans completely to block thermal migration.",
          priority: "High",
          estimatedMonthlySaving: Math.round(targetSavings * 0.18),
          difficulty: "Easy",
          reason: `Commercial buildings of type "${buildingData.buildingType}" sit empty at night; maintaining standard comfort parameters is unnecessary load waste.`
        });
      } else {
        recommendations.push({
          title: "Heat Recovery & Variable Flow Loop Sequences",
          description: "Apply heat recovery control sequences to active exhausts, routing waste steam back to pre-heat secondary processes.",
          priority: "Medium",
          estimatedMonthlySaving: Math.round(targetSavings * 0.15),
          difficulty: "Hard",
          reason: `Properties of type "${buildingData.buildingType}" run continuous or semi-continuous workflows, requiring process heating recycling.`
        });
      }

      resolve(recommendations);
    }, 500);
  });
}
