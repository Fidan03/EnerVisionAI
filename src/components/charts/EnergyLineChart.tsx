import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';

interface EnergyLineChartProps {
  data: any[];
  xKey?: string;
  lines?: string[];
  unit?: string;
}

export function EnergyLineChart({
  data,
  xKey = 'day',
  lines = ['actual', 'optimized'],
  unit = ' kWh'
}: EnergyLineChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="w-full h-64 bg-slate-50 border border-dashed border-slate-200 rounded-xl flex items-center justify-center text-xs text-slate-400">
        No energy dataset loaded
      </div>
    );
  }

  // Determine standard keys
  // Let's support both "actual"/"optimized" and custom currency legends
  const actualKey = lines[0] || 'actual';
  const optimizedKey = lines[1] || 'optimized';

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.10}/>
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorOptimized" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis 
            dataKey={xKey} 
            stroke="#94a3b8" 
            fontSize={11} 
            tickLine={false}
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={11} 
            tickLine={false}
            unit={unit === ' kWh' ? '' : unit}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              borderColor: '#e2e8f0',
              borderRadius: '12px',
              fontSize: '11px',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)'
            }}
            labelStyle={{ fontWeight: 'bold', color: '#0f172a' }}
          />
          <Legend 
            verticalAlign="top" 
            height={36} 
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}
          />
          <Area
            name="Manual Operations"
            type="monotone"
            dataKey={actualKey}
            stroke="#ef4444"
            strokeWidth={1.5}
            fillOpacity={1}
            fill="url(#colorActual)"
          />
          <Area
            name="AI Optimized"
            type="monotone"
            dataKey={optimizedKey}
            stroke="#10b981"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorOptimized)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default EnergyLineChart;
