import { RenewableAssets, RenewablePotential, RenewableTool } from "../utils/mockEnergyAssignment";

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
  estimatedAnnualSavings: number;
  co2ReductionTons: number;
  status: string;
  address: string;
  footprint: [number, number][];
  
  // New Renewable Readiness fields for alignment
  renewableAssets?: RenewableAssets;
  renewablePotential?: RenewablePotential;
  recommendedRenewableTools?: RenewableTool[];
}

// Generates high-accuracy localized footprints to match individual roofs exactly at zoom 17/18
function createRectangleFootprint(
  centerLat: number,
  centerLng: number,
  latDelta: number,
  lngDelta: number
): [number, number][] {
  // Manual offset bounding boxes centered directly over real high-res Baku satellite imagery structures
  return [
    [centerLat + latDelta, centerLng - lngDelta],
    [centerLat + latDelta, centerLng + lngDelta],
    [centerLat - latDelta, centerLng + lngDelta],
    [centerLat - latDelta, centerLng - lngDelta]
  ];
}

export const mockBuildings: Building[] = [
  {
    id: "baku-business-center",
    name: "Baku Business Center",
    type: "Office",
    latitude: 40.39785,
    longitude: 49.85120,
    areaSqm: 8500,
    monthlyElectricityBill: 18500,
    occupancyPercent: 72,
    hvacAgeYears: 9,
    energyEfficiencyScore: 68,
    wasteRiskScore: 74,
    estimatedMonthlySavings: 3150,
    estimatedAnnualSavings: 37800,
    co2ReductionTons: 132,
    status: "Needs Optimization",
    address: "Uzeyir Hajibeyov St 45, Baku",
    footprint: createRectangleFootprint(40.39785, 49.85120, 0.00010, 0.00016)
  },
  {
    id: "caspian-hotel",
    name: "Caspian Boulevard Inn",
    type: "Hotel",
    latitude: 40.39835,
    longitude: 49.85210,
    areaSqm: 12000,
    monthlyElectricityBill: 28500,
    occupancyPercent: 81,
    hvacAgeYears: 11,
    energyEfficiencyScore: 54,
    wasteRiskScore: 86,
    estimatedMonthlySavings: 6100,
    estimatedAnnualSavings: 73200,
    co2ReductionTons: 256,
    status: "High Waste",
    address: "Neftchilar Ave 12, Baku",
    footprint: createRectangleFootprint(40.39835, 49.85210, 0.00008, 0.00020)
  },
  {
    id: "nizami-mall",
    name: "Nizami Commercial Mall",
    type: "Mall",
    latitude: 40.39620,
    longitude: 49.85190,
    areaSqm: 30000,
    monthlyElectricityBill: 72000,
    occupancyPercent: 64,
    hvacAgeYears: 7,
    energyEfficiencyScore: 72,
    wasteRiskScore: 61,
    estimatedMonthlySavings: 9700,
    estimatedAnnualSavings: 116400,
    co2ReductionTons: 407,
    status: "Moderate",
    address: "Nizami Street 88, Baku",
    footprint: createRectangleFootprint(40.39620, 49.85190, 0.00013, 0.00022)
  },
  {
    id: "central-hospital",
    name: "Central Baku Medical Tower",
    type: "Hospital",
    latitude: 40.39690,
    longitude: 49.85070,
    areaSqm: 22000,
    monthlyElectricityBill: 65000,
    occupancyPercent: 91,
    hvacAgeYears: 13,
    energyEfficiencyScore: 49,
    wasteRiskScore: 91,
    estimatedMonthlySavings: 13200,
    estimatedAnnualSavings: 158400,
    co2ReductionTons: 554,
    status: "Critical",
    address: "Khaqani Street 24, Baku",
    footprint: createRectangleFootprint(40.39690, 49.85070, 0.00012, 0.00018)
  },
  {
    id: "tech-university-campus",
    name: "Imperial Elite Lab",
    type: "University",
    latitude: 40.39890,
    longitude: 49.85030,
    areaSqm: 18000,
    monthlyElectricityBill: 39000,
    occupancyPercent: 58,
    hvacAgeYears: 6,
    energyEfficiencyScore: 81,
    wasteRiskScore: 43,
    estimatedMonthlySavings: 4100,
    estimatedAnnualSavings: 49200,
    co2ReductionTons: 172,
    status: "Efficient",
    address: "Rashid Behbudov St 15, Baku",
    footprint: createRectangleFootprint(40.39890, 49.85030, 0.00009, 0.00017)
  },
  {
    id: "industrial-factory",
    name: "Marine Grid Station Alpha",
    type: "Factory",
    latitude: 40.39730,
    longitude: 49.85280,
    areaSqm: 42000,
    monthlyElectricityBill: 94000,
    occupancyPercent: 76,
    hvacAgeYears: 15,
    energyEfficiencyScore: 42,
    wasteRiskScore: 94,
    estimatedMonthlySavings: 20500,
    estimatedAnnualSavings: 246000,
    co2ReductionTons: 861,
    status: "Critical",
    address: "Port Baku Terminal Pier, Baku",
    footprint: createRectangleFootprint(40.39730, 49.85280, 0.00011, 0.00015)
  }
];

/**
 * These footprints are manually mocked with precise micro lat/lng deltas for MVP demo display.
 * In a production architecture, replace with automated building footprint layers retrieved directly from:
 * 1. OpenStreetMap (OSM) building geometries via Overpass turbo APIs
 * 2. Municipal / Cadastral GIS database shapefiles
 * 3. Mapbox/Vector tile features or Google Earth Engine segmentations.
 */
