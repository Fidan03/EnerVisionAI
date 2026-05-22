export interface Building {
  id: string;
  name: string;
  type: 'office' | 'hotel' | 'mall' | 'hospital' | 'university' | 'factory';
  latitude: number;
  longitude: number;
  areaSqm: number;
  monthlyElectricityBill: number;
  occupancyPercent: number;
  hvacAgeYears: number;
  tariffOffPeak: number; // Electricity price off-peak ($/kWh)
  tariffStandard: number; // Electricity price standard ($/kWh)
  tariffPeak: number; // Electricity price peak ($/kWh)
}

export interface EnvironmentalData {
  temperature: number; // in Celsius
  humidity: number; // in %
  solarRadiation: number; // W/m²
  windSpeed: number; // m/s
  urbanHeatScore: number; // 0 to 100
  roofSolarExposureScore: number; // 0 to 100
  coolingDemandRisk: 'Low' | 'Medium' | 'High' | 'Extreme';
  peakHeatWindow: string; // e.g. "12:00 - 16:00"
  weatherAdjustedHvacLoadEstimate: number; // kW
}

export interface Recommendation {
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  estimatedMonthlySaving: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  reason: string;
}

export interface SchedulePeriod {
  timeWindow: string;
  action: string;
  status: 'optimal' | 'conservative' | 'saving' | 'standby';
  description: string;
  powerTarget: string; // e.g. "-15% Load"
}

export interface EnergyAlert {
  id: string;
  type: 'waste' | 'tariff' | 'night' | 'maintenance' | 'heat';
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  value?: string;
}

export interface SavingsReport {
  buildingDetails: Building;
  environmental: EnvironmentalData;
  currentCost: number;
  estimatedSavingsRate: number;
  estimatedMonthlySavings: number;
  estimatedAnnualSavings: number;
  co2ReductionKg: number;
  recommendations: Recommendation[];
  schedule: SchedulePeriod[];
  timestamp: string;
}
