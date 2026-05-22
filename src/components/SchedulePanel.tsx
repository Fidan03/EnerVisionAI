import React from 'react';
import { SchedulePeriod } from '../types';
import { Clock, CheckCircle2, Zap, ArrowUpRight, Flame } from 'lucide-react';

interface SchedulePanelProps {
  schedule: SchedulePeriod[];
}

export default function SchedulePanel({ schedule }: SchedulePanelProps) {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm text-slate-800">
      <div className="flex items-center space-x-3 mb-5 pb-3 border-b border-slate-100">
        <Clock className="w-5 h-5 text-sky-600 animate-pulse" />
        <div>
          <h3 className="text-sm font-bold uppercase tracking-tight text-slate-900">Tariff-Aware HVAC Daily Dispatch</h3>
          <p className="text-xs text-slate-500">Dynamic system scheduling optimized against regional price curves</p>
        </div>
      </div>

      <div className="relative border-l border-slate-150 ml-4 pl-6 space-y-6">
        {schedule.map((period, index) => (
          <div key={index} className="relative group">
            {/* Timeline bullet indicator */}
            <span className="absolute -left-[31px] top-1.5 w-4.5 h-4.5 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-400 group-hover:border-sky-450 group-hover:bg-slate-50 transition-colors">
              <span className="w-1.5 h-1.5 bg-slate-300 group-hover:bg-sky-500 rounded-full"></span>
            </span>

            <div className="bg-slate-50/50 border border-slate-150/60 rounded-xl p-4 hover:border-slate-300 hover:bg-white transition-all shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-2">
                <div className="flex items-center space-x-2.5">
                  <span className="text-xs font-bold font-mono text-sky-700 bg-sky-50 border border-sky-100 px-2 mt-0.5 rounded">
                    {period.timeWindow}
                  </span>
                  <h4 className="text-sm font-bold text-slate-950 tracking-wide">{period.action}</h4>
                </div>
                
                <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full self-start">
                  {period.powerTarget}
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-3">{period.description}</p>
              
              <div className="flex items-center space-x-2.5 text-[10px] uppercase font-bold text-slate-500">
                <span className="px-2 py-0.5 bg-white text-slate-600 border border-slate-200 rounded">
                  System Phase: {period.status}
                </span>
                <span className="text-emerald-700 flex items-center">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> Active Protocol
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

