// Utility for creating diffs that preserves null values and converts undefined to empty string
export function buildDelta<T extends object>(
  prev: Partial<T>,
  next: Partial<T>
): Partial<T> {
  const out: Partial<T> = {};

  for (const key of Object.keys(next) as Array<keyof T>) {
    let nextValue = next[key];
    const prevValue = prev[key];

    // Convert undefined to empty string for proper backend handling
    console.log("undefined", key);
    if (nextValue === undefined) {
      nextValue = "" as T[keyof T];
    }

    // Include field if values are different (including null/undefined transitions)
    if (nextValue !== prevValue) {
      out[key] = nextValue;
    }
  }

  return out;
}
