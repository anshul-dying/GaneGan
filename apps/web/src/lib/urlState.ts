const POSITIVE_INT = /^[1-9]\d*$/;

export function parsePositiveInt(value: string | null, fallback = 1): number {
  if (!value || !POSITIVE_INT.test(value)) return fallback;
  return Number(value);
}

export function parseEnumParam<T extends string>(
  value: string | null,
  allowed: readonly T[],
  fallback: T
): T {
  if (!value) return fallback;
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

export function buildUrlWithUpdatedParams(
  pathname: string,
  searchParams: URLSearchParams | { toString(): string },
  updates: Record<string, string | null | undefined>
): string {
  const next = new URLSearchParams(searchParams.toString());

  Object.entries(updates).forEach(([key, value]) => {
    if (!value) {
      next.delete(key);
      return;
    }
    next.set(key, value);
  });

  const qs = next.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}
