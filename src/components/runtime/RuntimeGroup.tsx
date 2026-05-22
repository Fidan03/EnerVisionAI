import React from "react";
import { Group, RuntimeAppState } from "../../types/runtime";
import { RuntimeObjectRenderer } from "./RuntimeObjectRenderer";
import { Grid } from "lucide-react";

interface RuntimeGroupProps {
  group: Group;
  state: RuntimeAppState;
  onFieldChange: (id: string, value: any) => void;
  isLoading?: boolean;
  key?: any;
}

export function RuntimeGroup({
  group,
  state,
  onFieldChange,
  isLoading = false
}: RuntimeGroupProps) {
  if (group.visible === false) return null;

  // Let's determine how many columns this group should render as based on object type
  // Basic Inputs default to nice grids, while charts and large lists span full widths
  const getGridCols = (group: Group) => {
    const types = group.objects.map(o => o.type);
    
    if (types.includes('lineChart') || types.includes('barChart') || types.includes('recommendationList') || types.includes('reportPreview')) {
      return "grid-cols-1";
    }
    if (types.includes('metricCard') || types.includes('riskScore')) {
      // Metric KPI rows are beautifully responsive 2-column on mobile, 4-column on screen setups
      return "grid-cols-2 md:grid-cols-4";
    }
    // Form inputs: 2 columns
    return "grid-cols-1 sm:grid-cols-2";
  };

  return (
    <div className="space-y-4">
      {/* Group Header Label */}
      <div className="flex items-center space-x-1 border-b border-slate-100 pb-2">
        <span className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
          {group.title}
        </span>
      </div>

      {/* Grid of inputs */}
      <div className={`grid gap-4 ${getGridCols(group)}`}>
        {group.objects.map((obj) => (
          <RuntimeObjectRenderer
            key={obj.id}
            obj={obj}
            state={state}
            onFieldChange={onFieldChange}
            isLoading={isLoading}
          />
        ))}
      </div>
    </div>
  );
}

export default RuntimeGroup;
