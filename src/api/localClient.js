// Local data layer for CartCraft. No Base44, no server: shopping items,
// stores, and categories are stored in the browser's localStorage on this
// device. The interface mirrors what the pages already call, so swapping
// this for a hosted database later only means changing this one file.

const STORAGE_KEY = "cartcraft_shopping_items";
const STORES_KEY = "cartcraft_stores";
const CATEGORIES_KEY = "cartcraft_categories";
export const CATALOG_EVENT = "cartcraft:catalog-changed";

// Default stores. Keys match what existing items already reference
// (item.store === "walmart", etc.), so old lists keep working untouched.
export const DEFAULT_STORES = [
  { key: "walmart", name: "Walmart", icon: "🔵", color: "#2563eb", appUrl: "https://www.walmart.com" },
  { key: "target", name: "Target", icon: "🔴", color: "#ef4444", appUrl: "https://www.target.com" },
  { key: "costco", name: "Costco", icon: "🏪", color: "#b91c1c", appUrl: "https://www.costco.com" },
  { key: "trader_joes", name: "Trader Joe's", icon: "🌺", color: "#ea580c", appUrl: "https://www.traderjoes.com" },
  { key: "whole_foods", name: "Whole Foods", icon: "🥬", color: "#16a34a", appUrl: "https://www.wholefoodsmarket.com" },
  { key: "aldi", name: "Aldi", icon: "🅰️", color: "#0284c7", appUrl: "https://www.aldi.us" },
  { key: "kroger", name: "Kroger", icon: "🛒", color: "#1d4ed8", appUrl: "https://www.kroger.com" },
  { key: "safeway", name: "Safeway", icon: "🏬", color: "#dc2626", appUrl: "https://www.safeway.com" },
  { key: "publix", name: "Publix", icon: "🟢", color: "#15803d", appUrl: "https://www.publix.com" },
  { key: "other", name: "Other", icon: "📦", color: "#8b5cf6", appUrl: "" },
];

export const DEFAULT_CATEGORIES = [
  { key: "produce", name: "Produce", icon: "🥑", color: "#22c55e" },
  { key: "dairy", name: "Dairy", icon: "🧀", color: "#eab308" },
  { key: "meat", name: "Meat", icon: "🥩", color: "#ef4444" },
  { key: "bakery", name: "Bakery", icon: "🍞", color: "#f97316" },
  { key: "frozen", name: "Frozen", icon: "🧊", color: "#38bdf8" },
  { key: "pantry", name: "Pantry", icon: "🥫", color: "#a855f7" },
  { key: "beverages", name: "Beverages", icon: "🥤", color: "#ec4899" },
  { key: "snacks", name: "Snacks", icon: "🍿", color: "#f472b6" },
  { key: "household", name: "Household", icon: "🧹", color: "#6366f1" },
  { key: "personal_care", name: "Personal Care", icon: "🧴", color: "#14b8a6" },
  { key: "other", name: "Other", icon: "📦", color: "#94a3b8" },
];

function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function readItems() {
  return readJSON(STORAGE_KEY, []);
}

function writeItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function sortItems(items, sort) {
  const sorted = [...items];
  if (sort === "-created_date") {
    sorted.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
  } else if (sort === "created_date") {
    sorted.sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
  }
  return sorted;
}

const ShoppingItem = {
  async list(sort, limit = 500) {
    return sortItems(readItems(), sort).slice(0, limit);
  },
  async filter(criteria = {}, sort, limit = 500) {
    const items = readItems().filter((item) =>
      Object.entries(criteria).every(([key, value]) => item[key] === value)
    );
    return sortItems(items, sort).slice(0, limit);
  },
  async create(data) {
    const now = new Date().toISOString();
    const item = {
      id: crypto.randomUUID(),
      quantity: 1,
      checked: false,
      ...data,
      created_date: now,
      updated_date: now,
    };
    const items = readItems();
    items.push(item);
    writeItems(items);
    return item;
  },
  async update(id, data) {
    const items = readItems();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) throw new Error("Item not found");
    items[index] = { ...items[index], ...data, updated_date: new Date().toISOString() };
    writeItems(items);
    return items[index];
  },
  async delete(id) {
    writeItems(readItems().filter((item) => item.id !== id));
    return { id };
  },
};

// --- Stores & categories (the "catalog") ---------------------------------
// Each entry: { key, name, icon, color, appUrl? }. Items reference entries
// by key, so renaming/recoloring a store never touches the items. Deleting
// a store or category moves its items to "other" instead of deleting them.

function slugify(name) {
  const slug = name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return slug || "custom";
}

function uniqueKey(base, existing) {
  if (!existing.some((e) => e.key === base)) return base;
  let n = 2;
  while (existing.some((e) => e.key === `${base}_${n}`)) n++;
  return `${base}_${n}`;
}

function loadCatalog(storageKey, defaults) {
  const stored = readJSON(storageKey, null);
  if (!Array.isArray(stored) || stored.length === 0) return defaults.map((d) => ({ ...d }));
  // Always keep an "other" bucket so orphaned items have somewhere to land.
  if (!stored.some((e) => e.key === "other")) {
    stored.push({ ...defaults.find((d) => d.key === "other") });
  }
  return stored;
}

function saveCatalog(storageKey, entries) {
  localStorage.setItem(storageKey, JSON.stringify(entries));
  window.dispatchEvent(new CustomEvent(CATALOG_EVENT));
}

function makeCatalog(storageKey, defaults, itemField) {
  return {
    list() {
      return loadCatalog(storageKey, defaults);
    },
    // Creates a new entry, or updates the entry with the given key
    // (creating it under that key if it doesn't exist yet).
    save(entry) {
      const entries = loadCatalog(storageKey, defaults);
      const clean = {
        name: entry.name.trim(),
        icon: entry.icon?.trim() || "🛒",
        color: entry.color || "#8b5cf6",
        ...(itemField === "store" ? { appUrl: entry.appUrl?.trim() || "" } : {}),
      };
      if (entry.key) {
        const index = entries.findIndex((e) => e.key === entry.key);
        if (index >= 0) entries[index] = { ...entries[index], ...clean };
        else entries.push({ key: entry.key, ...clean });
        saveCatalog(storageKey, entries);
        return entries.find((e) => e.key === entry.key);
      }
      const created = { key: uniqueKey(slugify(clean.name), entries), ...clean };
      entries.push(created);
      saveCatalog(storageKey, entries);
      return created;
    },
    // Deletes the entry; its items move to "other". Returns how many moved.
    remove(key) {
      if (key === "other") return 0;
      const entries = loadCatalog(storageKey, defaults).filter((e) => e.key !== key);
      saveCatalog(storageKey, entries);
      const items = readItems();
      let moved = 0;
      const updated = items.map((item) => {
        if (item[itemField] === key) {
          moved++;
          return { ...item, [itemField]: "other", updated_date: new Date().toISOString() };
        }
        return item;
      });
      if (moved > 0) writeItems(updated);
      return moved;
    },
  };
}

export const catalog = {
  stores: makeCatalog(STORES_KEY, DEFAULT_STORES, "store"),
  categories: makeCatalog(CATEGORIES_KEY, DEFAULT_CATEGORIES, "category"),
};

export const localClient = {
  entities: { ShoppingItem },
  catalog,
  auth: {
    async me() {
      return { id: "local-user", full_name: "Casey", email: "" };
    },
    async isAuthenticated() {
      return true;
    },
    logout() {},
    redirectToLogin() {},
  },
};
