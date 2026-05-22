import React from "react";
import { Region, RuntimeAppState } from "../../types/runtime";
import { RuntimeGroup } from "./RuntimeGroup";

interface RuntimeRegionProps {
  region: Region;
  state: RuntimeAppState;
  onFieldChange: (id: string, value: any) => void;
  isLoading?: boolean;
  key?: any;
}

export function RuntimeRegion({
  region,
  state,
  onFieldChange,
  isLoading = false
}: RuntimeRegionProps) {
  if (region.visible === false) return null;

  return (
    <div className="space-y-6">
      {region.groups.map((group) => (
        <RuntimeGroup
          key={group.id}
          group={group}
          state={state}
          onFieldChange={onFieldChange}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}

export default RuntimeRegion;
