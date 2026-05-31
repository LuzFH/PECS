// Web Speech API helper (es-ES)
let cachedVoice = null;
let voicesLoaded = false;

const PRIORITY = ["es-ES", "es-MX", "es-US", "es-AR", "es-CO"];

const pickVoice = () => {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;
  for (const lang of PRIORITY) {
    const v = voices.find((x) => x.lang === lang);
    if (v) return v;
  }
  const anyEs = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith("es"));
  return anyEs || null;
};

const computeVoice = () => {
  cachedVoice = pickVoice();
  voicesLoaded = true;
};

if (typeof window !== "undefined" && isSpeechSupported()) {
  computeVoice();
  if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
    window.speechSynthesis.onvoiceschanged = computeVoice;
  }
}

export function isSpeechSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text) {
  if (!isSpeechSupported() || !text) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "es-ES";
    u.rate = 0.92;
    u.pitch = 1.05;
    u.volume = 1;
    if (!voicesLoaded) computeVoice();
    if (cachedVoice) u.voice = cachedVoice;
    window.speechSynthesis.speak(u);
  } catch (err) {
    // best-effort
    console.warn("TTS error", err);
  }
}
