export interface Workflow {
  id: string;
  name: string;
}

export type ObjectType =
  | 'text'
  | 'number'
  | 'select'
  | 'metricCard'
  | 'riskScore'
  | 'lineChart'
  | 'barChart'
  | 'textDisplay'
  | 'recommendationList'
  | 'reportPreview'
  | 'buildingMap'
  | 'legend';

export interface ObjectSchema {
  id: string;
  type: ObjectType;
  label?: string;
  required?: boolean;
  defaultValue?: any;
  options?: string[];
  valuePath?: string; // used for looking up values in dynamic state (e.g., 'calculation.monthlySavings')
  format?: string;    // e.g., 'currency', 'tons', 'percent'
  dataPath?: string;   // path to array-based data (e.g., 'energy.weeklyUsage')
  xKey?: string;      // X axis key for chart
  lines?: string[];   // series keys for line chart
  barKey?: string;    // series key for bar chart
  visible?: boolean;  // toggle dynamically (engines will mutate this)
  clickAction?: string; // custom click action
  items?: Array<{ label: string; color: string; range: string }>; // for legend items
}

export interface Group {
  id: string;
  title: string;
  objects: ObjectSchema[];
  visible?: boolean;
}

export interface Region {
  id: string;
  title: string;
  groups: Group[];
  visible?: boolean;
}

export interface PageSchema {
  title: string;
  description: string;
  regions: Region[];
}

export interface Action {
  id: string;
  type: 'calculate' | 'refresh_environment' | 'ai_recommendations' | 'export_report';
  label: string;
  disabled?: boolean;
  visible?: boolean;
}

export interface RuntimeSchemaResponse {
  workflow: Workflow;
  pageSchema: PageSchema;
  actions: Action[];
}

// Runtime application state that feeds into the UI renderer
export interface RuntimeAppState {
  formData: Record<string, any>; // user edits on profiles (buildingName, buildingType, areaSqm, occupancyPercent, hvacAgeYears, etc.)
  calculation: {
    wasteRiskScore: number;
    savingsRate: number;
    monthlySavings: number;
    annualSavings: number;
    co2ReductionTons: number;
  } | null;
  environment: {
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
  } | null;
  energy: {
    weeklyUsage: Array<{ day: string; actual: number; optimized: number }>;
  } | null;
  recommendations: Array<{
    title: string;
    description: string;
    priority: 'High' | 'Medium' | 'Low';
    estimatedMonthlySaving: number;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    reason: string;
  }>;
  report: {
    buildingName: string;
    buildingType: string;
    latitude: number;
    longitude: number;
    areaSqm: number;
    currentMonthlyBill: number;
    estimatedMonthlySavings: number;
    estimatedAnnualSavings: number;
    co2ReductionTons: number;
    topRecommendations: string[];
    executiveSummary: string;
  } | null;
}
