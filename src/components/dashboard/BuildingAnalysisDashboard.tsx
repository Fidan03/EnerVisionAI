import React, { useState } from "react";
import { Building } from "../../data/mockBuildings";
import { getEfficiencyColor, getEfficiencyLabel } from "../../utils/energyStatus";
import { AnalysisModuleCard } from "./AnalysisModuleCard";
import { EnergyLineChart } from "../charts/EnergyLineChart";
import { CoolingLoadChart } from "../charts/CoolingLoadChart";
import { 
  ArrowLeft, 
  TrendingDown, 
  Zap, 
  Flame, 
  Sun, 
  AlertTriangle, 
  CheckCircle, 
  DollarSign, 
  Calendar, 
  UserCheck, 
  Sliders, 
  FileText,
  Printer,
  ChevronRight,
  Shield,
  Clock,
  Gauge,
  Sparkles
} from "lucide-react";

interface BuildingAnalysisDashboardProps {
  selectedBuilding: Building;
  onBackToMap: () => void;
}

export function BuildingAnalysisDashboard({
  selectedBuilding,
  onBackToMap
}: BuildingAnalysisDashboardProps) {
  const [activeTab, setActiveTab] = useState<"insights" | "schedule" | "renewables">("insights");
  const [printStatus, setPrintStatus] = useState<boolean>(false);

  // Generate customized daily load curves based on the building's monthly electricity bill
  const generateEnergyData = () => {
    const scale = selectedBuilding.monthlyElectricityBill / 30; // approx daily spend
    return [
      { day: "Mon", actual: Math.round(scale * 1.15), optimized: Math.round(scale * 0.82) },
      { day: "Tue", actual: Math.round(scale * 1.18), optimized: Math.round(scale * 0.81) },
      { day: "Wed", actual: Math.round(scale * 1.22), optimized: Math.round(scale * 0.83) },
      { day: "Thu", actual: Math.round(scale * 1.14), optimized: Math.round(scale * 0.80) },
      { day: "Fri", actual: Math.round(scale * 1.25), optimized: Math.round(scale * 0.84) },
      { day: "Sat", actual: Math.round(scale * 0.65), optimized: Math.round(scale * 0.55) },
      { day: "Sun", actual: Math.round(scale * 0.58), optimized: Math.round(scale * 0.51) }
    ];
  };

  const generateCoolingLoadForecast = () => {
    const baseLoad = selectedBuilding.occupancyPercent * 0.8;
    return [
      { time: "08:00", load: Math.round(baseLoad * 0.6) },
      { time: "10:00", load: Math.round(baseLoad * 0.75) },
      { time: "12:00", load: Math.round(baseLoad * 1.0) }, // Noon peak standard load
      { time: "14:00", load: Math.round(baseLoad * 1.1) }, // Late afternoon peak solar heat
      { time: "16:00", load: Math.round(baseLoad * 1.15) },
      { time: "18:00", load: Math.round(baseLoad * 0.9) },
      { time: "20:00", load: Math.round(baseLoad * 0.7) },
      { time: "22:00", load: Math.round(baseLoad * 0.45) }
    ];
  };

  const energyData = generateEnergyData();
  const coolingLoadForecast = generateCoolingLoadForecast();

  // Dynamic values based on parameters
  const getEfficiencyTheme = (score: number) => {
    if (score >= 80) return "emerald";
    if (score >= 65) return "amber";
    if (score >= 50) return "blue";
    return "rose";
  };

  const themeColor = getEfficiencyTheme(selectedBuilding.energyEfficiencyScore);
  const efficiencyLabel = getEfficiencyLabel(selectedBuilding.energyEfficiencyScore);

  // Generate dynamic HVAC recommendations specific to the selected building's stats
  const getRecommendations = () => {
    const recs = [
      {
        id: "rec1",
        title: "Pre-Cooling & Night Load Shifting",
        desc: "Schedule deep indoor temperature pre-cooling down to 21.0°C daily from 06:00 to 08:00 during low off-peak tariff rates.",
        impact: "Saves ~12% overall daily thermal energy output.",
        priority: "High",
        badge: "Algorithmic Shift"
      },
      {
        id: "rec2",
        title: "Peak Window Demand Curtailment",
        desc: "Set active staging limiters on the secondary water compressor blocks or allow soft air drift up to 24.5°C between 12:00 - 16:30 standard peak hours.",
        impact: "Curtails maximum grid demand surcharges.",
        priority: "High",
        badge: "Tariff Defense"
      },
      {
        id: "rec3",
        title: "Dynamic Occupancy Thermostat Setbacks",
        desc: `Recalibrate HVAC startup logic to coordinate with the building's current ${selectedBuilding.occupancyPercent}% occupancy rate. Set automatic 26.5°C setbacks when floors report low sensor activity.`,
        impact: "Diminishes waste under high partial load cycles.",
        priority: "Medium",
        badge: "Occupancy Adaptive"
      }
    ];

    if (selectedBuilding.hvacAgeYears > 10) {
      recs.push({
        id: "rec4",
        title: "Preventative Expansion Valve Refurbishment",
        desc: `The central compressor coil is estimated at ${selectedBuilding.hvacAgeYears} years of operation. Schedule a maintenance recharge check of the coolant lines and verify expansion valve seals.`,
        impact: "Counteracts internal mechanical staging friction Losses.",
        priority: "Medium",
        badge: "Mechanical Service"
      });
    }

    if (selectedBuilding.areaSqm > 15000) {
      recs.push({
        id: "rec5",
        title: "Zone Venting Balancing Loops",
        desc: "Adjust flow dampers on perimeter zones. High perimeter solar envelope heat creates localized over-cooling cycles on core central zones.",
        impact: "Clears core fan energy losses.",
        priority: "Low",
        badge: "Pneumatic Balance"
      });
    }

    return recs;
  };

  const recommendations = getRecommendations();

  // Handle mock printing triggers
  const triggerPrintSimulation = () => {
    setPrintStatus(true);
    setTimeout(() => {
      setPrintStatus(false);
      window.print();
    }, 1200);
  };

  return (
    <div className={`space-y-6 animate-fade-in`}>
      {/* Top action contextual control panel header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white border border-slate-200/80 p-5 rounded-2xl shadow-3xs space-y-4 md:space-y-0">
        <div className="flex items-center space-x-3.5">
          <button
            onClick={onBackToMap}
            className="group flex h-10 w-10 items-center justify-center rounded-xl border border-slate-205 bg-white text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs hover:scale-105 active:scale-95 cursor-pointer shrink-0"
            title="Return to Baku Map View"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          </button>
          
          <div>
            <div className="flex items-center space-x-2.5">
              <h1 className="text-xl font-black text-slate-800 tracking-tight leading-none">
                {selectedBuilding.name}
              </h1>
              <span className={`text-[9px] uppercase font-black px-2.5 py-0.5 rounded-full ${
                themeColor === 'emerald' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                themeColor === 'amber' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                themeColor === 'blue' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                'bg-rose-50 text-rose-700 border border-rose-100'
              }`}>
                {selectedBuilding.type}
              </span>
            </div>
            
            <p className="text-xs text-slate-400 font-bold mt-1.5 flex items-center">
              <span className="inline-block w-2 h-2 rounded-full bg-slate-300 mr-2" />
              {selectedBuilding.address} • Baku Real Estate Zone
            </p>
          </div>
        </div>

        {/* Top Control Buttons */}
        <div className="flex items-center space-x-2">
          <div className="bg-slate-100 p-0.5 rounded-xl flex">
            <button
              onClick={() => setActiveTab("insights")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all select-none cursor-pointer ${
                activeTab === "insights"
                  ? "bg-white text-slate-800 shadow-3xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Core Analytics
            </button>
            <button
              onClick={() => setActiveTab("schedule")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all select-none cursor-pointer ${
                activeTab === "schedule"
                  ? "bg-white text-slate-800 shadow-3xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              HVAC Timelines
            </button>
            <button
              onClick={() => setActiveTab("renewables")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all select-none cursor-pointer ${
                activeTab === "renewables"
                  ? "bg-white text-slate-800 shadow-3xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Renewables
            </button>
          </div>

          <button
            onClick={triggerPrintSimulation}
            disabled={printStatus}
            className="bg-slate-900 hover:bg-slate-800 text-white border border-slate-900 rounded-xl px-4 py-2 text-xs font-black uppercase tracking-widest flex items-center space-x-2 transition-all active:scale-95 shadow-3xs cursor-pointer disabled:opacity-50"
          >
            {printStatus ? (
              <>
                <div className="w-3.5 h-3.5 rounded-full border-2 border-t-transparent border-white animate-spin shrink-0" />
                <span>Publishing PDF...</span>
              </>
            ) : (
              <>
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export Audit Report</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* KPI Overviews Summary Grid holding the requested 6 key metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Metric 1: Efficiency score */}
        <AnalysisModuleCard
          title="Efficiency Rating"
          value={`${selectedBuilding.energyEfficiencyScore}/100`}
          subtitle={efficiencyLabel}
          colorTheme={themeColor}
          icon={<Gauge className="w-4 h-4" />}
          trend={{
            value: `Ranked #${selectedBuilding.energyEfficiencyScore > 75 ? 'Tier A' : 'Tier C'}`,
            isPositive: selectedBuilding.energyEfficiencyScore >= 65,
            label: "SaaS Benchmark"
          }}
        />

        {/* Metric 2: Waste Risk score */}
        <AnalysisModuleCard
          title="Energy Waste Risk"
          value={`${selectedBuilding.wasteRiskScore}%`}
          subtitle={selectedBuilding.wasteRiskScore > 75 ? "Severe Leakage" : selectedBuilding.wasteRiskScore > 50 ? "Moderate Alert" : "Stable Zone"}
          colorTheme={selectedBuilding.wasteRiskScore > 75 ? "rose" : selectedBuilding.wasteRiskScore > 50 ? "amber" : "emerald"}
          icon={<Flame className="w-4 h-4" />}
          trend={{
            value: selectedBuilding.wasteRiskScore > 75 ? "+14% Drift" : "-2.1% Drift",
            isPositive: selectedBuilding.wasteRiskScore < 60,
            label: "Over baseline limits"
          }}
        />

        {/* Metric 3: Current grid bill */}
        <AnalysisModuleCard
          title="Monthly utility bill"
          value={`$${selectedBuilding.monthlyElectricityBill.toLocaleString()}`}
          subtitle="Grid Tariff standard"
          colorTheme="slate"
          icon={<Zap className="w-4 h-4" />}
          trend={{
            value: "Baku Commercial III",
            isPositive: true,
            label: "Pricing Tier"
          }}
        />

        {/* Metric 4: Estimated Monthly Savings */}
        <AnalysisModuleCard
          title="Optimized month saving"
          value={`$${selectedBuilding.estimatedMonthlySavings.toLocaleString()}`}
          subtitle="Expected Margin"
          colorTheme="emerald"
          icon={<TrendingDown className="w-4 h-4 text-emerald-600" />}
          trend={{
            value: `${Math.round((selectedBuilding.estimatedMonthlySavings / selectedBuilding.monthlyElectricityBill) * 100)}% Tariff Cut`,
            isPositive: true,
            label: "Guaranteed offset target"
          }}
        />

        {/* Metric 5: Estimated Annual Savings */}
        <AnalysisModuleCard
          title="Estimated annual saving"
          value={`$${selectedBuilding.estimatedAnnualSavings.toLocaleString()}`}
          subtitle="Yearly Net Profit"
          colorTheme="emerald"
          icon={<DollarSign className="w-4 h-4 text-emerald-600" />}
          trend={{
            value: "ROI: 3.5 Months",
            isPositive: true,
            label: "Estimated Payback cycle"
          }}
        />

        {/* Metric 6: Carbon dioxide reduction target */}
        <AnalysisModuleCard
          title="CO2 reduction"
          value={`${selectedBuilding.co2ReductionTons} Tons`}
          subtitle="Net-Zero Credit offset"
          colorTheme="blue"
          icon={<CheckCircle className="w-4 h-4 text-blue-500" />}
          trend={{
            value: "Certified Carbon",
            isPositive: true,
            label: "Paris Climate standard"
          }}
        />
      </div>

      {activeTab === "insights" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Main Stream with Thermodynamic charts and exposures */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Module 1: Energy Performance Assessment Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-3xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <div className={`w-3.5 h-3.5 rounded-full ${
                    themeColor === 'emerald' ? 'bg-emerald-500' :
                    themeColor === 'amber' ? 'bg-amber-400' :
                    themeColor === 'blue' ? 'bg-blue-400' :
                    'bg-rose-500'
                  }`} />
                  <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                    Core Energy Performance Assessment
                  </h2>
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                  Telemetry Live Index
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 bg-slate-50 border border-slate-150 p-4 rounded-xl flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wide">
                      Thermodynamic Profile
                    </span>
                    <span className="text-xl font-black font-mono text-slate-800 block mt-1.5">
                      {selectedBuilding.areaSqm.toLocaleString()} m²
                    </span>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                    <span>Floor Area Sqm</span>
                    <span className="text-slate-700 font-mono font-black">Gross Interior</span>
                  </div>
                </div>

                <div className="md:col-span-4 bg-slate-50 border border-slate-150 p-4 rounded-xl flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wide">
                      Dynamic Occupancy Pattern
                    </span>
                    <span className="text-xl font-black font-mono text-slate-800 block mt-1.5">
                      {selectedBuilding.occupancyPercent}% Peak
                    </span>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                    <span>Staging Limiters</span>
                    <span className="text-emerald-600 font-bold">Enabled</span>
                  </div>
                </div>

                <div className="md:col-span-4 bg-slate-50 border border-slate-150 p-4 rounded-xl flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wide">
                      HVAC System Vintage Age
                    </span>
                    <span className="text-xl font-black font-mono text-slate-800 block mt-1.5">
                      {selectedBuilding.hvacAgeYears} Years
                    </span>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                    <span>Compressor Life</span>
                    <span className={`${selectedBuilding.hvacAgeYears > 10 ? 'text-amber-600' : 'text-slate-600'} font-bold`}>
                      {selectedBuilding.hvacAgeYears > 10 ? 'Aging State' : 'Optimal'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50/70 border border-slate-150 p-4 rounded-xl">
                <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                  The thermodynamic assessment for <strong className="text-slate-800">{selectedBuilding.name}</strong> establishes that the system operates at a <strong className="text-slate-800">{efficiencyLabel}</strong> level. With an efficiency score of <strong className="text-slate-800">{selectedBuilding.energyEfficiencyScore}/100</strong>, high occupancy ratios ({selectedBuilding.occupancyPercent}%), and old refrigeration compressor cycles, peak daylight hours load staging creates severe voltage demand spikes. Applying setback sequencing is expected to drop maximum grid draw indices by <span className="text-emerald-600 font-black font-mono">{Math.round((selectedBuilding.estimatedMonthlySavings / selectedBuilding.monthlyElectricityBill) * 100)}%</span>.
                </p>
              </div>
            </div>

            {/* Charts: Recharts Actual vs Optimized Grid Energy Demand curve */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-3xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <div>
                  <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                    Actual vs Optimized Daily Demand Analysis
                  </h2>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                    Modeled daily average electrical draw over a 7-day operational loop
                  </p>
                </div>
                <span className="text-[10px] font-mono font-black text-emerald-600 uppercase bg-emerald-50 px-2 py-0.5 rounded">
                  Saving Targets
                </span>
              </div>
              <EnergyLineChart data={energyData} xKey="day" unit=" kW" />
            </div>

            {/* Forecast: Recharts Cooling loads daily pattern */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-3xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                    Daily Thermal Cooling Load Forecast Profile
                  </h2>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                    Staged chiller compression load requirement by operational time increments
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <span className="text-[8px] font-black uppercase tracking-wider text-slate-455">Peak Hours Indicator</span>
                </div>
              </div>
              <CoolingLoadChart data={coolingLoadForecast} xKey="time" barKey="load" />
            </div>
          </div>

          {/* Right Column: recommendations, satellite risks, tariffs scheduling */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Module 2: Satellite GIS & Weather Risk Panel */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-3xs space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center">
                  <Sun className="w-4 h-4 text-amber-500 mr-2 shrink-0 animate-spin-slow" />
                  <span>Satellite & Weather Risk</span>
                </h2>
                <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                  Baku localized microclimate and facade satellite metrics
                </p>
              </div>

              {/* Satellite Metrics parameters */}
              <div className="space-y-3.5">
                {/* Metric 1 - Urban Heat score */}
                <div>
                  <div className="flex justify-between items-center text-[11px] mb-1 font-semibold text-slate-600">
                    <span>Urban Micro-Heat Exposure</span>
                    <span className="text-rose-600 font-mono font-bold">
                      {Math.round(selectedBuilding.energyEfficiencyScore * 0.9 + 15)} / 100
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-rose-500 h-full rounded-full transition-all duration-505"
                      style={{ width: `${Math.round(selectedBuilding.energyEfficiencyScore * 0.9 + 15)}%` }}
                    />
                  </div>
                </div>

                {/* Metric 2 - Roof sunlight solar exposure */}
                <div>
                  <div className="flex justify-between items-center text-[11px] mb-1 font-semibold text-slate-600">
                    <span>Rooftop Solar radiation exposure</span>
                    <span className="text-amber-500 font-mono font-bold">
                      {Math.round(selectedBuilding.wasteRiskScore * 0.85 + 10)} / 100
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-amber-400 h-full rounded-full transition-all duration-505"
                      style={{ width: `${Math.round(selectedBuilding.wasteRiskScore * 0.85 + 10)}%` }}
                    />
                  </div>
                </div>

                {/* Metric 3 - Thermal cooling demand risk indicators */}
                <div className="bg-slate-50 border border-slate-150 p-3 h-20 rounded-xl flex items-center justify-between shadow-3xs">
                  <div>
                    <span className="text-[8px] text-slate-400 font-black uppercase tracking-wider block leading-none">
                      Relative risk peak indexes
                    </span>
                    <span className="text-sm font-black text-slate-800 block mt-1">
                      {selectedBuilding.wasteRiskScore > 75 ? "Extreme Cooling Demand" : selectedBuilding.wasteRiskScore > 50 ? "High Load Stress" : "Stable Buffer"}
                    </span>
                  </div>
                  
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    selectedBuilding.wasteRiskScore > 75 ? "bg-rose-100 text-rose-600 animate-pulse" : "bg-emerald-100 text-emerald-600"
                  }`}>
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  </div>
                </div>
              </div>
            </div>

            {/* Module 3: HVAC Optimization Recommendations List */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-3xs space-y-4">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <div>
                  <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                    Targeted HVAC Recommendations
                  </h2>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                    Coordinated mechanical adjustment list
                  </p>
                </div>
                <span className="text-xs bg-slate-10s text-slate-800 font-black px-2 py-0.5 rounded-lg border border-slate-150">
                  {recommendations.length} Actions
                </span>
              </div>

              {/* Dynamic mapped recommendation points */}
              <div className="space-y-4 max-h-[440px] overflow-y-auto pr-1">
                {recommendations.map((rec, index) => (
                  <div key={rec.id} className="bg-slate-50 border border-slate-150 rounded-xl p-4 space-y-2 transition-all hover:bg-white hover:border-slate-300 shadow-3xs hover:shadow-2xs">
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] uppercase font-black px-2 py-0.5 rounded bg-slate-200 border border-slate-250 text-slate-700 leading-none">
                        {rec.badge}
                      </span>
                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded leading-none ${
                        rec.priority === "High" ? "bg-rose-50 text-rose-600 border border-rose-100" : "bg-amber-50 text-amber-600 border border-amber-100"
                      }`}>
                        {rec.priority} PRIORITY
                      </span>
                    </div>

                    <h4 className="text-xs font-black text-slate-800 leading-snug">
                      {index + 1}. {rec.title}
                    </h4>

                    <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
                      {rec.desc}
                    </p>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-emerald-600 font-bold">
                      <span>Mitigation impact:</span>
                      <span className="font-mono bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-md">{rec.impact}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Module 5: Executive Auditing & Savings Report summary */}
            <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl text-white space-y-4 shadow-md bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.12)_0%,transparent_60%)]">
              <div>
                <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest block">
                  Commercial Executive Audit Summary
                </span>
                <h3 className="text-sm font-black text-white mt-1.5 leading-none">
                  EnerVision Intelligent Report
                </h3>
              </div>

              <div className="space-y-2 bg-slate-800/50 p-3.5 rounded-xl border border-slate-750 text-[11px] leading-relaxed text-slate-300 font-semibold">
                By enforcing scheduled chiller sequencing targets, setback curves matching floor occupancy, and pre-cooling cycles utilizing off-peak commercial rates, <strong className="text-white font-black">{selectedBuilding.name}</strong> is audited to guarantee monthly grid energy savings of approximately <span className="text-emerald-400 font-bold font-mono">${selectedBuilding.estimatedMonthlySavings.toLocaleString()}</span>, with aggregate annual tariff optimizations reaching <span className="text-emerald-400 font-bold font-mono">${selectedBuilding.estimatedAnnualSavings.toLocaleString()}</span>.
              </div>

              <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400 font-medium">
                <span>Certification Code: EVAI-{selectedBuilding.id.substring(0,4).toUpperCase()}-2026</span>
                <span className="text-emerald-400 font-black flex items-center">
                  Verified Audit
                  <CheckCircle className="w-3.5 h-3.5 ml-1 text-emerald-400 shrink-0" />
                </span>
              </div>
            </div>
            
          </div>
        </div>
      )}

      {activeTab === "schedule" && (
        /* Tariff Scheduling and operations timelines section */
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-3xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center">
              <Clock className="w-4.5 h-4.5 text-slate-700 mr-2 shrink-0" />
              <span>Baku Commercial Power Tariff Grid Scheduling Optimizer</span>
            </h2>
            <p className="text-xs text-slate-400 font-bold mt-1">
              Mitigate high kW/h surcharges by reviewing timing schedules and adjusting setpoints automatically.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Tariff Column 1 - Off peak */}
            <div className="bg-emerald-50/50 border border-emerald-100 p-5 rounded-xl space-y-3 shadow-3xs hover:shadow-2xs transition-all">
              <div className="flex justify-between items-center pb-2 border-b border-emerald-100/60">
                <span className="text-xs font-black text-emerald-800 uppercase tracking-wide">
                  1. Off-peak window
                </span>
                <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded font-black">
                  $0.06 / kWh
                </span>
              </div>
              <p className="text-[11px] text-emerald-900 font-semibold leading-relaxed">
                Duration: **22:00 to 08:00** local Baku clock. Low baseline residential and heavy industrial network draw.
              </p>
              <div className="bg-white/80 p-3 rounded-lg border border-emerald-100 text-[10px] text-slate-600 font-bold">
                🚀 Action: Run cooling coils to deeply pre-charge physical concrete thermal storage at maximum speed.
              </div>
            </div>

            {/* Tariff Column 2 - Standard hours */}
            <div className="bg-slate-50 border border-slate-150 p-5 rounded-xl space-y-3 shadow-3xs hover:shadow-2xs transition-all">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200/60">
                <span className="text-xs font-black text-slate-700 uppercase tracking-wide">
                  2. Standard operations
                </span>
                <span className="text-[10px] font-mono bg-slate-200 text-slate-700 border border-slate-250 px-2 py-0.5 rounded font-black">
                  $0.11 / kWh
                </span>
              </div>
              <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                Duration: **08:00 to 12:00** and **17:00 to 22:00**. Normal daytime administrative and retail core cycles.
              </p>
              <div className="bg-white/80 p-3 rounded-lg border border-slate-150 text-[10px] text-slate-600 font-bold">
                ⏱️ Action: Maintain design indoor temperature loops around 22.5°C using secondary compressor blocks.
              </div>
            </div>

            {/* Tariff Column 3 - Peak Window Hours */}
            <div className="bg-rose-50/50 border border-rose-100 p-5 rounded-xl space-y-3 shadow-3xs hover:shadow-2xs transition-all">
              <div className="flex justify-between items-center pb-2 border-b border-rose-100/60">
                <span className="text-xs font-black text-rose-800 uppercase tracking-wide">
                  3. Peak daylight window
                </span>
                <span className="text-[10px] font-mono bg-rose-100 text-rose-800 border border-rose-200 px-2 py-0.5 rounded font-black">
                  $0.16 / kWh
                </span>
              </div>
              <p className="text-[11px] text-rose-900 font-semibold leading-relaxed">
                Duration: **12:00 to 17:00** peak solar radiation window. Critical grid draws risk grid overloading events.
              </p>
              <div className="bg-white/80 p-3 rounded-lg border border-rose-100 text-[10px] text-slate-600 font-bold">
                🛡️ Action: Curtail secondary blowers. Allow soft air drift up to 24.5°C using stored thermal mass cooling.
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-150 p-5 rounded-xl space-y-3.5">
            <h4 className="text-xs font-extrabold uppercase text-slate-700 tracking-wider">
              Optimal AI Suggested Daily Air Handling schedule Template
            </h4>

            {/* Daily Operational Timing Bars Visualizer */}
            <div className="space-y-2.5">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-500">
                <span>00:00 (Midnight)</span>
                <span>06:00 (Pre-cool)</span>
                <span>12:00 (Peak Window)</span>
                <span>18:00 (Evening standard)</span>
                <span>24:00 (Night shift)</span>
              </div>
              <div className="w-full h-8 rounded-xl bg-slate-200 flex overflow-hidden border border-slate-300">
                <div className="bg-emerald-500 h-full w-[25%] flex items-center justify-center text-[10px] font-black text-white hover:opacity-90" title="Off-Peak Precharge: Target 20.5C">
                  OFF-PEAK
                </div>
                <div className="bg-emerald-400 h-full w-[8.33%] flex items-center justify-center text-[10px] font-black text-white hover:opacity-90 animate-pulse" title="Intense Coils Spool: Target 19.5C">
                  DEEP COILS
                </div>
                <div className="bg-amber-400 h-full w-[16.67%] flex items-center justify-center text-[10px] font-black text-white hover:opacity-90" title="Standard Maintenance: Target 22.5C">
                  STANDARD
                </div>
                <div className="bg-rose-500 h-full w-[20.83%] flex items-center justify-center text-[10px] font-black text-white hover:opacity-90" title="Peak Curtailment: Drift to 24.5C">
                  PEAK DRIFT
                </div>
                <div className="bg-amber-400 h-full w-[20.83%] flex items-center justify-center text-[10px] font-black text-white hover:opacity-90" title="Evening Standard: Target 23.0C">
                  STANDARD
                </div>
                <div className="bg-slate-500 h-full w-[8.33%] flex items-center justify-center text-[10px] font-black text-white hover:opacity-90" title="Night Setback Mode: Coils Off">
                  NIGHT
                </div>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[10px] text-slate-500 font-bold pt-1">
                <span className="flex items-center"><span className="w-2.5 h-2.5 rounded bg-emerald-500 mr-1.5 inline-block" /> Off-Peak precharge schedule</span>
                <span className="flex items-center"><span className="w-2.5 h-2.5 rounded bg-emerald-400 mr-1.5 inline-block animate-pulse" /> Advanced pre-cooling coils timing</span>
                <span className="flex items-center"><span className="w-2.5 h-2.5 rounded bg-amber-400 mr-1.5 inline-block" /> Standard thermostat lock</span>
                <span className="flex items-center"><span className="w-2.5 h-2.5 rounded bg-rose-500 mr-1.5 inline-block" /> Peak drift limiting setpoint</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "renewables" && (
        <div className="space-y-6 animate-fade-in pb-12">
          
          {/* Header row with indicators & badges */}
          <div className="bg-slate-950 border border-slate-800 text-white rounded-2xl p-5 shadow-lg bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.15)_0%,transparent_60%)] flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
            <div>
              <div className="flex items-center space-x-2">
                <Sun className="w-5 h-5 text-amber-400 shrink-0" />
                <h2 className="text-sm font-black uppercase tracking-wider text-emerald-400">
                  Renewable Readiness Assessment HUD
                </h2>
              </div>
              <p className="text-xs text-slate-350 leading-relaxed mt-1 max-w-2xl font-semibold">
                Computer vision models automatically analyze localized asset footprints to recommend carbon emission reductions and utility tariff protections.
              </p>
            </div>
            
            {/* Required Badges */}
            <div className="flex flex-wrap gap-2 shrink-0">
              <span className="text-[9px] uppercase font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-md">
                Mock Assessment
              </span>
              <span className="text-[9px] uppercase font-black bg-blue-500/15 text-blue-300 border border-blue-500/20 px-3 py-1 rounded-md">
                Estimated Model
              </span>
              <span className="text-[9px] uppercase font-black bg-amber-500/15 text-amber-400 border border-amber-500/20 px-3 py-1 rounded-md animate-pulse">
                Requires Inspection
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Column 1 - Current Assets and Solar Potential (Span 8) */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Card 1: Current Renewable Assets */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-3xs space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-650 shrink-0" />
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                      Current Renewable Assets Status
                    </h3>
                  </div>
                  <div className="text-[10px] font-mono font-bold text-slate-400">
                    Detection CV confidence: <span className="text-emerald-650 font-black">{selectedBuilding.renewableAssets?.detectionConfidence ?? 90}%</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                  {[
                    { label: "Solar Panels", val: selectedBuilding.renewableAssets?.solarPanels },
                    { label: "Battery Storage", val: selectedBuilding.renewableAssets?.batteryStorage },
                    { label: "Water Heating", val: selectedBuilding.renewableAssets?.solarWaterHeating },
                    { label: "Heat Pump", val: selectedBuilding.renewableAssets?.heatPump },
                    { label: "EV Chargers", val: selectedBuilding.renewableAssets?.evChargers }
                  ].map((asset, i) => (
                    <div key={i} className="bg-slate-50 border border-slate-150 p-4 rounded-xl flex flex-col justify-between hover:bg-slate-100/60 transition-all shadow-3xs h-28">
                      <span className="text-[9px] text-slate-450 font-extrabold uppercase tracking-wide leading-tight">
                        {asset.label}
                      </span>
                      <div className="mt-2.5">
                        <span className={`inline-block text-[10px] uppercase font-black px-2 py-0.5 rounded ${
                          asset.val === "Detected" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                          asset.val === "Not Detected" ? "bg-rose-50 text-rose-700 border border-rose-100" :
                          "bg-amber-50 text-amber-705 border border-amber-100"
                        }`}>
                          {asset.val || "Unknown"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 2: Solar Potential */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-3xs space-y-4">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Sun className="w-4.5 h-4.5 text-amber-500 animate-spin-slow shrink-0" />
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                      Solar Potential &amp; Surface Exposure
                    </h3>
                  </div>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded">
                    Baku Daylight Telemetry
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  {/* Left Column highlights */}
                  <div className="md:col-span-7 grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl text-center">
                      <span className="text-[9px] uppercase font-black text-slate-405 block tracking-widest leading-none">
                        Solar Potential
                      </span>
                      <span className="text-2xl font-black font-mono text-slate-800 mt-2 block">
                        {selectedBuilding.renewablePotential?.solarPotentialScore ?? 75}/100
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl text-center">
                      <span className="text-[9px] uppercase font-black text-slate-405 block tracking-widest leading-none">
                        Exposure Index
                      </span>
                      <span className="text-2xl font-black font-mono text-slate-800 mt-2 block">
                        {selectedBuilding.renewablePotential?.roofSolarExposureScore ?? 70}/100
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl text-center">
                      <span className="text-[9px] uppercase font-black text-slate-405 block tracking-widest leading-none">
                        Flat Roof Area
                      </span>
                      <span className="text-2xl font-black font-mono text-slate-800 mt-2 block">
                        {(selectedBuilding.renewablePotential?.estimatedUsableRoofAreaSqm ?? 2500).toLocaleString()} m²
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl text-center">
                      <span className="text-[9px] uppercase font-black text-slate-405 block tracking-widest leading-none">
                        Obstruction Risk
                      </span>
                      <span className={`text-sm font-black uppercase mt-2.5 block ${
                        selectedBuilding.renewablePotential?.shadingRisk === "High" ? "text-rose-500 animate-pulse" :
                        selectedBuilding.renewablePotential?.shadingRisk === "Medium" ? "text-amber-500" :
                        "text-emerald-500"
                      }`}>
                        {selectedBuilding.renewablePotential?.shadingRisk ?? "Medium"} Risk
                      </span>
                    </div>
                  </div>

                  {/* Right Column visual HUD benchmark */}
                  <div className="md:col-span-5 bg-slate-900 p-5 rounded-2xl border border-slate-800 text-white space-y-4">
                    <div>
                      <span className="text-[8px] text-emerald-400 font-extrabold uppercase tracking-widest block leading-none">
                        Upgrade Priority Rank
                      </span>
                      <span className="text-xs text-slate-400 block mt-1">Staged Net-Zero ROI</span>
                    </div>
                    
                    <div className="flex items-baseline space-x-1.5">
                      <span className="text-4xl font-extrabold font-mono text-white">
                        {selectedBuilding.renewablePotential?.renewableUpgradePriority ?? 65}
                      </span>
                      <span className="text-sm text-slate-400 font-bold">/ 100</span>
                    </div>

                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${selectedBuilding.renewablePotential?.renewableUpgradePriority ?? 65}%` }}
                      />
                    </div>

                    <p className="text-[9.5px] text-slate-400 font-semibold leading-relaxed">
                      A high priority score triggers automated grant qualifications and peak-shaving utility options within Caspian municipal rules.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2 - Best Next Investment Card (Span 4) */}
            <div className="lg:col-span-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-3xs space-y-4 h-full flex flex-col justify-between">
                <div>
                  <div className="border-b border-slate-100 pb-3">
                    <span className="text-[9px] text-emerald-600 font-black uppercase tracking-widest leading-none block">
                      Best Next Tech Upgrade
                    </span>
                    <h3 className="text-base font-black text-slate-800 mt-2 leading-tight">
                      {selectedBuilding.recommendedRenewableTools?.[0]?.toolName || "Rooftop Solar PV"}
                    </h3>
                  </div>

                  {/* Details parameters */}
                  <div className="space-y-4 pt-4">
                    <div className="bg-slate-50 border border-slate-150 rounded-xl p-3.5 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-semibold">Suitability Fit:</span>
                        <span className="font-black text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded uppercase text-[10px]">
                          {selectedBuilding.recommendedRenewableTools?.[0]?.fit || "High"} FIT
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs pt-1.5 border-t border-slate-200/50">
                        <span className="text-slate-500 font-semibold">Cost Range:</span>
                        <span className="font-mono font-black text-slate-800">
                          ${(selectedBuilding.recommendedRenewableTools?.[0]?.estimatedCostMin ?? 15000).toLocaleString()} - ${(selectedBuilding.recommendedRenewableTools?.[0]?.estimatedCostMax ?? 30000).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs pt-1.5 border-t border-slate-200/50">
                        <span className="text-slate-500 font-semibold">Annual Savings:</span>
                        <span className="font-mono font-black text-emerald-600">
                          +${(selectedBuilding.recommendedRenewableTools?.[0]?.estimatedAnnualSavings ?? 2200).toLocaleString()}/yr
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs pt-1.5 border-t border-slate-200/50">
                        <span className="text-slate-500 font-semibold">Payback Timeline:</span>
                        <span className="font-mono font-bold text-slate-800 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[10px]">
                          ~{(selectedBuilding.recommendedRenewableTools?.[0]?.estimatedPaybackYears ?? 5)} Years
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                      <strong>AI Rationale:</strong> {selectedBuilding.recommendedRenewableTools?.[0]?.reason || "Optimal solar coverage makes this building highly suited for high efficiency grid installations."}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-900 text-white p-3.5 rounded-xl border border-slate-800 mt-4 text-center">
                  <span className="text-[9px] text-emerald-400 font-extrabold uppercase tracking-widest block">Staged Capital Plan Ready</span>
                </div>
              </div>
            </div>
          </div>

          {/* Table: Full Renewable Tools Ranking */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-3xs space-y-4">
            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                  Technology Upgrade Suitability Ranking Matrix
                </h3>
                <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                  Ordered dynamically by local suitability, asset metrics, and capital savings index
                </p>
              </div>
              <span className="text-[9px] uppercase font-black text-slate-400 font-mono">
                Grid Interface V3.5
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    <th className="py-3 px-4 font-black">Renewable Technology</th>
                    <th className="py-3 px-4 font-black">Suitability Fit</th>
                    <th className="py-3 px-4 font-black">Est. Capital Required</th>
                    <th className="py-3 px-4 font-black">Annual Utility Savings</th>
                    <th className="py-3 px-4 font-black">Payback Period</th>
                    <th className="py-3 px-4 font-black">Upgrade Impact</th>
                    <th className="py-3 px-4 font-black">Difficulty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-semibold">
                  {(selectedBuilding.recommendedRenewableTools || []).map((tool, index) => (
                    <tr key={index} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-black text-slate-800 flex items-center space-x-2">
                        <span className="w-5 h-5 rounded bg-slate-100 font-mono font-black text-slate-500 flex items-center justify-center text-[10px] select-none shrink-0">
                          {index + 1}
                        </span>
                        <span>{tool.toolName}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded uppercase font-black text-[9px] ${
                          tool.fit === "High" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                          tool.fit === "Medium" ? "bg-amber-50 text-amber-700 border border-amber-100" :
                          "bg-slate-50 text-slate-500 border border-slate-150"
                        }`}>
                          {tool.fit}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-700 font-black">
                        ${tool.estimatedCostMin.toLocaleString()} - ${tool.estimatedCostMax.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-emerald-600 font-black">
                        +${tool.estimatedAnnualSavings.toLocaleString()}/yr
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-600">
                        {tool.estimatedPaybackYears} Yr
                      </td>
                      <td className="py-3.5 px-4 text-[10px] font-bold">
                        <span className={`inline-block py-0.5 px-2 rounded ${
                          tool.impact === "High" ? "bg-emerald-50 text-emerald-700" :
                          tool.impact === "Medium" ? "bg-amber-50 text-amber-700" :
                          "bg-slate-50 text-slate-500"
                        }`}>
                          {tool.impact}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[10px] font-bold">
                        <span className={`inline-block py-0.5 px-2 rounded ${
                          tool.difficulty === "Low" ? "bg-emerald-50 text-emerald-700" :
                          tool.difficulty === "Medium" ? "bg-amber-50 text-amber-500" :
                          "bg-rose-50 text-rose-700"
                        }`}>
                          {tool.difficulty}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BuildingAnalysisDashboard;
