export function formatCurrency(val: number | string | undefined | null): string {
  if (val === undefined || val === null) return "$0";
  const num = typeof val === 'string' ? parseFloat(val) : val;
  if (isNaN(num)) return "$0";
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(num);
}

export function formatPercentage(val: number | string | undefined | null): string {
  if (val === undefined || val === null) return "0%";
  const num = typeof val === 'string' ? parseFloat(val) : val;
  if (isNaN(num)) return "0%";
  return `${num}%`;
}

export function formatTons(val: number | string | undefined | null): string {
  if (val === undefined || val === null) return "0.0 Ton";
  const num = typeof val === 'string' ? parseFloat(val) : val;
  if (isNaN(num)) return "0.0 Ton";
  return `${num.toFixed(1)} MT CO₂`;
}

export function formatDynamicValue(val: any, format?: string): string {
  if (val === undefined || val === null) return "—";
  if (format === 'currency') return formatCurrency(val);
  if (format === 'percent') return formatPercentage(val);
  if (format === 'tons') return formatTons(val);
  return String(val);
}
