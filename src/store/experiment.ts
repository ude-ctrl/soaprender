// Every persistence boundary of this evaluation build uses its own namespace.
export function experimentKey(key: string) {
  return `de-v1.4:${key}`;
}
