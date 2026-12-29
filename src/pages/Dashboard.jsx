import React, { useState, useMemo } from "react";
import { localClient } from "@/api/localClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, ChevronDown, Tags, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AnimatePresence } from "framer-motion";
import StoreCard from "@/components/shopping/StoreCard";
import ShoppingItemRow from "@/components/shopping/ShoppingItemRow";
import AddItemModal from "@/components/shopping/AddItemModal";
import StoreEditorModal from "@/components/shopping/StoreEditorModal";
import CategoryEditorModal from "@/components/shopping/CategoryEditorModal";
import EmptyState from "@/components/shopping/EmptyState";
import { tint } from "@/components/shopping/StoreConfig";
import { useCatalog, findEntry } from "@/hooks/useCatalog";
import { cn } from "@/lib/utils";

const VIEW_KEY = "cartcraft_view";

export default function Dashboard() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStore, setEditingStore] = useState(undefined); // undefined=closed, null=new
  const [editingCategory, setEditingCategory] = useState(undefined);
  const [search, setSearch] = useState("");
  const [showCategories, setShowCategories] = useState(false);
  // One thing at a time: either your items or your stores. Defaults to
  // Stores (the calmer overview); remembers the last choice.
  const [view, setView] = useState(() => {
    try {
      return localStorage.getItem(VIEW_KEY) === "items" ? "items" : "stores";
    } catch {
      return "stores";
    }
  });
  const switchView = (next) => {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // storage unavailable; view still switches for this session
    }
  };

  const { stores, categories } = useCatalog();
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["shopping-items"],
    queryFn: () => localClient.entities.ShoppingItem.list("-created_date", 500),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["shopping-items"] });

  const createMutation = useMutation({
    mutationFn: (data) => localClient.entities.ShoppingItem.create(data),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => localClient.entities.ShoppingItem.update(id, data),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => localClient.entities.ShoppingItem.delete(id),
    onSuccess: invalidate,
  });

  const countsByStore = useMemo(() => {
    const counts = {};
    items.forEach((item) => {
      const key = item.store || "other";
      if (!counts[key]) counts[key] = { total: 0, checked: 0 };
      counts[key].total++;
      if (item.checked) counts[key].checked++;
    });
    return counts;
  }, [items]);

  const countsByCategory = useMemo(() => {
    const counts = {};
    items.forEach((item) => {
      const key = item.category || "other";
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [items]);

  // Every store Casey has (even empty ones, so she can customize them),
  // plus any store key old items still reference. Stores with items to
  // buy float to the top.
  const displayStores = useMemo(() => {
    const known = new Set(stores.map((s) => s.key));
    const extras = Object.keys(countsByStore)
      .filter((key) => !known.has(key))
      .map((key) => findEntry(stores, key));
    return [...stores, ...extras].sort((a, b) => {
      const ca = countsByStore[a.key] || { total: 0, checked: 0 };
      const cb = countsByStore[b.key] || { total: 0, checked: 0 };
      const remainingDiff = cb.total - cb.checked - (ca.total - ca.checked);
      if (remainingDiff !== 0) return remainingDiff;
      return cb.total - ca.total;
    });
  }, [stores, countsByStore]);

  // Items view: everything, grouped by store, check-off works right here.
  const filteredItems = useMemo(() => {
    if (!search.trim()) return items;
    const q = search.toLowerCase();
    return items.filter(
      (i) =>
        i.name?.toLowerCase().includes(q) || i.notes?.toLowerCase().includes(q)
    );
  }, [items, search]);

  const groupedByStore = useMemo(() => {
    const groups = {};
    filteredItems.forEach((item) => {
      const store = item.store || "other";
      if (!groups[store]) groups[store] = [];
      groups[store].push(item);
    });
    const order = new Map(stores.map((s, i) => [s.key, i]));
    return Object.entries(groups).sort(
      ([a], [b]) => (order.get(a) ?? 999) - (order.get(b) ?? 999)
    );
  }, [filteredItems, stores]);

  const remainingItems = items.filter((i) => !i.checked).length;

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-stone-200" />
          <div className="h-3 w-24 bg-stone-200/70 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="max-w-2xl mx-auto px-4 pb-10">
        {/* Header */}
        <div className="pt-10 pb-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="flex items-center gap-2.5 text-[28px] font-semibold tracking-tight text-stone-900">
                <span className="w-10 h-10 rounded-xl bg-[#4A6FA5] flex items-center justify-center shrink-0">
                  <ShoppingCart className="w-5 h-5 text-white" />
                </span>
                CartCraft
              </h1>
              <p className="text-sm text-stone-500 mt-1">
                {items.length === 0
                  ? "Everything you need, organized by store"
                  : `${remainingItems} item${remainingItems !== 1 ? "s" : ""} left to buy`}
              </p>
            </div>
            <Button
              onClick={() => setShowAddModal(true)}
              className="h-11 px-5 rounded-xl text-white shrink-0 bg-stone-800 hover:bg-stone-700 shadow-none"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </div>
        </div>

        {/* Items / Stores toggle */}
        <div
          role="tablist"
          aria-label="View items or stores"
          className="flex bg-[#ECE8E0] rounded-full p-1 mb-8 max-w-sm"
        >
          {[
            { key: "items", label: "Items" },
            { key: "stores", label: "Stores" },
          ].map(({ key, label }) => (
            <button
              key={key}
              role="tab"
              aria-selected={view === key}
              onClick={() => switchView(key)}
              className={cn(
                "flex-1 py-2.5 rounded-full text-sm font-medium transition-all",
                view === key
                  ? "bg-white text-stone-900 shadow-[0_1px_4px_rgba(68,64,60,0.12)]"
                  : "text-stone-500 hover:text-stone-700"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {view === "stores" ? (
          <div>
            <div className="flex items-center justify-end mb-4">
              <button
                onClick={() => setEditingStore(null)}
                className="text-sm font-medium text-stone-600 hover:text-stone-900 inline-flex items-center gap-1 bg-white border border-stone-200 rounded-full px-3.5 py-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Store
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AnimatePresence>
                {displayStores.map((store) => (
                  <StoreCard
                    key={store.key}
                    store={store}
                    itemCount={countsByStore[store.key]?.total || 0}
                    checkedCount={countsByStore[store.key]?.checked || 0}
                    onEdit={(s) => setEditingStore(s)}
                  />
                ))}
              </AnimatePresence>
            </div>
            <p className="text-xs text-stone-400 mt-5 text-center">
              Tap a store to see its items. Tap the pencil to customize it.
            </p>
          </div>
        ) : (
          <div>
            {items.length > 0 && (
              <div className="relative mb-6">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <Input
                  placeholder="Search items..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 h-11 rounded-xl border-stone-200 bg-white shadow-none focus-visible:ring-[#4A6FA5]/40"
                />
              </div>
            )}

            {filteredItems.length > 0 ? (
              <div className="space-y-7">
                {groupedByStore.map(([storeKey, storeItems]) => {
                  const store = findEntry(stores, storeKey, "🛒");
                  const unchecked = storeItems.filter((i) => !i.checked).length;
                  return (
                    <div key={storeKey}>
                      <div className="flex items-center gap-2 mb-2 px-1">
                        <span
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-base"
                          style={{ backgroundColor: tint(store.color, 0.14) }}
                        >
                          {store.icon}
                        </span>
                        <h3 className="text-sm font-semibold text-stone-700">
                          {store.name}
                        </h3>
                        <span className="text-xs text-stone-400">
                          {unchecked} left
                        </span>
                      </div>
                      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-[0_1px_3px_rgba(68,64,60,0.05)] divide-y divide-stone-100 overflow-hidden">
                        <AnimatePresence>
                          {storeItems.map((item) => (
                            <ShoppingItemRow
                              key={item.id}
                              item={item}
                              onToggle={(item) =>
                                updateMutation.mutate({
                                  id: item.id,
                                  data: { checked: !item.checked },
                                })
                              }
                              onDelete={(item) => deleteMutation.mutate(item.id)}
                            />
                          ))}
                        </AnimatePresence>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title={search ? "No matches found" : "No items yet"}
                subtitle={
                  search
                    ? "Try a different search term"
                    : "Start by adding items to your shopping list. They'll be organized by store automatically."
                }
                onAction={!search ? () => setShowAddModal(true) : undefined}
                actionLabel="Add Your First Item"
              />
            )}

            {/* Categories live here, collapsed, so they don't crowd the
                main screen. Tap to open, tap a category to customize. */}
            <div className="mt-10 border-t border-stone-200/80 pt-4">
              <button
                onClick={() => setShowCategories((s) => !s)}
                aria-expanded={showCategories}
                className="w-full flex items-center justify-between py-1 text-sm font-medium text-stone-500 hover:text-stone-800 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Tags className="w-4 h-4" /> Categories
                </span>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 transition-transform",
                    showCategories && "rotate-180"
                  )}
                />
              </button>
              {showCategories && (
                <div className="pt-4">
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                      <button
                        key={category.key}
                        onClick={() => setEditingCategory(category)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-stone-300"
                      >
                        <span
                          className="w-5 h-5 rounded-md flex items-center justify-center text-xs"
                          style={{ backgroundColor: tint(category.color, 0.16) }}
                        >
                          {category.icon}
                        </span>
                        {category.name}
                        {countsByCategory[category.key] > 0 && (
                          <span className="text-[11px] text-stone-400">
                            ({countsByCategory[category.key]})
                          </span>
                        )}
                      </button>
                    ))}
                    <button
                      onClick={() => setEditingCategory(null)}
                      className="inline-flex items-center gap-1 rounded-full border border-dashed border-stone-300 px-3.5 py-2 text-sm font-medium text-stone-500 hover:text-stone-800 hover:border-stone-400 transition-colors"
                    >
                      <Plus className="w-4 h-4" /> Add Category
                    </button>
                  </div>
                  <p className="text-xs text-stone-400 mt-3">
                    Tap a category to customize it.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <AddItemModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={(data) => createMutation.mutate(data)}
      />
      <StoreEditorModal
        open={editingStore !== undefined}
        onClose={() => setEditingStore(undefined)}
        store={editingStore || null}
        itemCount={editingStore ? countsByStore[editingStore.key]?.total || 0 : 0}
        onDeleted={invalidate}
      />
      <CategoryEditorModal
        open={editingCategory !== undefined}
        onClose={() => setEditingCategory(undefined)}
        category={editingCategory || null}
        itemCount={editingCategory ? countsByCategory[editingCategory.key] || 0 : 0}
        onDeleted={invalidate}
      />
    </div>
  );
}
