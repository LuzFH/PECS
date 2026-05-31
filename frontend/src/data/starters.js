export const SENTENCE_STARTERS = [
  { id: "quiero", text: "Quiero", label: "QUIERO", emoji: "🙋" },
  { id: "estoy", text: "Estoy", label: "ESTOY", emoji: "😊" },
];

export const OUTPUT_MODES = [
  { id: "frase", label: "Frase" },
  { id: "palabras", label: "Palabras" },
];

export const DEFAULT_STARTER_ID = "quiero";
export const DEFAULT_MODE = "frase";

export function getStarterById(id) {
  return (
    SENTENCE_STARTERS.find((s) => s.id === id) || SENTENCE_STARTERS[0]
  );
}
