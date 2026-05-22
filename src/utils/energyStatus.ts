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

export function getEfficiencyStyle(score: number) {
  let fillColor = "#EF4444"; // Red if < 50
  let color = "#B91C1C";

  if (score >= 80) {
    fillColor = "#10B981"; // Green
    color = "#047857";
  } else if (score >= 65) {
    fillColor = "#FACC15"; // Yellow
    color = "#CA8A04";
  } else if (score >= 50) {
    fillColor = "#F97316"; // Orange
    color = "#C2410C";
  }

  return {
    fillColor,
    color,
    fillOpacity: 0.45,
    opacity: 0.95,
    weight: 2
  };
}

