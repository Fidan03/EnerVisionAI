import { calculateEnergySavings, CalculateSavingsResult } from "../services/energyApi";
import { EnvironmentalData } from "../types/energy";

export async function estimateSavings(
  formData: any,
  envData: EnvironmentalData | null
): Promise<CalculateSavingsResult> {
  // Extract inputs with sensible fallback heuristics values
  const inputBuilding = {
    areaSqm: parseFloat(formData.areaSqm) || 8500,
    monthlyElectricityBill: parseFloat(formData.monthlyElectricityBill) || 18500,
    occupancyPercent: parseFloat(formData.occupancyPercent) || 72,
    hvacAgeYears: parseFloat(formData.hvacAgeYears) || 9,
    standardTariff: parseFloat(formData.standardTariff) || 0.12
  };

  const inputEnv = envData || {
    temperature: 30,
    humidity: 50,
    solarRadiation: 500,
    windSpeed: 4.5,
    urbanHeatScore: 50,
    roofSolarExposureScore: 50,
    coolingDemandRisk: 'Medium' as const,
    peakHeatWindow: "12:00 - 16:00",
    weatherAdjustedHvacLoadEstimate: 200,
    coolingForecast: []
  };

  return calculateEnergySavings(inputBuilding, inputEnv);
}
