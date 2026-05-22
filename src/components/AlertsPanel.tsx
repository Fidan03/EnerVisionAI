import React from 'react';
import { EnergyAlert } from '../types';
import { AlertTriangle, AlertCircle, Info, Fan, ShieldAlert } from 'lucide-react';

interface AlertsPanelProps {
  alerts: EnergyAlert[];
}

export default function AlertsPanel({ alerts }: AlertsPanelProps) {
  if (alerts.length === 0) return null;

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'waste':
        return <AlertTriangle className="w-5 h-5 text-rose-600" />;
      case 'tariff':
        return <AlertTriangle className="w-5 h-5 text-amber-600" />;
      case 'night':
        return <Info className="w-5 h-5 text-sky-600" />;
      case 'maintenance':
        return <Fan className="w-5 h-5 text-amber-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-emerald-600" />;
    }
  };

  const getAlertStyle = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-rose-50/70 border-rose-200 text-rose-950 shadow-xs';
      case 'warning':
        return 'bg-amber-50/70 border-amber-200 text-amber-950 shadow-xs';
      default:
        return 'bg-sky-50/70 border-sky-200 text-sky-950 shadow-xs';
    }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm text-slate-800">
      <div className="flex items-center space-x-3 mb-4 pb-3 border-b border-slate-100">
        <ShieldAlert className="w-5 h-5 text-rose-500 animate-pulse" />
        <div>
          <h3 className="text-sm font-bold uppercase tracking-tight text-slate-900">Active System Diagnostic Flags</h3>
          <p className="text-xs text-slate-500">Mechanical, thermal, and tariff rate exposures requiring review</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {alerts.map((alert) => (
          <div 
            key={alert.id} 
            className={`border rounded-xl p-4 flex items-start space-x-3 transition-colors ${getAlertStyle(alert.severity)}`}
          >
            <div className="p-1.5 bg-white border border-slate-200 rounded-lg flex-shrink-0">
              {getAlertIcon(alert.type)}
            </div>

            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold tracking-wide text-slate-900">{alert.title}</span>
                {alert.value && (
                  <span className="text-[10px] font-mono font-bold bg-white border border-slate-200/80 px-2 py-0.5 rounded text-slate-800">
                    {alert.value}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-650 leading-relaxed">{alert.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

