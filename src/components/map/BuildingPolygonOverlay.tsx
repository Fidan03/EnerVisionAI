import React from "react";
import { Polygon, Popup } from "react-leaflet";
import { Building } from "../../data/mockBuildings";
import { ArrowRight, Sparkles, Sun } from "lucide-react";
import { getEfficiencyLabel } from "../../utils/energyStatus";

interface BuildingPolygonOverlayProps {
  key?: string;
  building: Building;
  onSelect: (building: Building) => void;
  isSelected: boolean;
  activeLayer?: "efficiency" | "renewables";
}

export function BuildingPolygonOverlay({
  building,
  onSelect,
  isSelected,
  activeLayer = "efficiency"
}: BuildingPolygonOverlayProps) {
  // Color palette and borders mapped to classification criteria
  const getEfficiencyStyle = (b: any, selected: boolean, layer: "efficiency" | "renewables") => {
    let colors = { fillColor: "#EF4444", color: "#B91C1C" }; // Red (Critical if < 50)
    
    const score = layer === "renewables" 
      ? (b.renewablePotentialScore ?? b.renewablePotential?.solarPotentialScore ?? 50)
      : b.energyEfficiencyScore;

    if (score >= 80) {
      colors = { fillColor: "#10B981", color: "#047857" }; // Green (>= 80)
    } else if (score >= 65) {
      colors = { fillColor: "#FACC15", color: "#CA8A04" }; // Yellow (>= 65)
    } else if (score >= 50) {
      colors = { fillColor: "#F97316", color: "#C2410C" }; // Orange (>= 50)
    }

    return {
      fillColor: colors.fillColor,
      color: selected ? "#ffffff" : colors.color,
      fillOpacity: selected ? 0.65 : 0.45,
      weight: selected ? 4 : 2,
      opacity: 0.95,
    };
  };

  const currentStyle = getEfficiencyStyle(building, isSelected, activeLayer);
  const colorHex = currentStyle.fillColor;

  // Extract Renewable Readiness fields with robust defaults
  const solarPanels = building.renewableAssets?.solarPanels || "Unknown";
  const bestUpgrade = building.recommendedRenewableTools?.[0]?.toolName || "Rooftop Solar PV";
  const renewablePriorityScore = building.renewablePotential?.renewableUpgradePriority ?? 50;

  return (
    <Polygon
      positions={building.footprint}
      pathOptions={{
        ...currentStyle,
        className: "cursor-pointer transition-all duration-300"
      }}
      eventHandlers={{
        mouseover: (e) => {
          e.target.setStyle({
            fillOpacity: isSelected ? 0.65 : 0.55,
            weight: isSelected ? 4 : 3,
            color: isSelected ? "#ffffff" : currentStyle.color
          });
        },
        mouseout: (e) => {
          e.target.setStyle(getEfficiencyStyle(building, isSelected, activeLayer));
        }
      }}
    >
      <Popup>
        <div className="text-slate-900 font-sans space-y-3.5 antialiased select-none w-64">
          <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-wider">
            <span 
              className="px-2 py-0.5 rounded-md"
              style={{
                backgroundColor: `${colorHex}15`,
                color: colorHex,
                border: `1px solid ${colorHex}30`
              }}
            >
              {building.type} • {activeLayer === "renewables" ? "Renewable View" : getEfficiencyLabel(building.energyEfficiencyScore)}
            </span>
            <span className="text-slate-400 font-mono">
              {building.id.toUpperCase()}
            </span>
          </div>

          <div>
            <h3 className="text-sm font-black text-slate-900 leading-none">
              {building.name}
            </h3>
            <p className="text-[10px] text-slate-400 font-semibold mt-1">
              {building.address}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-slate-50 border border-slate-100 p-2 rounded-lg">
              <span className="text-[7.5px] text-slate-400 uppercase font-black tracking-wider block mb-0.5">
                EFFICIENCY INDEX
              </span>
              <span className="text-xs font-mono font-black text-slate-800">
                {building.energyEfficiencyScore}/100
              </span>
            </div>
            <div className="bg-slate-50 border border-slate-100 p-2 rounded-lg">
              <span className="text-[7.5px] text-slate-400 uppercase font-black tracking-wider block mb-0.5">
                WASTE RISK
              </span>
              <span className="text-xs font-mono font-black text-rose-500">
                {building.wasteRiskScore}%
              </span>
            </div>
          </div>

          {/* New Renewable Readiness map popup card HUD */}
          <div className="bg-slate-900 text-white p-3 rounded-xl space-y-2.5 border border-slate-800 shadow-xl">
            <div className="flex items-center space-x-1 border-b border-slate-800 pb-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-[7.5px] text-emerald-400 font-black tracking-widest uppercase">
                Solar &amp; Renewable Potential
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div>
                <span className="text-slate-450 text-[7.5px] block font-extrabold uppercase mb-0.5 text-slate-400">Solar Panels</span>
                <span className={`font-black uppercase text-[8px] px-1.5 py-0.5 rounded ${
                  solarPanels === "Detected" ? "bg-emerald-500/25 text-emerald-300" :
                  solarPanels === "Not Detected" ? "bg-rose-500/25 text-rose-300" :
                  "bg-amber-500/25 text-amber-300"
                }`}>
                  {solarPanels}
                </span>
              </div>
              <div>
                <span className="text-slate-450 text-[7.5px] block font-extrabold uppercase mb-0.5 text-slate-400">Priority score</span>
                <span className="font-mono font-black text-emerald-400 text-[11px]">
                  {renewablePriorityScore}/100
                </span>
              </div>
            </div>

            <div className="pt-1.5 border-t border-slate-800">
              <span className="text-[7.5px] text-slate-400 block mb-0.5 uppercase font-black">Best Next upgrade Recommendation:</span>
              <p className="text-[10px] font-bold text-white leading-tight flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-400 inline shrink-0" />
                {bestUpgrade}
              </p>
            </div>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-100/50 p-2 rounded-lg flex justify-between items-center">
            <span className="text-[7.5px] text-slate-500 uppercase font-black tracking-wider">
              EST. SAVINGS RATE
            </span>
            <span className="text-xs font-mono font-black text-emerald-600">
              +${building.estimatedMonthlySavings.toLocaleString()}/mo
            </span>
          </div>

          {/* Core Navigation trigger back to React top-level viewport toggle */}
          <button
            onClick={() => onSelect(building)}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-lg py-2 px-3 font-semibold uppercase text-[9px] tracking-wider flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
          >
            <span>Open Analysis</span>
            <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
          </button>
        </div>
      </Popup>
    </Polygon>
  );
}

export default BuildingPolygonOverlay;
