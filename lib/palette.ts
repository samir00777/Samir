export const PALETTE_EVENT = "site:palette";

export const openPalette = () => window.dispatchEvent(new Event(PALETTE_EVENT));

/** True when keys belong to what the reader is typing, not to a shortcut. */
export function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  );
}

const RECENT_KEY = "recent";
const RECENT_MAX = 4;

export function readRecent(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

/** Puts an item at the top of the recent list. */
export function addRecent(id: string) {
  const next = [id, ...readRecent().filter((other) => other !== id)].slice(0, RECENT_MAX);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // Recent items are a convenience. Without storage the palette works the same.
  }
}
