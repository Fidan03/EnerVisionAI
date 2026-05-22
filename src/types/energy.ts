export interface BuildingProfile {
  id: string;
  name: string;
  type: 'Office' | 'Hotel' | 'Mall' | 'Hospital' | 'University' | 'Factory';
  areaSqm: number;
  monthlyElectricityBill: number;
  occupancyPercent: number;
  hvacAgeYears: number;
  latitude: number;
  longitude: number;
  offPeakTariff: number;
  standardTariff: number;
  peakTariff: number;
}

export interface EnvironmentalData {
  temperature: number;
  humidity: number;
  solarRadiation: number;
  windSpeed: number;
  urbanHeatScore: number;
  roofSolarExposureScore: number;
  coolingDemandRisk: 'Low' | 'Medium' | 'High' | 'Extreme';
  peakHeatWindow: string;
  weatherAdjustedHvacLoadEstimate: number;
  coolingForecast: Array<{ time: string; temp: number; load: number }>;
}

export interface CalculationMetrics {
  wasteRiskScore: number;
  savingsRate: number;
  monthlySavings: number;
  annualSavings: number;
  co2ReductionTons: number;
}

export interface Recommendation {
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  estimatedMonthlySaving: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  reason: string;
}
