import React from 'react';
import { EnvironmentalData } from '../types';
import { Sun, CloudRain, Wind, Thermometer, ShieldCheck, Flame, Cpu, Gauge } from 'lucide-react';

interface SatelliteCardProps {
  data: EnvironmentalData;
}

export default function SatelliteCard({ data }: SatelliteCardProps) {
  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case 'Extreme':
        return 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm';
      case 'High':
        return 'bg-amber-50 text-amber-800 border border-amber-200';
      case 'Medium':
        return 'bg-yellow-50 text-yellow-850 border border-yellow-200';
      default:
        return 'bg-emerald-50 text-emerald-800 border border-emerald-200';
    }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm text-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-3">
          <Cpu className="w-5 h-5 text-teal-600 animate-pulse" />
          <div>
            <h3 className="text-sm font-bold uppercase tracking-tight text-slate-900">Satellite & Environmental Layer</h3>
            <p className="text-xs text-slate-500">Microclimate readings & atmospheric indices</p>
          </div>
        </div>
        
        <span className={`text-[10px] uppercase tracking-wider font-extrabold px-3 py-1.5 rounded-full flex items-center self-start ${getRiskBadge(data.coolingDemandRisk)}`}>
          <Flame className="w-3.5 h-3.5 mr-1" />
          <span>{data.coolingDemandRisk} Thermal Risk</span>
        </span>
      </div>

      {/* Climatology grid values */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
        <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex items-center space-x-3">
          <div className="p-2 bg-rose-50 text-rose-700 rounded-lg border border-rose-100">
            <Thermometer className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-semibold">Temperature</p>
            <p className="text-sm font-bold font-mono text-slate-900 mt-0.5">{data.temperature}°C</p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex items-center space-x-3">
          <div className="p-2 bg-blue-50 text-blue-700 rounded-lg border border-blue-100">
            <CloudRain className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-semibold">Relative Humidity</p>
            <p className="text-sm font-bold font-mono text-slate-900 mt-0.5">{data.humidity}%</p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex items-center space-x-3">
          <div className="p-2 bg-amber-50 text-amber-700 rounded-lg border border-amber-100">
            <Sun className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-semibold">Solar Radiation</p>
            <p className="text-sm font-bold font-mono text-slate-900 mt-0.5">{data.solarRadiation} W/m²</p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex items-center space-x-3">
          <div className="p-2 bg-teal-50 text-teal-700 rounded-lg border border-teal-100">
            <Wind className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase font-semibold">Avg Wind Speed</p>
            <p className="text-sm font-bold font-mono text-slate-900 mt-0.5">{data.windSpeed} m/s</p>
          </div>
        </div>
      </div>

      {/* Sub-signals and heat window indicator */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-slate-100 pt-5">
        {/* Progress 1: Urban Heat exposure index */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">Urban Heat Exposure Index</span>
            <span className="font-bold text-slate-800 font-mono">{data.urbanHeatScore}/100</span>
          </div>
          <div className="relative w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-teal-400 to-amber-500 rounded-full transition-all duration-500"
              style={{ width: `${data.urbanHeatScore}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-slate-400 italic">Captures asphalt radiant thermal micro-pocket trap risk.</p>
        </div>

        {/* Progress 2: Rooftop Solar Exposure Index */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">Roof Exposure Density</span>
            <span className="font-bold text-slate-800 font-mono">{data.roofSolarExposureScore}/100</span>
          </div>
          <div className="relative w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-teal-400 to-yellow-400 rounded-full transition-all duration-500"
              style={{ width: `${data.roofSolarExposureScore}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-slate-400 italic">Measures radiant absorption on unshielded facility roofs.</p>
        </div>

        {/* Dynamic weather indicators */}
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
            <span className="flex items-center font-medium">
              <Sun className="w-3.5 h-3.5 text-amber-550 mr-1" /> Peak Heat Window:
            </span>
            <span className="font-bold text-amber-600 font-mono">{data.peakHeatWindow}</span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-slate-200/60">
            <span className="flex items-center font-medium">
              <Gauge className="w-3.5 h-3.5 text-teal-600 mr-1" /> Est. HVAC Weather Load:
            </span>
            <span className="font-bold text-teal-600 font-mono">{data.weatherAdjustedHvacLoadEstimate} kW</span>
          </div>
        </div>
      </div>
    </div>
  );
}

