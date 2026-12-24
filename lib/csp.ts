/** What a page may load. Scripts need the nonce of this one answer, so injected ones never run. */
export function contentSecurityPolicy({
  nonce,
  development = false,
  secure = false,
  sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN,
}: {
  nonce: string;
  development?: boolean;
  secure?: boolean;
  sentryDsn?: string;
}): string {
  const sentry = sentryDsn ? ` ${new URL(sentryDsn).origin}` : "";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ""}`,
    development ? "style-src 'self' 'unsafe-inline'" : `style-src 'self' 'nonce-${nonce}'`,
    // Positions and sizes that React writes as style attributes. They cannot run code.
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    `connect-src 'self'${sentry}${development ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(secure ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}
