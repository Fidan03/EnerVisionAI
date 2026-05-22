import { RuntimeAppState } from "../types/runtime";

/**
 * Resolves a dot-separated string path (e.g. "calculation.monthlySavings") against the RuntimeAppState
 */
export function resolveValuePath(state: RuntimeAppState, path?: string): any {
  if (!path) return undefined;
  
  const parts = path.split('.');
  let current: any = state;
  
  for (const part of parts) {
    if (current === null || current === undefined) {
      return undefined;
    }
    current = current[part];
  }
  
  return current;
}

/**
 * Sets a value at a dot-separated string path inside state
 */
export function setValueAtPath(state: any, path: string, value: any): any {
  const parts = path.split('.');
  const cloned = { ...state };
  let current = cloned;
  
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    current[part] = current[part] ? { ...current[part] } : {};
    current = current[part];
  }
  
  current[parts[parts.length - 1]] = value;
  return cloned;
}
