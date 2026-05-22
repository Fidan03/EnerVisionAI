import React from 'react';
import { Building, EnvironmentalData, Recommendation, SchedulePeriod, SavingsReport } from '../types';
import { FileText, Printer, Download, X, Copy, CheckCircle2 } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  building: Building;
  environmental: EnvironmentalData;
  metrics: {
    wasteRiskScore: number;
    savingsRate: number;
    monthlySavings: number;
    annualSavings: number;
    co2ReductionKg: number;
    estimatedAnnualKwhSaved: number;
  };
  recommendations: Recommendation[];
  schedule: SchedulePeriod[];
}

export default function ReportModal({
  isOpen,
  onClose,
  building,
  environmental,
  metrics,
  recommendations,
  schedule,
}: ReportModalProps) {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    const text = `
=== ENERVISION AI ENERGY COST SAVINGS EXECUTIVE REPORT ===
Compiled on: ${new Date().toLocaleDateString()}

1. BUILDING PROFILE:
- Name: ${building.name}
- Type: ${building.type.toUpperCase()}
- Location Geocode: Lat ${building.latitude}, Lng ${building.longitude}
- Mechanical Footprint: ${building.areaSqm.toLocaleString()} sqm
- Average HVAC Age: ${building.hvacAgeYears} years
- Occupancy Target: ${building.occupancyPercent}%

2. MICROCLIMATE SATTELITE SIGNAL SUMMARY:
- Climatic Temp: ${environmental.temperature}°C
- Climatic Humidity: ${environmental.humidity}%
- Solar radiation exposure: ${environmental.solarRadiation} W/m²
- Rooftop thermal risk index: ${environmental.roofSolarExposureScore}/100
- Region Heat Danger: ${environmental.coolingDemandRisk}

3. FINANCIALS & ABATEMENT ESTIMATIONS:
- Base Monthly Electricity Costs: $${building.monthlyElectricityBill.toLocaleString()}
- Calibrated Efficiency savings Rate: ${metrics.savingsRate}%
- Projected Monthly Savings: $${metrics.monthlySavings.toLocaleString()}
- Projected Annual Savings: $${metrics.annualSavings.toLocaleString()}
- Annual Saved Energy output: ${metrics.estimatedAnnualKwhSaved.toLocaleString()} kWh
- Annual CO2 Reduction: ${(metrics.co2ReductionKg / 1000).toFixed(1)} Metric Tons

4. TOP HVAC / ENERGY RECOMMENDATIONS ACTION MATRIX:
${recommendations.map((r, i) => `${i + 1}. [${r.priority} Priority] ${r.title}\n   Est Month Save: $${r.estimatedMonthlySaving.toLocaleString()} | Difficulty: ${r.difficulty}\n   Details: ${r.description}`).join('\n\n')}

========================
EnerVision AI - Intelligent commercial HVAC support optimization.
    `;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] text-slate-800">
        {/* Header */}
        <div className="bg-slate-50 px-6 py-4 flex items-center justify-between border-b border-slate-150">
          <div className="flex items-center space-x-2.5">
            <FileText className="w-5 h-5 text-slate-800" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Optimization Report Builder</h3>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-500 hover:text-slate-900 hover:bg-slate-100 p-1 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700 printable-area text-xs sm:text-sm">
          {/* Logo Heading (only showing nicely inside report format for print) */}
          <div className="flex justify-between items-start border-b border-slate-100 pb-4">
            <div>
              <h1 className="text-lg font-bold text-slate-950 tracking-tight">EnerVision AI</h1>
              <p className="text-[11px] text-slate-500 font-medium">Decision-Support Energy Advisory Platform</p>
            </div>
            <div className="text-right text-[10px] text-slate-500 font-mono leading-relaxed">
              <p className="font-bold">REPORT ID: EVR-{Math.floor(Math.random() * 100000)}</p>
              <p className="font-medium">DATE: {new Date().toLocaleDateString()}</p>
            </div>
          </div>

          {/* Section 1: Building Parameters */}
          <div>
            <h4 className="font-bold text-slate-900 uppercase tracking-widest border-l-2 border-emerald-500 pl-2 mb-3 text-[10px]">
              1. Commercial Property Assessment
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-150">
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Building Name</span>
                <span className="text-xs font-bold text-slate-950">{building.name}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Property Type</span>
                <span className="text-xs font-bold capitalize text-slate-950">{building.type}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Coordinates</span>
                <span className="text-xs font-mono font-bold text-slate-950">{building.latitude.toFixed(4)}, {building.longitude.toFixed(4)}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Total Area</span>
                <span className="text-xs font-bold text-slate-950">{building.areaSqm.toLocaleString()} m²</span>
              </div>
            </div>
          </div>

          {/* Section 2: Financial Savings & Carbon Mitigation */}
          <div>
            <h4 className="font-bold text-slate-900 uppercase tracking-widest border-l-2 border-emerald-500 pl-2 mb-3 text-[10px]">
              2. Savings Advisory & Environmental Output
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-150">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Efficiency Rate</span>
                <span className="text-2xl font-light text-emerald-650 font-mono inline-block mt-1">
                  {metrics.savingsRate}%
                </span>
                <p className="text-[10px] text-slate-500 mt-1 leading-normal">Potential savings calculated against age & tariff risks.</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-150">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Projected Annual Savings</span>
                <span className="text-2xl font-light text-slate-900 font-mono inline-block mt-1">
                  ${metrics.annualSavings.toLocaleString()}
                </span>
                <p className="text-[10px] text-slate-500 mt-1 leading-normal">Equivalent to reducing operations costs by ${metrics.monthlySavings.toLocaleString()} monthly.</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-150">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Estimated Carbon Mitigation</span>
                <span className="text-2xl font-light text-teal-650 font-mono inline-block mt-1">
                  {(metrics.co2ReductionKg / 1000).toFixed(1)} MT
                </span>
                <p className="text-[10px] text-slate-500 mt-1 leading-normal">Metric Tons of CO₂ cut. Equivalent to growing {Math.round(metrics.co2ReductionKg / 22)} mature saplings.</p>
              </div>
            </div>
          </div>

          {/* Section 3: Recommended Actions Listing */}
          <div>
            <h4 className="font-bold text-slate-900 uppercase tracking-widest border-l-2 border-emerald-500 pl-2 mb-3 text-[10px]">
              3. Scheduled HVAC Priority Interventions
            </h4>
            
            <div className="space-y-3">
              {recommendations.slice(0, 4).map((rec, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex justify-between items-start gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-900 flex items-center">
                      <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center text-[10px] mr-2 font-bold">
                        {idx + 1}
                      </span>
                      {rec.title}
                    </p>
                    <p className="text-xs text-slate-650 ml-7">{rec.description}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-[9px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-250 px-2 py-0.5 rounded">
                      +${rec.estimatedMonthlySaving}/mo
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Disclaimer stamp */}
          <div className="border-t border-slate-150 pt-4 text-center">
            <p className="text-[10px] text-slate-500 leading-normal">
              Disclaimer: This advisor compile displays theoretical modeling estimates. Actual system performance varies with outdoor humidity peaks, exact occupancy flows, and cooling coefficients of performance (COP).
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-150 flex items-center justify-end space-x-3">
          <button 
            onClick={handleCopy}
            className="px-4 py-2 hover:bg-slate-100 text-slate-700 font-bold rounded-lg text-xs transition-colors flex items-center space-x-1.5"
          >
            {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Details!' : 'Copy Raw Text'}</span>
          </button>
          
          <button 
            onClick={handlePrint}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-lg text-xs transition-all flex items-center space-x-1.5"
          >
            <Printer className="w-4 h-4 text-sky-450" />
            <span>Print Report (PDF)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
