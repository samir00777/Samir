/** The public address of the site, or null while it has none. */
export function publicSiteUrl(value = process.env.NEXT_PUBLIC_SITE_URL): string | null {
  return value?.startsWith("https://") ? value.replace(/\/+$/, "") : null;
}
