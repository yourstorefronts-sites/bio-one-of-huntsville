// Read a dotted path ("contactInfo.email", "services.0.title") off a props object.
// Mirror of setByPath in applyOverrides.ts, read side.
export function getByPath(obj: any, path: string): unknown {
  return path.split('.').reduce<any>((cur, k) => (cur == null ? cur : cur[k]), obj);
}
