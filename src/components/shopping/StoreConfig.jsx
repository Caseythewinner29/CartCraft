// Shared look-and-feel helpers for stores and categories. The actual store
// and category lists live in the local data layer (src/api/localClient.js)
// so Casey can customize them; this file only holds picker options and
// color math for turning a chosen hex color into card styles.

// Bright swatches, matching the original store/category colors.
export const COLOR_SWATCHES = [
  "#2563eb", "#ef4444", "#ea580c", "#f97316", "#eab308", "#22c55e",
  "#16a34a", "#14b8a6", "#38bdf8", "#0284c7", "#6366f1", "#a855f7",
  "#ec4899", "#f472b6", "#dc2626", "#1d4ed8", "#64748B", "#111827",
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
  const clean = (hex || "#64748B").replace("#", "");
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

