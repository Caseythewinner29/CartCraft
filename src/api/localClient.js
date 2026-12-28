// Local data layer for CartCraft. No Base44, no server: shopping items are
// stored in the browser's localStorage on this device.
// The interface mirrors what the pages already call, so swapping this for a
// hosted database later only means changing this one file.

const STORAGE_KEY = "cartcraft_shopping_items";

function readItems() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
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

export const localClient = {
  entities: { ShoppingItem },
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
