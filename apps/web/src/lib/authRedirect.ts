export function sanitizeCallbackUrl(raw: string | null | undefined): string {
  if (!raw) return '/';
  const callbackUrl = raw.trim();

  if (!callbackUrl.startsWith('/') || callbackUrl.startsWith('//')) {
    return '/';
  }

  if (
    callbackUrl === '/login' ||
    callbackUrl.startsWith('/login?') ||
    callbackUrl === '/register' ||
    callbackUrl.startsWith('/register?')
  ) {
    return '/';
  }

  return callbackUrl;
}

export function getAuthHref(path: '/login' | '/register', callbackUrl: string): string {
  const safe = sanitizeCallbackUrl(callbackUrl);
  if (safe === '/') return path;
  return `${path}?callbackUrl=${encodeURIComponent(safe)}`;
}

export function getCurrentRelativeUrl(
  pathname: string,
  searchParams: URLSearchParams | { toString(): string }
): string {
  const query = searchParams.toString();
  return query ? `${pathname}?${query}` : pathname;
}
