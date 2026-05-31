// Category metadata + palette. Pictograms themselves come from the API.

export const CATEGORIES = [
  { id: "comida", label: "Comida", emoji: "🍎" },
  { id: "bebida", label: "Bebida", emoji: "🥤" },
  { id: "emociones", label: "Emociones", emoji: "😊" },
  { id: "acciones", label: "Acciones", emoji: "🤸" },
  { id: "verbos", label: "Verbos", emoji: "🏃" },
  { id: "objetos", label: "Objetos", emoji: "🧸" },
  { id: "preguntas", label: "Preguntas", emoji: "❓" },
  { id: "numeros", label: "Números", emoji: "🔢" },
  { id: "colores", label: "Colores", emoji: "🎨" },
  { id: "formas", label: "Formas", emoji: "🔷" },
  { id: "casa", label: "Casa", emoji: "🏠" },
  { id: "tecnologia", label: "Tecnología", emoji: "💻" },
  { id: "juegos", label: "Juegos", emoji: "🎲" },
  { id: "lugares", label: "Lugares", emoji: "📍" },
];

export const CATEGORY_PALETTE = {
  comida: { bg: "#FFE4E6", border: "#FDA4AF", text: "#9F1239" },
  bebida: { bg: "#E0F2FE", border: "#7DD3FC", text: "#0369A1" },
  emociones: { bg: "#FEF9C3", border: "#FDE047", text: "#854D0E" },
  acciones: { bg: "#DCFCE7", border: "#86EFAC", text: "#166534" },
  verbos: { bg: "#BAE6FD", border: "#38BDF8", text: "#075985" },
  objetos: { bg: "#F3E8FF", border: "#D8B4FE", text: "#6B21A8" },
  preguntas: { bg: "#CFFAFE", border: "#67E8F9", text: "#155E75" },
  numeros: { bg: "#E0E7FF", border: "#A5B4FC", text: "#3730A3" },
  colores: { bg: "#FCE7F3", border: "#F9A8D4", text: "#9D174D" },
  formas: { bg: "#FFEDD5", border: "#FDBA74", text: "#9A3412" },
  casa: { bg: "#F5F5F4", border: "#D6D3D1", text: "#44403C" },
  tecnologia: { bg: "#F1F5F9", border: "#94A3B8", text: "#334155" },
  juegos: { bg: "#CCFBF1", border: "#5EEAD4", text: "#115E59" },
  lugares: { bg: "#ECFCCB", border: "#BEF264", text: "#3F6212" },
};

export const DEFAULT_PALETTE = {
  bg: "#F5F5F4",
  border: "#D6D3D1",
  text: "#44403C",
};

export function paletteFor(categoryId) {
  return CATEGORY_PALETTE[categoryId] || DEFAULT_PALETTE;
}
