import React from "react";

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0 to 100
  max?: number;
  className?: string;
  color?: string; // Tailwind class background color, e.g. "bg-emerald-600" or a custom gradient
}

export function Progress({ value, max = 100, className = "", color = "bg-emerald-600", ...props }: ProgressProps) {
  const normalizedValue = Math.min(max, Math.max(0, value));
  const percent = (normalizedValue / max) * 100;

  return (
    <div className={`w-full bg-slate-100 rounded-full h-1.5 overflow-hidden border border-slate-200/50 ${className}`} {...props}>
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${color}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
