import { EnvironmentalData } from "../types/energy";

export interface CalculateSavingsResult {
  wasteRiskScore: number;
  savingsRate: number; // as percentage, e.g. 18.5
  monthlySavings: number;
  annualSavings: number;
  co2ReductionTons: number;
}

export async function calculateEnergySavings(
  buildingData: {
    areaSqm: number;
    monthlyElectricityBill: number;
    occupancyPercent: number;
    hvacAgeYears: number;
    standardTariff: number;
  },
  environmentalData: EnvironmentalData
): Promise<CalculateSavingsResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      // 1. Calculate energy intensity index (USD per sqm of building space)
      const intensity = buildingData.monthlyElectricityBill / (buildingData.areaSqm || 1);
      
      // 2. High intensities, older HVAC systems, extreme outdoor urban heat levels, and lower occupancy rates represent major thermodynamic waste risks.
      const intensityComponent = Math.min(30, intensity * 8);
      const hvacAgeComponent = Math.min(30, (buildingData.hvacAgeYears / 22) * 30);
      const urbanHeatComponent = (environmentalData.urbanHeatScore / 100) * 20;
      const occupancyLossComponent = ((100 - buildingData.occupancyPercent) / 100) * 20;

      let wasteRiskScore = Math.round(intensityComponent + hvacAgeComponent + urbanHeatComponent + occupancyLossComponent);
      wasteRiskScore = Math.max(10, Math.min(98, wasteRiskScore)); // Clamped 10 to 98

      // 3. Formula:
      // baseSavingsRate = 0.08
      // wasteBonus = wasteRiskScore / 100 * 0.08
      // hvacBonus = min(hvacAgeYears / 20, 1) * 0.05
      // heatBonus = urbanHeatScore / 100 * 0.03
      // savingsRate = min(baseSavingsRate + wasteBonus + hvacBonus + heatBonus, 0.24)
      const baseSavingsRate = 0.08;
      const wasteBonus = (wasteRiskScore / 100) * 0.08;
      const hvacBonus = Math.min(buildingData.hvacAgeYears / 20, 1.0) * 0.05;
      const heatBonus = (environmentalData.urbanHeatScore / 100) * 0.03;

      const rawSavingsRate = baseSavingsRate + wasteBonus + hvacBonus + heatBonus;
      const savingsRateDecimal = Math.min(rawSavingsRate, 0.24); // Cap savings at 24%
      const savingsRatePct = Math.round(savingsRateDecimal * 1000) / 10; // e.g. 18.2%

      // Compute dollars saved
      const monthlySavings = buildingData.monthlyElectricityBill * savingsRateDecimal;
      const annualSavings = monthlySavings * 12;

      // kwh saved based on user's standard electricity tariff rates
      const tariff = buildingData.standardTariff || 0.12;
      const estimatedKwhSaved = monthlySavings / tariff;
      
      // co2 reduction coefficient: 0.42 kg CO2 per kWh
      const co2ReductionKg = estimatedKwhSaved * 0.42;
      const co2ReductionTons = (co2ReductionKg * 12) / 1000;

      resolve({
        wasteRiskScore,
        savingsRate: savingsRatePct,
        monthlySavings: Math.round(monthlySavings),
        annualSavings: Math.round(annualSavings),
        co2ReductionTons: Math.round(co2ReductionTons * 10) / 10
      });
    }, 400); // realistic load latency
  });
}
