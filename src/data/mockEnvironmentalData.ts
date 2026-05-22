import { EnvironmentalData } from "../types/energy";

export const mockEnvironmentalData: EnvironmentalData = {
  temperature: 34,
  humidity: 61,
  solarRadiation: 720,
  windSpeed: 11,
  urbanHeatScore: 82,
  roofSolarExposureScore: 76,
  coolingDemandRisk: 'High',
  peakHeatWindow: "12:00–16:00",
  weatherAdjustedHvacLoadEstimate: 382,
  coolingForecast: [
    { time: "08:00", temp: 25, load: 62 },
    { time: "11:00", temp: 31, load: 78 },
    { time: "14:00", temp: 36, load: 94 },
    { time: "17:00", temp: 34, load: 88 },
    { time: "20:00", temp: 29, load: 70 }
  ]
};

// Generates simulation of NASA Power and weather readings dynamically based on lat/lng info
export function simulateEnvData(lat: number, lng: number): EnvironmentalData {
  const normLat = Math.abs(lat) || 40.0;
  const normLng = Math.abs(lng) || 50.0;

  // Temperature scales with equator proximity
  const baseTemp = Math.max(10, Math.min(42, 38 - (normLat * 0.4)));
  const humidity = Math.max(20, Math.min(95, 45 + (normLng % 35)));
  const solarRadiation = Math.max(200, Math.min(1000, 950 - (normLat * 8)));
  const windSpeed = Math.max(2, Math.min(22, 5 + (normLng % 12)));

  // Scores
  const urbanHeatScore = Math.round(Math.min(100, Math.max(10, (baseTemp * 1.8) + (humidity * 0.2))));
  const roofSolarExposureScore = Math.round(Math.min(100, Math.max(15, (solarRadiation / 950) * 100)));

  let coolingDemandRisk: 'Low' | 'Medium' | 'High' | 'Extreme' = 'Low';
  const riskIndex = (baseTemp * 2) + (roofSolarExposureScore * 0.3);
  if (riskIndex > 110) coolingDemandRisk = 'Extreme';
  else if (riskIndex > 80) coolingDemandRisk = 'High';
  else if (riskIndex > 50) coolingDemandRisk = 'Medium';

  const peakHeatWindow = baseTemp > 30 ? "11:30–15:30" : "12:30–16:30";
  const weatherAdjustedHvacLoadEstimate = Math.round((baseTemp * 8.5) + (roofSolarExposureScore * 1.5));

  const coolingForecast = [
    { time: "08:00", temp: Math.round(baseTemp - 6), load: Math.round(weatherAdjustedHvacLoadEstimate * 0.55) },
    { time: "11:00", temp: Math.round(baseTemp - 1), load: Math.round(weatherAdjustedHvacLoadEstimate * 0.8) },
    { time: "14:00", temp: Math.round(baseTemp + 2), load: Math.round(weatherAdjustedHvacLoadEstimate * 1.0) },
    { time: "17:00", temp: Math.round(baseTemp + 1), load: Math.round(weatherAdjustedHvacLoadEstimate * 0.9) },
    { time: "20:00", temp: Math.round(baseTemp - 3), load: Math.round(weatherAdjustedHvacLoadEstimate * 0.7) }
  ];

  return {
    temperature: Math.round(baseTemp * 10) / 10,
    humidity: Math.round(humidity),
    solarRadiation: Math.round(solarRadiation),
    windSpeed: Math.round(windSpeed * 10) / 10,
    urbanHeatScore,
    roofSolarExposureScore,
    coolingDemandRisk,
    peakHeatWindow,
    weatherAdjustedHvacLoadEstimate,
    coolingForecast
  };
}
