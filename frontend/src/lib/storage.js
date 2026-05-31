const STARTER_KEY = "pecs.starter.v1";
const MODE_KEY = "pecs.mode.v1";

const isBrowser = typeof window !== "undefined" && typeof window.localStorage !== "undefined";

export function loadStarter(defaultId) {
  if (!isBrowser) return defaultId;
  try {
    const v = window.localStorage.getItem(STARTER_KEY);
    if (v === "quiero" || v === "estoy") return v;
    return defaultId;
  } catch {
    return defaultId;
  }
}

export function saveStarter(id) {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(STARTER_KEY, id);
  } catch {
    /* noop */
  }
}

export function loadMode(defaultMode) {
  if (!isBrowser) return defaultMode;
  try {
    const v = window.localStorage.getItem(MODE_KEY);
    if (v === "frase" || v === "palabras") return v;
    return defaultMode;
  } catch {
    return defaultMode;
  }
}

export function saveMode(mode) {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(MODE_KEY, mode);
  } catch {
    /* noop */
  }
}
