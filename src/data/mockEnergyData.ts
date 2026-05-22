export const mockEnergyData = {
  weeklyUsage: [
    { day: "Mon", actual: 1240, optimized: 1080 },
    { day: "Tue", actual: 1320, optimized: 1110 },
    { day: "Wed", actual: 1410, optimized: 1190 },
    { day: "Thu", actual: 1380, optimized: 1160 },
    { day: "Fri", actual: 1510, optimized: 1240 },
    { day: "Sat", actual: 990, optimized: 850 },
    { day: "Sun", actual: 910, optimized: 780 }
  ]
};

// Generates building-specific actual/optimized curve offset against monthly bill metrics
export function simulateEnergyCurve(monthlyElectricityBill: number) {
  const scale = monthlyElectricityBill / 18500;
  return mockEnergyData.weeklyUsage.map(item => ({
    day: item.day,
    actual: Math.round(item.actual * scale),
    optimized: Math.round(item.optimized * scale),
    "Manual System Base ($)": Math.round(item.actual * scale * 0.12),
    "EnerVision AI ($)": Math.round(item.optimized * scale * 0.12)
  }));
}
