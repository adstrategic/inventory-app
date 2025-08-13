// util simple de diff superficial
export function buildDelta<T extends object>(
  prev: Partial<T>,
  next: Partial<T>
): Partial<T> {
  const out: Partial<T> = {};
  for (const key of Object.keys(next) as Array<keyof T>) {
    const nv = next[key];
    if (nv !== undefined && nv !== prev[key]) {
      out[key] = nv;
    }
  }
  return out;
}
