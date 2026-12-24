/** The public address of the site, or null while it has none. */
export function publicSiteUrl(value = process.env.NEXT_PUBLIC_SITE_URL): string | null {
  return value?.startsWith("https://") ? value.replace(/\/+$/, "") : null;
}

/** The address for canonical links, previews and the sitemap. It always has a value. */
export function siteUrl(): string {
  const { VERCEL_PROJECT_PRODUCTION_URL } = process.env;
  if (publicSiteUrl()) return publicSiteUrl() as string;
  if (VERCEL_PROJECT_PRODUCTION_URL) return `https://${VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
