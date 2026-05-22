import { generateRecommendations } from "../services/aiApi";
import { EnvironmentalData, Recommendation } from "../types/energy";

export async function processRecommendations(
  buildingData: any,
  envData: EnvironmentalData,
  metrics: { wasteRiskScore: number; savingsRate: number; monthlySavings: number }
): Promise<Recommendation[]> {
  // Leverage our specialized backend service
  return generateRecommendations(buildingData, envData, metrics);
}
export function filterRecommendationsByPriority(recs: Recommendation[], priority: string) {
  return recs.filter(r => r.priority === priority);
}
export function getExtremeRecommendations(recs: Recommendation[]) {
  return recs.filter(r => r.priority === 'High' && r.difficulty !== 'Hard');
}
