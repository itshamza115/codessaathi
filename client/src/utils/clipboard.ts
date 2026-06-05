/**
 * Clipboard helpers with graceful fallbacks.
 *
 * The async Clipboard API (`navigator.clipboard`) only works in a *secure
 * context* (HTTPS or http://localhost). When the app is opened over a LAN IP or
 * inside a sandboxed iframe, it's unavailable — so `copyText` falls back to the
 * legacy `document.execCommand('copy')` technique, which works almost anywhere.
 *
 * Reading the clipboard programmatically has no reliable fallback (browsers
 * restrict it for security), so `readClipboardText` returns null when blocked
 * and the caller should ask the user to press Ctrl/Cmd + V instead.
 */

export async function copyText(text: string): Promise<boolean> {
  if (window.isSecureContext && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission denied / not focused — fall through to the legacy path.
    }
  }
  return legacyCopy(text);
}

function legacyCopy(text: string): boolean {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.width = '1px';
    textarea.style.height = '1px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export async function readClipboardText(): Promise<string | null> {
  if (window.isSecureContext && navigator.clipboard?.readText) {
    try {
      return await navigator.clipboard.readText();
    } catch {
      return null;
    }
  }
  return null;
}
