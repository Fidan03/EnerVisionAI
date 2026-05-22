import React from "react";
import { ObjectSchema, RuntimeAppState } from "../../types/runtime";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { Progress } from "../ui/Progress";
import { resolveValuePath } from "../../engines/schemaEngine";
import { formatDynamicValue, formatCurrency } from "../../utils/formatters";
import { EnergyLineChart } from "../charts/EnergyLineChart";
import { CoolingLoadChart } from "../charts/CoolingLoadChart";
import { BuildingMap } from "../map/BuildingMap";
import { EfficiencyLegend } from "../map/EfficiencyLegend";
import { mockBuildings } from "../../data/mockBuildings";
import { 
  Sparkles, 
  Flame, 
  Thermometer, 
  Clock, 
  AlertTriangle, 
  Download, 
  Printer, 
  FileText, 
  Zap, 
  DollarSign, 
  Globe 
} from "lucide-react";

interface RuntimeObjectRendererProps {
  obj: ObjectSchema;
  state: RuntimeAppState;
  onFieldChange: (id: string, value: any) => void;
  isLoading?: boolean;
  key?: any;
}

export function RuntimeObjectRenderer({
  obj,
  state,
  onFieldChange,
  isLoading = false
}: RuntimeObjectRendererProps) {
  if (obj.visible === false) return null;

  switch (obj.type) {
    case 'text':
      return (
        <Input
          id={obj.id}
          label={obj.label}
          required={obj.required}
          value={state.formData[obj.id] ?? obj.defaultValue ?? ""}
          onChange={(e) => onFieldChange(obj.id, e.target.value)}
        />
      );

    case 'number':
      return (
        <Input
          id={obj.id}
          type="number"
          label={obj.label}
          required={obj.required}
          value={state.formData[obj.id] ?? obj.defaultValue ?? ""}
          onChange={(e) => {
            const val = e.target.value === "" ? "" : parseFloat(e.target.value);
            onFieldChange(obj.id, val);
          }}
        />
      );

    case 'select':
      return (
        <Select
          id={obj.id}
          label={obj.label}
          required={obj.required}
          options={obj.options || []}
          value={state.formData[obj.id] ?? obj.defaultValue ?? ""}
          onChange={(e) => onFieldChange(obj.id, e.target.value)}
        />
      );

    case 'metricCard': {
      const val = resolveValuePath(state, obj.valuePath);
      const textVal = formatDynamicValue(val, obj.format);
      
      // Select icons for special metric cards
      const getIcon = (id: string) => {
        if (id.includes('monthly')) return <DollarSign className="w-5 h-5 text-emerald-600" />;
        if (id.includes('annual')) return <Zap className="w-5 h-5 text-amber-500" />;
        return <Globe className="w-5 h-5 text-teal-600" />;
      };

      return (
        <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-center space-x-3 shadow-xs">
          <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-slate-700 flex-shrink-0">
            {getIcon(obj.id)}
          </div>
          <div className="overflow-hidden">
            <span className="text-[10px] text-slate-450 block font-bold uppercase tracking-wider truncate">
              {obj.label}
            </span>
            <span className="text-lg font-black font-mono text-slate-900 mt-0.5 inline-block">
              {textVal}
            </span>
          </div>
        </div>
      );
    }

    case 'riskScore': {
      const val = resolveValuePath(state, obj.valuePath);
      
      if (typeof val === 'string') {
        // High/Medium/Low category risk
        const getRiskBadgeColor = (risk: string) => {
          switch (risk) {
            case 'Extreme': return 'bg-rose-50 border-rose-150 text-rose-800';
            case 'High': return 'bg-amber-50 border-amber-150 text-amber-700';
            case 'Medium': return 'bg-yellow-50 border-yellow-250 text-yellow-800';
            default: return 'bg-emerald-50 border-emerald-150 text-emerald-700';
          }
        };

        return (
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-center justify-between shadow-xs">
            <div>
              <span className="text-[10px] text-slate-450 block font-bold uppercase tracking-wider">
                {obj.label}
              </span>
              <span className="text-xs font-bold text-slate-505 italic mt-1 inline-block">
                Atmospheric thermal exposure
              </span>
            </div>
            <span className={`text-[10px] uppercase font-black px-3 py-1.5 border rounded-full ${getRiskBadgeColor(val)}`}>
              {val} Risk
            </span>
          </div>
        );
      }

      // Numerical risk score (0 to 100)
      const numScore = typeof val === 'number' ? val : 35;
      let riskLabel = "Optimal Cycle";
      let riskProgressColor = "bg-emerald-600";
      let textStyle = "text-emerald-700";
      
      if (numScore > 75) {
        riskLabel = "Extreme Waste Exposure";
        riskProgressColor = "bg-rose-500";
        textStyle = "text-rose-600";
      } else if (numScore > 50) {
        riskLabel = "Elevated Loss Exposure";
        riskProgressColor = "bg-amber-550";
        textStyle = "text-amber-700";
      } else if (numScore > 25) {
        riskLabel = "Moderate Maintenance Exposure";
        riskProgressColor = "bg-yellow-500";
        textStyle = "text-yellow-600";
      }

      return (
        <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl shadow-xs space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider">{obj.label}</span>
            <span className={`font-mono font-bold ${textStyle}`}>{numScore}/100</span>
          </div>
          <Progress value={numScore} color={riskProgressColor} />
          <p className="text-[10px] text-slate-400 italic font-medium">
            Status: <span className="font-bold">{riskLabel}</span>. Climatology logs detect drift.
          </p>
        </div>
      );
    }

    case 'textDisplay': {
      const val = resolveValuePath(state, obj.valuePath) || "—";
      return (
        <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-center justify-between shadow-xs">
          <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider">
            {obj.label}
          </span>
          <span className="text-xs font-mono font-bold text-slate-800 bg-white border border-slate-200 px-2.5 py-1 rounded-md shadow-2xs">
            {val}
          </span>
        </div>
      );
    }

    case 'lineChart': {
      const data = resolveValuePath(state, obj.dataPath) || [];
      return (
        <Card className="p-5">
          <div className="mb-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {obj.label || "Daily HVAC Cost Distribution Curve"}
            </h4>
            <p className="text-[11px] text-slate-400 font-medium">
              Comparing Manual legacy runs vs Dynamic scheduled offsets
            </p>
          </div>
          <EnergyLineChart data={data} xKey={obj.xKey} lines={obj.lines} />
        </Card>
      );
    }

    case 'barChart': {
      const data = resolveValuePath(state, obj.dataPath) || [];
      return (
        <Card className="p-5">
          <div className="mb-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {obj.label || "Rooftop Cooling Load Forecast (24 hr)"}
            </h4>
            <p className="text-[11px] text-slate-400 font-medium">
              Predicted dynamic chiller load curves plotted against micro-heat exposures
            </p>
          </div>
          <CoolingLoadChart data={data} xKey={obj.xKey} barKey={obj.barKey} />
        </Card>
      );
    }

    case 'recommendationList': {
      const recs = state.recommendations || [];
      
      const getPriorityColor = (p: string) => {
        if (p === 'High') return 'bg-rose-50 border-rose-150 text-rose-700';
        if (p === 'Medium') return 'bg-amber-50 border-amber-100 text-amber-800';
        return 'bg-emerald-50 border-emerald-150 text-emerald-800';
      };

      const getDifficultyColor = (d: string) => {
        if (d === 'Hard') return 'bg-slate-100 border-slate-200 text-rose-900';
        if (d === 'Medium') return 'bg-slate-50 border-slate-150 text-amber-900';
        return 'bg-slate-50 border-slate-150 text-emerald-950';
      };

      if (recs.length === 0) {
        return (
          <div className="text-center py-10 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
            <Sparkles className="w-8 h-8 text-slate-300 mx-auto mb-3 animate-pulse" />
            <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-widest">
              Recommendations Pool Empty
            </h4>
            <p className="text-xs text-slate-450 max-w-xs mx-auto mt-1 leading-relaxed">
              Submit your building parameter metrics and trigger optimization cycles on the action bar to activate AI recommendations.
            </p>
          </div>
        );
      }

      return (
        <div className="space-y-4">
          {recs.map((rec, idx) => (
            <div
              key={idx}
              className="bg-slate-50/50 hover:bg-white border border-slate-150 hover:border-slate-350 rounded-2xl p-5 shadow-xs transition-all duration-300"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-2.5">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 flex-wrap gap-1.5">
                    <span className={`text-[9px] uppercase font-black px-2.5 py-0.5 border rounded-full ${getPriorityColor(rec.priority)}`}>
                      {rec.priority} Priority
                    </span>
                    <span className={`text-[9px] uppercase font-black px-2.5 py-0.5 border rounded-full ${getDifficultyColor(rec.difficulty)}`}>
                      {rec.difficulty} Difficulty
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 tracking-wide mt-1">
                    {rec.title}
                  </h4>
                </div>

                <div className="text-right sm:bg-emerald-50/50 border border-emerald-100 px-3 py-1.5 rounded-xl self-start">
                  <span className="text-[9px] text-slate-450 uppercase block font-bold tracking-wider leading-none">
                    Est. Monthly Save
                  </span>
                  <span className="text-sm font-black text-emerald-700 font-mono leading-none mt-1 inline-block">
                    +{formatCurrency(rec.estimatedMonthlySaving)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                {rec.description}
              </p>

              <div className="bg-white border border-slate-200/60 p-3 rounded-xl flex items-start space-x-2">
                <div className="p-1.5 bg-slate-50 border border-slate-150 rounded-lg text-slate-500 shrink-0 mt-0.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  <strong className="text-slate-700 uppercase font-bold tracking-wide text-[9px] block mb-0.5">
                    Diagnostic Heuristic Indicator
                  </strong>
                  {rec.reason}
                </p>
              </div>
            </div>
          ))}
        </div>
      );
    }

    case 'reportPreview': {
      const rep = state.report;
      if (!rep) {
        return (
          <div className="text-center py-10 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
            <FileText className="w-8 h-8 text-slate-300 mx-auto mb-3 animate-pulse" />
            <h4 className="text-[11px] font-bold text-slate-705 uppercase tracking-widest">
              Report Advisory Pending
            </h4>
            <p className="text-xs text-slate-450 max-w-xs mx-auto mt-1 leading-relaxed">
              Complete full savings audit calculations to compile a printable executive Advisory report.
            </p>
          </div>
        );
      }

      const handlePrint = () => {
        window.print();
      };

      return (
        <Card className="shadow-md border border-slate-200 p-6 max-w-3xl mx-auto space-y-6 select-none bg-white">
          {/* Action Row */}
          <div className="flex justify-end space-x-2 border-b border-slate-100 pb-3 block-print">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold rounded-xl text-[10px] uppercase tracking-wider flex items-center space-x-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print PDF Report</span>
            </button>
          </div>

          {/* Letterhead */}
          <div className="flex justify-between items-start border-b border-slate-100 pb-4">
            <div>
              <h1 className="text-lg font-black text-slate-900 tracking-tight flex items-center">
                <FileText className="w-5 h-5 text-emerald-600 mr-1.5" />
                EnerVision AI Executive Report
              </h1>
              <p className="text-[10px] text-slate-500 font-medium">
                B2B Commercial Decision Support System
              </p>
            </div>
            <div className="text-right text-[9px] text-slate-450 font-mono leading-relaxed">
              <p className="font-bold">ID: EVR-{Math.floor(100000 + Math.random() * 900000)}</p>
              <p>DATE: {new Date().toLocaleDateString()}</p>
            </div>
          </div>

          {/* Table Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-150">
            <div>
              <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">
                Building Name
              </span>
              <span className="text-xs font-bold text-slate-900">{rep.buildingName}</span>
            </div>
            <div>
              <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">
                Facility Type
              </span>
              <span className="text-xs font-bold text-slate-900 capitalize">{rep.buildingType}</span>
            </div>
            <div>
              <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">
                Total Area
              </span>
              <span className="text-xs font-bold text-slate-900 font-mono">
                {rep.areaSqm.toLocaleString()} m²
              </span>
            </div>
            <div>
              <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">
                Emissions Mitigated
              </span>
              <span className="text-xs font-bold text-emerald-700 font-mono">
                {rep.co2ReductionTons.toFixed(1)} MT/Yr
              </span>
            </div>
          </div>

          {/* Financials Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-150/80">
              <span className="text-[9px] text-slate-450 block font-bold uppercase tracking-wider">
                Baseline Monthly Cost
              </span>
              <span className="text-base font-bold text-slate-500 font-mono">
                {formatCurrency(rep.currentMonthlyBill)}
              </span>
            </div>
            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-150">
              <span className="text-[9px] text-emerald-700 block font-bold uppercase tracking-wider">
                Est. Monthly Savings
              </span>
              <span className="text-base font-black text-emerald-800 font-mono">
                +{formatCurrency(rep.estimatedMonthlySavings)}
              </span>
            </div>
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-900 text-white">
              <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">
                Est. Annual Savings
              </span>
              <span className="text-base font-black text-emerald-400 font-mono">
                +{formatCurrency(rep.estimatedAnnualSavings)}
              </span>
            </div>
          </div>

          {/* Executive Summary */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-bold text-slate-800 uppercase tracking-widest border-s-2 border-emerald-500 ps-2">
              Executive Assessment Overview
            </h4>
            <p className="text-xs text-slate-650 leading-relaxed bg-slate-50/40 border border-slate-100 p-3 rounded-xl italic">
              "{rep.executiveSummary}"
            </p>
          </div>

          {/* Action List Summary */}
          <div className="space-y-2.5">
            <h4 className="text-[10px] font-bold text-slate-800 uppercase tracking-widest border-s-2 border-emerald-500 ps-2">
              Selected Chiller Priority Targets
            </h4>
            <div className="space-y-1.5">
              {rep.topRecommendations.map((recName, idx) => (
                <div key={idx} className="flex items-center space-x-2 text-xs text-slate-700 bg-slate-50/50 p-2 border border-slate-100 rounded-lg">
                  <span className="w-5 h-5 rounded-md bg-white border border-slate-200/80 text-slate-850 flex items-center justify-center font-bold text-[9px] shrink-0 font-mono">
                    {idx + 1}
                  </span>
                  <span className="truncate font-medium">{recName}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Legal Stamp */}
          <div className="text-center pt-4 border-t border-slate-100 text-[9px] text-slate-400 leading-normal">
            EnerVision AI Energy cost model reports contain technical estimates. Actual chiller savings vary based on humidity, HVAC cooling coefficient of performance (COP), and local smart grid updates.
          </div>
        </Card>
      );
    }

    case 'buildingMap': {
      return (
        <BuildingMap
          buildings={mockBuildings}
          selectedBuildingId={state.formData.selectedBuildingId || "baku-business-center"}
          onBuildingSelect={(building) => onFieldChange("selectedBuilding", building)}
        />
      );
    }

    case 'legend': {
      return <EfficiencyLegend />;
    }

    default:
      return null;
  }
}
