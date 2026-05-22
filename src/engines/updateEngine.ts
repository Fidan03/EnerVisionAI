import { RuntimeSchemaResponse } from "../types/runtime";

export interface SchemaPatch {
  op: 'show' | 'hide' | 'setRequired' | 'setValue' | 'setOptions' | 'setLabel' | 'setRiskLevel';
  targetId: string;
  value?: any;
}

export function applyUpdates(
  schema: RuntimeSchemaResponse,
  patches: SchemaPatch[]
): RuntimeSchemaResponse {
  // Deep clone to ensure immutability
  const cloned = JSON.parse(JSON.stringify(schema));

  for (const patch of patches) {
    const { op, targetId, value } = patch;

    // Search and apply patch
    let found = false;

    // Traversal loop
    for (const region of cloned.pageSchema.regions) {
      if (region.id === targetId) {
        if (op === 'show') region.visible = true;
        if (op === 'hide') region.visible = false;
        found = true;
        break;
      }

      for (const group of region.groups) {
        if (group.id === targetId) {
          if (op === 'show') group.visible = true;
          if (op === 'hide') group.visible = false;
          found = true;
          break;
        }

        for (const obj of group.objects) {
          if (obj.id === targetId) {
            found = true;
            switch (op) {
              case 'show':
                obj.visible = true;
                break;
              case 'hide':
                obj.visible = false;
                break;
              case 'setRequired':
                obj.required = !!value;
                break;
              case 'setValue':
                obj.defaultValue = value;
                break;
              case 'setOptions':
                obj.options = value;
                break;
              case 'setLabel':
                obj.label = value;
                break;
              case 'setRiskLevel':
                // Custom properties can be added dynamically to individual components
                (obj as any).riskLevel = value;
                break;
            }
            break;
          }
        }
        if (found) break;
      }
      if (found) break;
    }
  }

  return cloned;
}
