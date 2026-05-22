import React from 'react';
import { DollarSign, Percent, TrendingDown, Leaf, ShieldAlert, Award } from 'lucide-react';

interface MetricCardProps {
  currentBill: number;
  wastePercentage: number;
  estimatedMonthlySavings: number;
  estimatedAnnualSavings: number;
  co2ReductionKg: number;
  wasteRiskScore: number;
  savingsRate: number;
}

export default function MetricCard({
  currentBill,
  wastePercentage,
  estimatedMonthlySavings,
  estimatedAnnualSavings,
  co2ReductionKg,
  wasteRiskScore,
  savingsRate,
}: MetricCardProps) {
  // Color code the waste risk score (0-100)
  const getRiskColor = (score: number) => {
    if (score >= 70) return 'text-rose-800 border-rose-200 bg-rose-50/70 shadow-sm';
    if (score >= 40) return 'text-amber-800 border-amber-200 bg-amber-50/70 shadow-sm';
    return 'text-emerald-800 border-emerald-200 bg-emerald-50/70 shadow-sm';
  };

  const getRiskLabel = (score: number) => {
    if (score >= 70) return 'High Critical Waste';
    if (score >= 40) return 'Moderate Operating Stress';
    return 'Optimal Baseline Efficiency';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {/* Risk Score Gauge Panel */}
      <div className={`border p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden h-full ${getRiskColor(wasteRiskScore)}`}>
        {/* Decorative background grid pattern */}
        <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#0f172a_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="flex items-start justify-between z-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider opacity-85 block mb-1">Energy Waste Risk Score</span>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-4xl font-light tracking-tight font-mono">{wasteRiskScore}</span>
              <span className="text-sm opacity-70">/ 100</span>
            </div>
          </div>
          <div className="p-2 bg-white/60 border border-current/10 rounded-lg">
            <ShieldAlert className="w-5 h-5 stroke-[2]" />
          </div>
        </div>

        <div className="mt-4 z-10">
          <div className="w-full bg-black/5 rounded-full h-2.5 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-700 ${
                wasteRiskScore >= 70 ? 'bg-rose-500' : wasteRiskScore >= 40 ? 'bg-amber-500' : 'bg-emerald-500'
              }`} 
              style={{ width: `${wasteRiskScore}%` }}
            ></div>
          </div>
          <div className="flex items-center justify-between mt-2.5">
            <span className="text-xs font-medium">{getRiskLabel(wasteRiskScore)}</span>
            <span className="text-xs font-bold font-mono">{wasteRiskScore}% Waste Risk</span>
          </div>
        </div>
      </div>

      {/* Bill vs Savings Grid Card */}
      <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm flex flex-col justify-between h-full text-slate-950">
        <div className="flex items-start justify-between mb-4">
          <div>
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block mb-1">Estimated Savings Potential</span>
            <div className="flex items-baseline space-x-1">
              <span className="text-4xl font-light text-emerald-650 tracking-tight font-mono">{savingsRate}%</span>
              <span className="text-xs text-slate-500 font-medium">overall rate</span>
            </div>
          </div>
          <div className="p-2.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-4">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-medium">Monthly Reduction</p>
            <p className="text-xl font-bold text-slate-900 font-mono mt-0.5">
              ${estimatedMonthlySavings.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-medium">Annualized Cut</p>
            <p className="text-xl font-bold text-emerald-600 font-mono mt-0.5">
              ${estimatedAnnualSavings.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Environmental CO2 Savings Card */}
      <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm flex flex-col justify-between h-full text-slate-950">
        <div className="flex items-start justify-between mb-4">
          <div>
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block mb-1">Carbon CO2 Footprint Abatement</span>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-3xl font-light text-teal-650 tracking-tight font-mono">
                {(co2ReductionKg / 1000).toFixed(1)}
              </span>
              <span className="text-xs text-slate-500 font-medium">Metric Tons CO₂ / yr</span>
            </div>
          </div>
          <div className="p-2.5 bg-teal-50 text-teal-700 border border-teal-100 rounded-xl">
            <Leaf className="w-5 h-5" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-4">
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-medium">Saved Energy</p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5 font-mono">
              {Math.round(estimatedMonthlySavings / 0.12 * 12).toLocaleString()} kWh / yr
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-medium">Trees Equivalent</p>
            <p className="text-sm font-semibold text-teal-600 mt-0.5 font-mono">
              {Math.round(co2ReductionKg / 22)} mature pine trees
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
