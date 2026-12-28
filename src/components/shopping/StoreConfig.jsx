// Shared look-and-feel helpers for stores and categories. The actual store
// and category lists live in the local data layer (src/api/localClient.js)
// so Casey can customize them; this file only holds picker options and
// color math for turning a chosen hex color into card styles.

// Muted, tasteful swatches to match the calm neutral design. The custom
// color picker still lets Casey choose literally any color.
export const COLOR_SWATCHES = [
  "#5f7161", "#6e7f5c", "#7a8471", "#4f6355", "#78716c", "#8a7d6b",
  "#a15c4d", "#b4533c", "#c07a3e", "#b08a5a", "#c2a15c", "#7d8a94",
  "#5b6b73", "#6b7f7a", "#9a5b4f", "#44403c", "#292524", "#a8a29e",
];

export const STORE_ICONS = [
  "🛒", "🛍️", "🏪", "🏬", "🥬", "🍎", "🥖", "🧀", "🍩", "☕",
  "🍕", "🌺", "🐾", "💄", "👕", "👟", "📚", "🎮", "🧸", "💊",
  "🔨", "🌱", "🎁", "⭐", "🧺", "🍯", "🧀", "🥐", "🍓", "🥑",
];

export const CATEGORY_ICONS = [
  "📦", "🥑", "🧀", "🥩", "🍞", "🧊", "🥫", "🥤", "🍿", "🧹",
  "🧴", "🍎", "🥕", "🍕", "🍰", "☕", "🐾", "💄", "👕", "💊",
  "📚", "🎮", "🧸", "🌱", "🎁", "⭐", "🧺", "🍯", "🥐", "✨",
];

function hexToRgb(hex) {
  const clean = (hex || "#78716c").replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return { r: 120, g: 113, b: 108 };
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

