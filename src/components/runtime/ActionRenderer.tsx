import React from "react";
import { Action } from "../../types/runtime";
import { Button } from "../ui/Button";
import { Calculator, Satellite, Sparkles, FileSpreadsheet } from "lucide-react";

interface ActionRendererProps {
  actions: Action[];
  onTriggerAction: (actionId: string) => void;
  isLoading: Record<string, boolean>;
}

export function ActionRenderer({
  actions,
  onTriggerAction,
  isLoading
}: ActionRendererProps) {
  const getIconForType = (type: string) => {
    switch (type) {
      case 'calculate':
        return <Calculator className="w-3.5 h-3.5 text-current" />;
      case 'refresh_environment':
        return <Satellite className="w-3.5 h-3.5 text-current" />;
      case 'ai_recommendations':
        return <Sparkles className="w-3.5 h-3.5 text-current" />;
      case 'export_report':
        return <FileSpreadsheet className="w-3.5 h-3.5 text-current" />;
      default:
        return null;
    }
  };

  const getVariant = (type: string) => {
    if (type === 'calculate') return 'primary';
    if (type === 'ai_recommendations') return 'primary'; // both colored primary for high accentuation
    return 'secondary';
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {actions.map((act) => {
        if (act.visible === false) return null;

        return (
          <Button
            key={act.id}
            id={act.id}
            variant={getVariant(act.type)}
            isLoading={!!isLoading[act.id]}
            disabled={act.disabled}
            onClick={() => onTriggerAction(act.id)}
            className="w-full sm:w-auto text-[10px] uppercase font-black tracking-widest leading-none py-3.5 px-5"
          >
            <span className="flex items-center space-x-2">
              {getIconForType(act.type)}
              <span>{act.label}</span>
            </span>
          </Button>
        );
      })}
    </div>
  );
}

export default ActionRenderer;
