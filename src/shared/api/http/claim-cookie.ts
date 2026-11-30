const COOKIE_PREFIX = 'ss_';
const SECONDS_PER_YEAR = 365 * 24 * 60 * 60;

export function claimCookieName(slug: string): string {
  return `${COOKIE_PREFIX}${slug}`;
}

/** Una cookie mal codificada (`%E0`) cuenta como ausente en vez de romper la petición. */
function safeDecode(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

/** Lee la cookie de reclamo del grupo desde el header `Cookie`; null si no viene. */
export function readClaimToken(request: Request, slug: string): string | null {
  const header = request.headers.get('cookie');
  if (!header) return null;
  const name = claimCookieName(slug);
  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator === -1) continue;
    if (part.slice(0, separator).trim() === name) {
      return safeDecode(part.slice(separator + 1).trim()) || null;
    }
  }
  return null;
}

/** `Set-Cookie` del reclamo: httpOnly para que el script de la página nunca lo lea. */
export function buildClaimCookie(slug: string, token: string): string {
  const parts = [
    `${claimCookieName(slug)}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${SECONDS_PER_YEAR}`,
    'HttpOnly',
    'SameSite=Lax',
  ];
  if (process.env.NODE_ENV === 'production') parts.push('Secure');
  return parts.join('; ');
}
