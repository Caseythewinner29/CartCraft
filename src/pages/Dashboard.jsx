import React, { useState, useMemo } from "react";
import { localClient } from "@/api/localClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, ShoppingBag, Check, ListChecks, Store, Tags, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import StoreCard from "@/components/shopping/StoreCard";
import AddItemModal from "@/components/shopping/AddItemModal";
import StoreEditorModal from "@/components/shopping/StoreEditorModal";
import CategoryEditorModal from "@/components/shopping/CategoryEditorModal";
import EmptyState from "@/components/shopping/EmptyState";
import { tint, shade } from "@/components/shopping/StoreConfig";
import { useCatalog, findEntry } from "@/hooks/useCatalog";

export default function Dashboard() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStore, setEditingStore] = useState(undefined); // undefined=closed, null=new
  const [editingCategory, setEditingCategory] = useState(undefined);
  const { stores, categories } = useCatalog();
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["shopping-items"],
    queryFn: () => localClient.entities.ShoppingItem.list("-created_date", 500),
  });

  const createMutation = useMutation({
    mutationFn: (data) => localClient.entities.ShoppingItem.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["shopping-items"] }),
  });

  const refreshItems = () =>
    queryClient.invalidateQueries({ queryKey: ["shopping-items"] });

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

  const totalItems = items.length;
  const checkedItems = items.filter((i) => i.checked).length;
  const activeStores = Object.keys(countsByStore).length;

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-200" />
          <div className="h-3 w-24 bg-purple-100 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="max-w-2xl mx-auto px-4 pb-10">
        {/* Header */}
        <div className="pt-8 pb-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-pink-500 via-purple-600 to-blue-500 bg-clip-text text-transparent">
                Shopping Lists
              </h1>
              <p className="text-sm text-gray-500 mt-1">Everything you need, organized by store</p>
            </div>
            <Button
              onClick={() => setShowAddModal(true)}
              className="h-11 px-5 rounded-2xl text-white shrink-0 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:opacity-90 shadow-lg shadow-purple-500/25"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </div>
        </div>

        {/* Stats */}
        {totalItems > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-3 gap-3 mb-8"
          >
            <div className="bg-white/70 backdrop-blur-sm rounded-3xl border border-white/80 shadow-sm p-4 text-center">
              <div className="w-9 h-9 rounded-xl bg-pink-100 flex items-center justify-center mx-auto mb-2">
                <ShoppingBag className="w-4 h-4 text-pink-600" />
              </div>
              <p className="text-xl font-bold text-gray-900">{totalItems}</p>
              <p className="text-[11px] text-gray-400 uppercase tracking-wide mt-0.5">Items</p>
            </div>
            <div className="bg-white/70 backdrop-blur-sm rounded-3xl border border-white/80 shadow-sm p-4 text-center">
              <div className="w-9 h-9 rounded-xl bg-purple-100 flex items-center justify-center mx-auto mb-2">
                <Check className="w-4 h-4 text-purple-600" />
              </div>
              <p className="text-xl font-bold text-gray-900">{checkedItems}</p>
              <p className="text-[11px] text-gray-400 uppercase tracking-wide mt-0.5">Done</p>
            </div>
            <div className="bg-white/70 backdrop-blur-sm rounded-3xl border border-white/80 shadow-sm p-4 text-center">
              <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center mx-auto mb-2">
                <ListChecks className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-xl font-bold text-gray-900">{activeStores}</p>
              <p className="text-[11px] text-gray-400 uppercase tracking-wide mt-0.5">Stores</p>
            </div>
          </motion.div>
        )}

        {totalItems === 0 && (
          <div className="mb-8">
            <EmptyState
              title="No items yet"
              subtitle="Start by adding items to your shopping list. They'll be organized by store automatically."
              onAction={() => setShowAddModal(true)}
              actionLabel="Add Your First Item"
            />
          </div>
        )}

        {/* Store Cards */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Store className="w-4 h-4 text-purple-500" /> Your Stores
            </h2>
            <button
              onClick={() => setEditingStore(null)}
              className="text-sm font-medium text-purple-600 hover:text-purple-800 inline-flex items-center gap-1 bg-white/70 hover:bg-white border border-purple-100 rounded-full px-3 py-1.5 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Store
            </button>
          </div>
          <p className="text-xs text-gray-400 -mt-2 mb-4">
            Tap the <Pencil className="w-3 h-3 inline -mt-0.5" /> on a store to change its name, logo, or color.
          </p>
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
        </div>

        {/* Categories */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Tags className="w-4 h-4 text-pink-500" /> Categories
            </h2>
            <button
              onClick={() => setEditingCategory(null)}
              className="text-sm font-medium text-purple-600 hover:text-purple-800 inline-flex items-center gap-1 bg-white/70 hover:bg-white border border-purple-100 rounded-full px-3 py-1.5 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
          </div>
          <p className="text-xs text-gray-400 -mt-2 mb-4">
            Tap a category to customize it.
          </p>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.key}
                onClick={() => setEditingCategory(category)}
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md bg-white/70 backdrop-blur-sm"
                style={{
                  backgroundColor: tint(category.color, 0.14),
                  borderColor: tint(category.color, 0.4),
                  color: shade(category.color),
                }}
              >
                <span>{category.icon}</span>
                {category.name}
                {countsByCategory[category.key] > 0 && (
                  <span className="text-[11px] opacity-60">({countsByCategory[category.key]})</span>
                )}
              </button>
            ))}
          </div>
        </div>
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
        onDeleted={refreshItems}
      />
      <CategoryEditorModal
        open={editingCategory !== undefined}
        onClose={() => setEditingCategory(undefined)}
        category={editingCategory || null}
        itemCount={editingCategory ? countsByCategory[editingCategory.key] || 0 : 0}
        onDeleted={refreshItems}
      />
    </div>
  );
}
