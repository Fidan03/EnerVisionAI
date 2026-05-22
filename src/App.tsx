import React, { useState } from "react";
import { Building, mockBuildings } from "./data/mockBuildings";
import { BuildingMap } from "./components/map/BuildingMap";
import { EfficiencyLegend } from "./components/map/EfficiencyLegend";
import { BuildingAnalysisDashboard } from "./components/dashboard/BuildingAnalysisDashboard";
import { 
  Building2, 
  TrendingDown, 
  Leaf, 
  AlertOctagon, 
  LineChart, 
  Sparkles,
  Info
} from "lucide-react";

export default function App() {
  const [currentView, setCurrentView] = useState<"map" | "dashboard">("map");
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [buildings, setBuildings] = useState<Building[]>(mockBuildings);
  const [notification, setNotification] = useState<{ text: string; type: "success" | "info" } | null>(null);

  // Fallback data safety mapping
  const activeBuildings = buildings.length > 0 ? buildings : mockBuildings;
  const totalBuildings = activeBuildings.length;
  
  const avgEfficiency = Math.round(
    activeBuildings.reduce((sum, b) => sum + b.energyEfficiencyScore, 0) / (totalBuildings || 1)
  );
  const criticalBuildings = activeBuildings.filter((b) => b.energyEfficiencyScore < 50).length;
  const totalSavings = activeBuildings.reduce((sum, b) => sum + b.estimatedMonthlySavings, 0);

  const handleBuildingSelect = (building: Building) => {
    setSelectedBuilding(building);
    setCurrentView("dashboard");
    triggerAlert(`Loaded detailed telemetry for ${building.name}!`, "success");
  };

  const triggerAlert = (text: string, type: "success" | "info" = "success") => {
    setNotification({ text, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] text-slate-800 flex flex-col antialiased">
      
      {/* Absolute Dynamic Alert Notification Overlay HUD */}
      {notification && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[999] bg-slate-900 border border-slate-800 text-white rounded-xl px-5 py-3 shadow-2xl flex items-center space-x-3 text-xs font-black uppercase tracking-wider animate-slide-in pointer-events-auto">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 animate-pulse" />
          <span>{notification.text}</span>
        </div>
      )}

      {/* Main Brand Header Navigation Section */}
      <header className="bg-white border-b border-slate-150 sticky top-0 z-40 px-4 md:px-8 py-4 shrink-0 shadow-3xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
          
          {/* Logo and Taglines */}
          <div>
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-sm shadow-sm select-none">
                E
              </div>
              <h1 className="text-lg font-black tracking-tight text-slate-900 leading-none">
                EnerVision AI
              </h1>
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1.5 flex items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
              AI Energy Cost Optimizer for Commercial Buildings
            </p>
          </div>

          {/* Quick HUD Navigation Stats */}
          <div className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-wider text-slate-500 bg-slate-100/60 border border-slate-150 px-3 py-1.5 rounded-xl">
            <span>Baku Network Status:</span>
            <span className="text-emerald-600 font-extrabold flex items-center">
              ● Online Optimizing
            </span>
          </div>
        </div>
      </header>

      {/* Primary Context Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6">
        
        {currentView === "map" ? (
          <div className="space-y-6 animate-fade-in">
            
            {/* Portfolio Summary Widgets Panel (Top of the map page) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Card 1: Portfoli Size */}
              <div className="bg-slate-900 border border-slate-800 text-white p-5 rounded-2xl shadow-3xs flex flex-col justify-between transition-all hover:scale-[1.01]">
                <div>
                  <span className="text-[10px] uppercase font-black text-slate-400 tracking-widest block leading-none">
                    Portfolio Assets
                  </span>
                  <span className="text-2xl font-black font-mono mt-2 block text-emerald-400">
                    {totalBuildings.toString().padStart(2, "0")}
                  </span>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center space-x-1.5 text-[10px] text-slate-500 font-bold">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>Commercial Properties</span>
                </div>
              </div>

              {/* Card 2: Average Efficiency score */}
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-3xs flex flex-col justify-between transition-all hover:scale-[1.01]">
                <div>
                  <span className="text-[10px] uppercase font-black text-slate-450 tracking-widest block leading-none">
                    Average Efficiency
                  </span>
                  <span className="text-2xl font-black font-mono mt-2 block text-slate-800">
                    {avgEfficiency}/100
                  </span>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100/60 flex items-center space-x-1.5 text-[10px] text-amber-500 font-bold">
                  <TrendingDown className="w-3.5 h-3.5" />
                  <span>Target: 80+ (Needs Staging)</span>
                </div>
              </div>

              {/* Card 3: Total estimated savings */}
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-3xs flex flex-col justify-between transition-all hover:scale-[1.01]">
                <div>
                  <span className="text-[10px] uppercase font-black text-slate-450 tracking-widest block leading-none">
                    Aggregate Savings Rate
                  </span>
                  <span className="text-2xl font-black font-mono mt-2 block text-emerald-600">
                    ${totalSavings.toLocaleString()}/Mo
                  </span>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100/60 flex items-center space-x-1.5 text-[10px] text-slate-400 font-bold">
                  <Leaf className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                  <span>Integrated Net Energy Margin</span>
                </div>
              </div>

              {/* Card 4: Critical low efficiency buildings */}
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-3xs flex flex-col justify-between transition-all hover:scale-[1.01]">
                <div>
                  <span className="text-[10px] uppercase font-black text-slate-450 tracking-widest block leading-none">
                    Critical Heat Waste Nodes
                  </span>
                  <span className={`text-2xl font-black font-mono mt-2 block ${criticalBuildings > 0 ? "text-rose-500 animate-pulse" : "text-slate-800"}`}>
                    0{criticalBuildings}
                  </span>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100/60 flex items-center space-x-1.5 text-[10px] text-rose-500 font-extrabold">
                  <AlertOctagon className="w-3.5 h-3.5" />
                  <span>HVAC Upgrades Urgent</span>
                </div>
              </div>

            </div>

            {/* Instruction Callout Header for Baku interactive markers */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-855 rounded-2xl p-5 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <div className="space-y-1">
                <span className="text-[9px] text-emerald-400 uppercase font-black tracking-widest block">
                  Interactive GIS Grid Explorer
                </span>
                <h2 className="text-sm font-black text-white">
                  Real-time Azerbaijan Grid Load & Energy Waste Visualization
                </h2>
                <p className="text-[11px] text-slate-350 leading-relaxed font-semibold max-w-2xl">
                  Click on any building pin below to request high-precision thermal assessments, HVAC setback timings, solar weather multipliers, and real-time off-peak cost schedules.
                </p>
              </div>
              
              <div className="flex items-center space-x-1.5 text-[10px] bg-white/10 text-emerald-300 font-bold px-3 py-1.5 rounded-lg border border-white/5 shrink-0 self-start sm:self-auto">
                <Sparkles className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
                <span>{buildings.length > 0 ? `${buildings.length} Active OSM Footprints` : "Scanning Azerbaijan Grid..."}</span>
              </div>
            </div>

            {/* Google Maps styled Baku Grid with beautiful custom vector overlays */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs bg-white">
              <BuildingMap
                selectedBuildingId={selectedBuilding?.id}
                onBuildingSelect={handleBuildingSelect}
                onBuildingsLoaded={(loaded) => setBuildings(loaded as any)}
              />
            </div>

            {/* Energy Efficiency scorecard legend guide */}
            <EfficiencyLegend />

          </div>
        ) : (
          /* Detailed Specific Building Analysis Dashboard Module */
          selectedBuilding && (
            <BuildingAnalysisDashboard
              selectedBuilding={selectedBuilding}
              onBackToMap={() => {
                setCurrentView("map");
                setSelectedBuilding(null);
                triggerAlert("Returned to portfolio overview map.", "info");
              }}
            />
          )
        )}
      </main>

      {/* Humble Footer of MVP */}
      <footer className="bg-white border-t border-slate-150 px-4 py-6 mt-12 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider space-y-3 md:space-y-0">
          <span>EnerVision AI Corporation • Baku Grid Controller © 2026</span>
          <div className="flex space-x-4">
            <span className="cursor-pointer hover:text-slate-600 transition-colors">Privacy Policy</span>
            <span>•</span>
            <span className="cursor-pointer hover:text-slate-600 transition-colors">Grid Compliance</span>
            <span>•</span>
            <span className="cursor-pointer hover:text-slate-600 transition-colors">Baku GIS Service</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
