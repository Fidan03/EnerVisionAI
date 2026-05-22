export interface Building {
  id: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  areaSqm: number;
  monthlyElectricityBill: number;
  occupancyPercent: number;
  hvacAgeYears: number;
  energyEfficiencyScore: number;
  wasteRiskScore: number;
  estimatedMonthlySavings: number;
  status: string;
  address: string;
}

export const mockBuildings: Building[] = [
  {
    id: "baku-business-center",
    name: "Baku Business Center",
    type: "Office",
    latitude: 40.4093,
    longitude: 49.8671,
    areaSqm: 8500,
    monthlyElectricityBill: 18500,
    occupancyPercent: 72,
    hvacAgeYears: 9,
    energyEfficiencyScore: 68,
    wasteRiskScore: 74,
    estimatedMonthlySavings: 3150,
    status: "Needs Optimization",
    address: "Baku, Azerbaijan"
  },
  {
    id: "caspian-hotel",
    name: "Caspian Hotel",
    type: "Hotel",
    latitude: 40.3712,
    longitude: 49.8355,
    areaSqm: 12000,
    monthlyElectricityBill: 28500,
    occupancyPercent: 81,
    hvacAgeYears: 11,
    energyEfficiencyScore: 54,
    wasteRiskScore: 86,
    estimatedMonthlySavings: 6100,
    status: "High Waste",
    address: "Baku Boulevard, Baku"
  },
  {
    id: "nizami-mall",
    name: "Nizami Mall",
    type: "Mall",
    latitude: 40.3777,
    longitude: 49.8920,
    areaSqm: 30000,
    monthlyElectricityBill: 72000,
    occupancyPercent: 64,
    hvacAgeYears: 7,
    energyEfficiencyScore: 72,
    wasteRiskScore: 61,
    estimatedMonthlySavings: 9700,
    status: "Moderate",
    address: "Nizami Street, Baku"
  },
  {
    id: "central-hospital",
    name: "Central Hospital",
    type: "Hospital",
    latitude: 40.3953,
    longitude: 49.8622,
    areaSqm: 22000,
    monthlyElectricityBill: 65000,
    occupancyPercent: 91,
    hvacAgeYears: 13,
    energyEfficiencyScore: 49,
    wasteRiskScore: 91,
    estimatedMonthlySavings: 13200,
    status: "Critical",
    address: "Tbilisi Avenue, Baku"
  },
  {
    id: "tech-university-campus",
    name: "Tech University Campus",
    type: "University",
    latitude: 40.3874,
    longitude: 49.8081,
    areaSqm: 18000,
    monthlyElectricityBill: 39000,
    occupancyPercent: 58,
    hvacAgeYears: 6,
    energyEfficiencyScore: 81,
    wasteRiskScore: 43,
    estimatedMonthlySavings: 4100,
    status: "Efficient",
    address: "Huseyn Javid Avenue, Baku"
  }
];

export function getEfficiencyColor(score: number): "green" | "yellow" | "orange" | "red" {
  if (score >= 80) return "green";
  if (score >= 65) return "yellow";
  if (score >= 50) return "orange";
  return "red";
}

export function getEfficiencyLabel(score: number): "Efficient" | "Moderate" | "Inefficient" | "Critical" {
  if (score >= 80) return "Efficient";
  if (score >= 65) return "Moderate";
  if (score >= 50) return "Inefficient";
  return "Critical";
}
