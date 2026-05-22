import React from "react";

interface AnalysisModuleCardProps {
  id?: string;
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: string | number;
    isPositive?: boolean;
    label?: string;
  };
  colorTheme?: "emerald" | "rose" | "amber" | "blue" | "slate";
  children?: React.ReactNode;
}

export function AnalysisModuleCard({
  id,
  title,
  value,
  subtitle,
  icon,
  trend,
  colorTheme = "slate",
  children
}: AnalysisModuleCardProps) {
  const getThemeClasses = () => {
    switch (colorTheme) {
      case "emerald":
        return {
          bg: "bg-emerald-50/40 border-emerald-100",
          text: "text-emerald-700",
          valueColor: "text-emerald-700",
          trendBg: "bg-emerald-100 text-emerald-800"
        };
      case "rose":
        return {
          bg: "bg-rose-50/40 border-rose-100",
          text: "text-rose-700",
          valueColor: "text-rose-700",
          trendBg: "bg-rose-100 text-rose-800"
        };
      case "amber":
        return {
          bg: "bg-amber-50/40 border-amber-100",
          text: "text-amber-700",
          valueColor: "text-amber-800",
          trendBg: "bg-amber-100 text-amber-800"
        };
      case "blue":
        return {
          bg: "bg-blue-50/40 border-blue-100",
          text: "text-blue-700",
          valueColor: "text-blue-800",
          trendBg: "bg-blue-100 text-blue-800"
        };
      default:
        return {
          bg: "bg-white border-slate-150",
          text: "text-slate-500",
          valueColor: "text-slate-800",
          trendBg: "bg-slate-100 text-slate-700"
        };
    }
  };

  const theme = getThemeClasses();

  return (
    <div
      id={id}
      className={`border rounded-2xl p-5 shadow-3xs flex flex-col justify-between transition-all hover:shadow-xs hover:border-slate-300 ${theme.bg}`}
    >
      <div>
        <div className="flex justify-between items-start mb-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
            {title}
          </span>
          {icon && <div className={`p-1.5 rounded-lg bg-white shadow-2xs ${theme.text}`}>{icon}</div>}
        </div>

        <div className="flex items-baseline space-x-1.5 mt-1">
          <span className={`text-2xl font-black font-mono leading-none tracking-tight ${theme.valueColor}`}>
            {value}
          </span>
          {subtitle && (
            <span className="text-[11px] text-slate-400 font-semibold leading-none">{subtitle}</span>
          )}
        </div>
      </div>

      {trend && (
        <div className="flex items-center space-x-2 mt-4 pt-3 border-t border-slate-100/60">
          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
            trend.isPositive ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
          }`}>
            {trend.value}
          </span>
          {trend.label && (
            <span className="text-[10px] text-slate-400 font-bold block truncate leading-none">
              {trend.label}
            </span>
          )}
        </div>
      )}

      {children && <div className="mt-3.5">{children}</div>}
    </div>
  );
}

export default AnalysisModuleCard;
