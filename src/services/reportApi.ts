import { EnvironmentalData, Recommendation } from "../types/energy";

export interface SavingsReportResult {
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
}

export async function generateReport(
  buildingData: {
    buildingName: string;
    buildingType: string;
    latitude: number;
    longitude: number;
    areaSqm: number;
    monthlyElectricityBill: number;
  },
  environmentalData: EnvironmentalData,
  calculation: {
    wasteRiskScore: number;
    savingsRate: number;
    monthlySavings: number;
    annualSavings: number;
    co2ReductionTons: number;
  },
  recommendations: Recommendation[]
): Promise<SavingsReportResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const topRecs = recommendations
        .slice(0, 3)
        .map(rec => `${rec.title} (Est. Save: +$${rec.estimatedMonthlySaving}/mo)`);

      const summary = `
        Executive Advisory: EnerVision AI has compiled a tailored thermal & scheduling optimization strategy for "${buildingData.buildingName}". 
        Through localized satellite meteorological feeds and local peak-to-standard tariff spread modeling, 
        we identified significant operational climate waste representing ${calculation.wasteRiskScore}/100 exposure. 
        Implementing the priority recommendations—chiefly ${recommendations[0]?.title || "intelligent setpoint adjustments"}—delivers a 
        projected monthly utility saving of $${calculation.monthlySavings.toLocaleString()} (equivalent to ${calculation.savingsRate}% of baseline bills). 
        This initiative mitigates ${calculation.co2ReductionTons} metric tons of atmospheric carbon greenhouse gas annually.
      `.trim().replace(/\s+/g, ' ');

      resolve({
        buildingName: buildingData.buildingName,
        buildingType: buildingData.buildingType,
        latitude: buildingData.latitude,
        longitude: buildingData.longitude,
        areaSqm: buildingData.areaSqm,
        currentMonthlyBill: buildingData.monthlyElectricityBill,
        estimatedMonthlySavings: calculation.monthlySavings,
        estimatedAnnualSavings: calculation.annualSavings,
        co2ReductionTons: calculation.co2ReductionTons,
        topRecommendations: topRecs,
        executiveSummary: summary
      });
    }, 450);
  });
}
