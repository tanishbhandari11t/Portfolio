/**
 * Load /pins.json (updated by CI / sync-github-pins) before the atrium app boots.
 * Sets globalThis.__ATRIUM_BOOTSTRAP_PROJECTS__ so the main bundle can pick it up.
 */
const BOOT = "__ATRIUM_BOOTSTRAP_PROJECTS__";

export async function loadPins() {
  try {
    const res = await fetch(`/pins.json?ts=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.listing?.length || !data?.details) return null;
    globalThis[BOOT] = data;
    return data;
  } catch {
    return null;
  }
}

// Auto-run when included as a classic side-effect bootstrap.
if (import.meta.url === globalThis.document?.currentScript?.src) {
  /* no-op for module */
}
