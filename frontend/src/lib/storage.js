const PREFIX_KEY = "pecs.prefix.v1";

const isBrowser =
  typeof window !== "undefined" && typeof window.localStorage !== "undefined";

export function loadPrefix() {
  if (!isBrowser) return null;
  try {
    const v = window.localStorage.getItem(PREFIX_KEY);
    if (v === "quiero" || v === "estoy") return v;
    return null;
  } catch {
    return null;
  }
}

export function savePrefix(id) {
  if (!isBrowser) return;
  try {
    if (id === "quiero" || id === "estoy") {
      window.localStorage.setItem(PREFIX_KEY, id);
    } else {
      window.localStorage.removeItem(PREFIX_KEY);
    }
  } catch {
    /* noop */
  }
}
