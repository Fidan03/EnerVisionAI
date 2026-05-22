import React from "react";

interface LegendItemProps {
  label: string;
  color: "green" | "yellow" | "orange" | "red";
  range: string;
}

export function EfficiencyLegend() {
  const items: LegendItemProps[] = [
    { label: "Efficient", color: "green", range: "80–100" },
    { label: "Moderate", color: "yellow", range: "65–79" },
    { label: "Inefficient", color: "orange", range: "50–64" },
    { label: "Critical", color: "red", range: "0–49" }
  ];

  const getColorClasses = (color: string) => {
    switch (color) {
      case "green":
        return "bg-emerald-500 text-white shadow-emerald-100/50";
      case "yellow":
        return "bg-amber-400 text-white shadow-amber-100/50";
      case "orange":
        return "bg-orange-500 text-white shadow-orange-100/50";
      case "red":
        return "bg-rose-500 text-white shadow-rose-100/50";
      default:
        return "bg-slate-400 text-white shadow-slate-100/50";
    }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-3xs space-y-3">
      <div className="flex items-center space-x-1.5 border-b border-slate-100 pb-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
          Energy Efficiency Score Guide
        </span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((item, index) => (
          <div key={index} className="flex items-center space-x-2.5">
            <div className={`w-3.5 h-3.5 rounded-full ${getColorClasses(item.color)} flex items-center justify-center text-[7px] font-black shrink-0`}>
              •
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800 leading-none">{item.label}</p>
              <p className="text-[10px] text-slate-400 font-semibold font-mono mt-0.5">Score: {item.range}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default EfficiencyLegend;
