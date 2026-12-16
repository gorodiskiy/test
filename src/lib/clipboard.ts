/** Best-effort clipboard write (silently ignored where the Clipboard API is unavailable, e.g. file://). */
export function copyText(text: string) {
  try {
    void navigator.clipboard.writeText(text).catch(() => {});
  } catch {
    /* ignore */
  }
}
