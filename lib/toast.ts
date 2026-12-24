export const TOAST_EVENT = "site:toast";

/** Shows a short message. `ToastHost` in the layout displays it and announces it. */
export function showToast(message: string) {
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: message }));
}

/** Copies text and says so. Returns whether it worked. */
export async function copyText(text: string, message: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    showToast(message);
    return true;
  } catch {
    showToast("Copying is blocked here. Select the text instead.");
    return false;
  }
}
