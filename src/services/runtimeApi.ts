import { RuntimeSchemaResponse, RuntimeAppState } from "../types/runtime";
import { mockRuntimeSchema } from "../data/mockRuntimeSchema";
import { applyUpdates } from "../engines/updateEngine";

export async function getRuntimeSchema(): Promise<RuntimeSchemaResponse> {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Return a deep copy of the mock schema to avoid mutation side-effects
      resolve(JSON.parse(JSON.stringify(mockRuntimeSchema)));
    }, 400);
  });
}

export interface FieldChangePayload {
  fieldId: string;
  newValue: any;
  currentSchema: RuntimeSchemaResponse;
  formData: Record<string, any>;
}

export interface FieldChangeResult {
  updatedSchema: RuntimeSchemaResponse;
  formDataUpdates: Record<string, any>;
}

export async function triggerFieldChange(payload: FieldChangePayload): Promise<FieldChangeResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const { fieldId, newValue, currentSchema, formData } = payload;
      
      // Deep copy to prevent side effects
      const updatedSchema = JSON.parse(JSON.stringify(currentSchema));
      const formDataUpdates = { [fieldId]: newValue };

      // Business Rules Trigger Matrix (The Dynamic Backend's UI Update Rules Engine)
      const patches: any[] = [];

      // Transition Rule 1: hotel occupancy vs standard occupancy
      if (fieldId === "buildingType") {
        if (newValue === "Hotel") {
          patches.push(
            { op: "setLabel", targetId: "occupancyPercent", value: "Average Room Booking Occupancy Rate, %" },
            { op: "setValue", targetId: "occupancyPercent", value: 85 }
          );
          formDataUpdates["occupancyPercent"] = 85;
        } else if (newValue === "Factory") {
          patches.push(
            { op: "setLabel", targetId: "occupancyPercent", value: "Factory Operational Line Capacity Rate, %" },
            { op: "setValue", targetId: "occupancyPercent", value: 60 }
          );
          formDataUpdates["occupancyPercent"] = 60;
        } else {
          patches.push(
            { op: "setLabel", targetId: "occupancyPercent", value: "Average occupancy percentage" },
            { op: "setValue", targetId: "occupancyPercent", value: 72 }
          );
          formDataUpdates["occupancyPercent"] = 72;
        }
      }

      // Transition Rule 2: Older HVAC triggers maintenance requirement alerts
      if (fieldId === "hvacAgeYears") {
        const age = parseFloat(newValue) || 0;
        if (age > 10) {
          patches.push({ op: "setRiskLevel", targetId: "wasteRiskCard", value: "increased" });
        }
      }

      // Apply dynamic patches back onto our schema structure using updateEngine
      const finalSchema = applyUpdates(updatedSchema, patches);

      resolve({
        updatedSchema: finalSchema,
        formDataUpdates
      });
    }, 150);
  });
}
