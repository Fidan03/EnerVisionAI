import { EnvironmentalData } from "../types/energy";
import { simulateEnvData } from "../data/mockEnvironmentalData";

export async function getEnvironmentalData(latitude: number, longitude: number): Promise<EnvironmentalData> {
  // Simulate network latency like a real remote NASA/Earth Engine HTTP request
  return new Promise((resolve) => {
    setTimeout(() => {
      const data = simulateEnvData(latitude, longitude);
      resolve(data);
    }, 600);
  });
}
