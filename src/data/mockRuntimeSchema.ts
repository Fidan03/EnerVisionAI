import { RuntimeSchemaResponse } from "../types/runtime";

export const mockRuntimeSchema: RuntimeSchemaResponse = {
  workflow: {
    id: "energy-optimization-mvp",
    name: "EnerVision AI Energy Optimization"
  },
  pageSchema: {
    title: "EnerVision AI",
    description: "AI energy optimization for commercial buildings using weather, satellite data, and tariff-aware HVAC recommendations.",
    regions: [
      {
        "id": "map-view",
        "title": "Building Map",
        "visible": true,
        "groups": [
          {
            "id": "portfolio-map",
            "title": "Portfolio Energy Efficiency Map",
            "visible": true,
            "objects": [
              {
                "id": "buildingMap",
                "type": "buildingMap",
                "dataPath": "portfolio.buildings",
                "clickAction": "open-building-dashboard",
                "visible": true
              }
            ]
          },
          {
            "id": "map-legend",
            "title": "Energy Efficiency Legend",
            "visible": true,
            "objects": [
              {
                "id": "efficiencyLegend",
                "type": "legend",
                "items": [
                  { "label": "Efficient", "color": "green", "range": "80–100" },
                  { "label": "Moderate", "color": "yellow", "range": "65–79" },
                  { "label": "Inefficient", "color": "orange", "range": "50–64" },
                  { "label": "Critical", "color": "red", "range": "0–49" }
                ],
                "visible": true
              }
            ]
          }
        ]
      },
      {
        "id": "building-profile",
        "title": "Building Profile",
        "groups": [
          {
            "id": "building-basic-info",
            "title": "Basic Building Data",
            "objects": [
              {
                "id": "buildingName",
                "type": "text",
                "label": "Building Name",
                "required": true,
                "defaultValue": "Baku Business Center",
                "visible": true
              },
              {
                "id": "buildingType",
                "type": "select",
                "label": "Building Type",
                "required": true,
                "options": ["Office", "Hotel", "Mall", "Hospital", "University", "Factory"],
                "defaultValue": "Office",
                "visible": true
              },
              {
                "id": "areaSqm",
                "type": "number",
                "label": "Area in square meters",
                "required": true,
                "defaultValue": 8500,
                "visible": true
              },
              {
                "id": "monthlyElectricityBill",
                "type": "number",
                "label": "Monthly electricity bill, USD",
                "required": true,
                "defaultValue": 18500,
                "visible": true
              },
              {
                "id": "occupancyPercent",
                "type": "number",
                "label": "Average occupancy percentage",
                "required": true,
                "defaultValue": 72,
                "visible": true
              },
              {
                "id": "hvacAgeYears",
                "type": "number",
                "label": "HVAC age in years",
                "required": true,
                "defaultValue": 9,
                "visible": true
              },
              {
                "id": "latitude",
                "type": "number",
                "label": "Latitude",
                "required": true,
                "defaultValue": 40.4093,
                "visible": true
              },
              {
                "id": "longitude",
                "type": "number",
                "label": "Longitude",
                "required": true,
                "defaultValue": 49.8671,
                "visible": true
              }
            ]
          },
          {
            "id": "tariff-info",
            "title": "Electricity Tariff",
            "objects": [
              {
                "id": "offPeakTariff",
                "type": "number",
                "label": "Off-peak tariff, USD/kWh",
                "defaultValue": 0.08,
                "visible": true
              },
              {
                "id": "standardTariff",
                "type": "number",
                "label": "Standard tariff, USD/kWh",
                "defaultValue": 0.12,
                "visible": true
              },
              {
                "id": "peakTariff",
                "type": "number",
                "label": "Peak tariff, USD/kWh",
                "defaultValue": 0.19,
                "visible": true
              }
            ]
          }
        ]
      },
      {
        "id": "dashboard",
        "title": "Energy Dashboard",
        "groups": [
          {
            "id": "kpi-cards",
            "title": "Savings Overview",
            "objects": [
              {
                "id": "monthlySavingsCard",
                "type": "metricCard",
                "label": "Estimated Monthly Savings",
                "valuePath": "calculation.monthlySavings",
                "format": "currency",
                "visible": true
              },
              {
                "id": "annualSavingsCard",
                "type": "metricCard",
                "label": "Estimated Annual Savings",
                "valuePath": "calculation.annualSavings",
                "format": "currency",
                "visible": true
              },
              {
                "id": "wasteRiskCard",
                "type": "riskScore",
                "label": "Energy Waste Risk Score",
                "valuePath": "calculation.wasteRiskScore",
                "visible": true
              },
              {
                "id": "co2ReductionCard",
                "type": "metricCard",
                "label": "Estimated CO2 Reduction",
                "valuePath": "calculation.co2ReductionTons",
                "format": "tons",
                "visible": true
              }
            ]
          },
          {
            "id": "energy-chart-section",
            "title": "Actual vs Optimized Energy Use",
            "objects": [
              {
                "id": "energyChart",
                "type": "lineChart",
                "dataPath": "energy.weeklyUsage",
                "xKey": "day",
                "lines": ["actual", "optimized"],
                "visible": true
              }
            ]
          }
        ]
      },
      {
        "id": "satellite-weather",
        "title": "Satellite & Weather Risk",
        "groups": [
          {
            "id": "environmental-risk",
            "title": "Environmental Signals",
            "objects": [
              {
                "id": "urbanHeatScore",
                "type": "riskScore",
                "label": "Urban Heat Exposure",
                "valuePath": "environment.urbanHeatScore",
                "visible": true
              },
              {
                "id": "roofSolarExposure",
                "type": "riskScore",
                "label": "Roof Solar Exposure",
                "valuePath": "environment.roofSolarExposureScore",
                "visible": true
              },
              {
                "id": "coolingDemandRisk",
                "type": "riskScore",
                "label": "Cooling Demand Risk",
                "valuePath": "environment.coolingDemandRisk",
                "visible": true
              },
              {
                "id": "peakHeatWindow",
                "type": "textDisplay",
                "label": "Peak Heat Window",
                "valuePath": "environment.peakHeatWindow",
                "visible": true
              }
            ]
          },
          {
            "id": "cooling-load-chart-section",
            "title": "Forecasted Cooling Load",
            "objects": [
              {
                "id": "coolingLoadChart",
                "type": "barChart",
                "dataPath": "environment.coolingForecast",
                "xKey": "time",
                "barKey": "load",
                "visible": true
              }
            ]
          }
        ]
      },
      {
        "id": "ai-recommendations",
        "title": "AI Recommendations",
        "groups": [
          {
            "id": "recommendation-list",
            "title": "Recommended Actions",
            "objects": [
              {
                "id": "recommendations",
                "type": "recommendationList",
                "dataPath": "recommendations",
                "visible": true
              }
            ]
          }
        ]
      },
      {
        "id": "report",
        "title": "Savings Report",
        "groups": [
          {
            "id": "report-preview",
            "title": "Report Summary",
            "objects": [
              {
                "id": "reportSummary",
                "type": "reportPreview",
                "dataPath": "report",
                "visible": true
              }
            ]
          }
        ]
      }
    ]
  },
  "actions": [
    {
      "id": "calculate-savings",
      "type": "calculate",
      "label": "Calculate Savings",
      "visible": true
    },
    {
      "id": "refresh-satellite-data",
      "type": "refresh_environment",
      "label": "Refresh Satellite & Weather Data",
      "visible": true
    },
    {
      "id": "generate-ai-recommendations",
      "type": "ai_recommendations",
      "label": "Generate AI Recommendations",
      "visible": true
    },
    {
      "id": "export-report",
      "type": "export_report",
      "label": "Export Report",
      "visible": true
    }
  ]
};
