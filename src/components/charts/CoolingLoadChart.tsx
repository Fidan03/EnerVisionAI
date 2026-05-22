import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';

interface CoolingLoadChartProps {
  data: any[];
  xKey?: string;
  barKey?: string;
}

export function CoolingLoadChart({
  data,
  xKey = 'time',
  barKey = 'load'
}: CoolingLoadChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="w-full h-56 bg-slate-50 border border-dashed border-slate-200 rounded-xl flex items-center justify-center text-xs text-slate-400">
        No forecast loads available
      </div>
    );
  }

  return (
    <div className="w-full h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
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
            unit="kW"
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
            formatter={(value) => [`${value} kW`, 'HVAC Thermal Load']}
          />
          <Bar 
            dataKey={barKey} 
            radius={[6, 6, 0, 0]}
            maxBarSize={45}
          >
            {data.map((entry, index) => {
              // Color based on active peak load limits
              const load = entry[barKey] || 0;
              let fill = "#10b981"; // Low / optimal (emerald)
              if (load > 85) fill = "#ef4444"; // extreme
              else if (load > 70) fill = "#f59e0b"; // warning (amber)

              return <Cell key={`cell-${index}`} fill={fill} />;
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default CoolingLoadChart;
