import { useEffect, useState } from "react";
import { catalog, CATALOG_EVENT } from "@/api/localClient";

// Live view of the user's stores and categories. Re-reads whenever the
// catalog changes (same tab via custom event, other tabs via storage).
export function useCatalog() {
  const [stores, setStores] = useState(() => catalog.stores.list());
  const [categories, setCategories] = useState(() => catalog.categories.list());

  useEffect(() => {
    const refresh = () => {
      setStores(catalog.stores.list());
      setCategories(catalog.categories.list());
    };
    window.addEventListener(CATALOG_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CATALOG_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return { stores, categories };
}

// Find a store/category by key. Items whose store/category was deleted (or
// came from an older version) still get a readable fallback instead of
// disappearing.
export function findEntry(entries, key, fallbackIcon = "📦") {
  const found = entries.find((e) => e.key === key);
  if (found) return found;
  const name = (key || "other")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return { key: key || "other", name, icon: fallbackIcon, color: "#78716c", appUrl: "", isFallback: true };
}
