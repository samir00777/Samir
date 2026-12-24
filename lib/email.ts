/** An address in two halves, so the full text is never in the HTML for simple scrapers. */
export type EmailParts = readonly [user: string, domain: string];

export function splitEmail(email: string): EmailParts {
  const at = email.indexOf("@");
  return [email.slice(0, at), email.slice(at + 1)];
}

export const joinEmail = ([user, domain]: EmailParts) => `${user}@${domain}`;
