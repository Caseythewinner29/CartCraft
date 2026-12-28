// Shared look-and-feel helpers for stores and categories. The actual store
// and category lists live in the local data layer (src/api/localClient.js)
// so Casey can customize them; this file only holds picker options and
// color math for turning a chosen hex color into card styles.

export const COLOR_SWATCHES = [
  "#f472b6", "#ec4899", "#e879f9", "#a855f7", "#8b5cf6", "#6366f1",
  "#3b82f6", "#0ea5e9", "#38bdf8", "#06b6d4", "#14b8a6", "#22c55e",
  "#84cc16", "#eab308", "#f97316", "#ef4444", "#b91c1c", "#78716c",
];

export const STORE_ICONS = [
  "🛒", "🛍️", "🏪", "🏬", "🥬", "🍎", "🥖", "🧀", "🍩", "☕",
  "🍕", "🌺", "🐾", "💄", "👕", "👟", "📚", "🎮", "🧸", "💊",
  "🔨", "🌱", "🎁", "⭐", "🩷", "💜", "💙", "🔵", "🔴", "🟢",
];

export const CATEGORY_ICONS = [
  "📦", "🥑", "🧀", "🥩", "🍞", "🧊", "🥫", "🥤", "🍿", "🧹",
  "🧴", "🍎", "🥕", "🍕", "🍰", "☕", "🐾", "💄", "👕", "💊",
  "📚", "🎮", "🧸", "🌱", "🎁", "⭐", "🩷", "💜", "💙", "✨",
];

function hexToRgb(hex) {
  const clean = (hex || "#8b5cf6").replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return { r: 139, g: 92, b: 246 };
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

// Translucent version of a color, for soft card backgrounds.
export function tint(hex, alpha = 0.12) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Darker version of a color, for readable text on a tinted background.
export function shade(hex, amount = 0.3) {
  const { r, g, b } = hexToRgb(hex);
  const mix = (c) => Math.round(c * (1 - amount));
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

// Gradient fill in the entry's color.
export function gradient(hex) {
  return `linear-gradient(135deg, ${hex}, ${shade(hex, 0.22)})`;
}
