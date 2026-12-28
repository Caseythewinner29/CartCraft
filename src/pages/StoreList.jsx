import React, { useState, useMemo } from "react";
import { localClient } from "@/api/localClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, ExternalLink, Trash2, CheckCheck, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";
import ShoppingItemRow from "@/components/shopping/ShoppingItemRow";
import AddItemModal from "@/components/shopping/AddItemModal";
import StoreEditorModal from "@/components/shopping/StoreEditorModal";
import EmptyState from "@/components/shopping/EmptyState";
import { tint, shade, gradient } from "@/components/shopping/StoreConfig";
import { useCatalog, findEntry } from "@/hooks/useCatalog";
import { cn } from "@/lib/utils";

export default function StoreList() {
  const urlParams = new URLSearchParams(window.location.search);
  const storeKey = urlParams.get("store") || "other";
  const { stores, categories } = useCatalog();
  const store = findEntry(stores, storeKey, "🛒");
  const navigate = useNavigate();

  const [showAddModal, setShowAddModal] = useState(false);
  const [showStoreEditor, setShowStoreEditor] = useState(false);
  const [filter, setFilter] = useState("active"); // active, completed, all
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["shopping-items", storeKey],
    queryFn: () => localClient.entities.ShoppingItem.filter({ store: storeKey }, "-created_date", 500),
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

  const clearCompletedMutation = useMutation({
    mutationFn: async () => {
      const completed = items.filter((i) => i.checked);
      for (const item of completed) {
        await localClient.entities.ShoppingItem.delete(item.id);
      }
    },
    onSuccess: invalidate,
  });

  const handleToggle = (item) => {
    updateMutation.mutate({ id: item.id, data: { checked: !item.checked } });
  };

  const filteredItems = useMemo(() => {
    if (filter === "active") return items.filter((i) => !i.checked);
    if (filter === "completed") return items.filter((i) => i.checked);
    return items;
  }, [items, filter]);

  // Group by category, in the order categories are defined
  const groupedItems = useMemo(() => {
    const groups = {};
    filteredItems.forEach((item) => {
      const cat = item.category || "other";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });
    const order = new Map(categories.map((c, i) => [c.key, i]));
    return Object.entries(groups).sort(
      ([a], [b]) => (order.get(a) ?? 999) - (order.get(b) ?? 999)
    );
  }, [filteredItems, categories]);

  const checkedCount = items.filter((i) => i.checked).length;
  const totalCount = items.length;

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
        <div className="pt-6 pb-4">
          <Link
            to={createPageUrl("Dashboard")}
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-purple-700 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            All Stores
          </Link>

          <div
            className="relative overflow-hidden rounded-3xl p-6 mt-2 border bg-white/70 backdrop-blur-sm shadow-sm"
            style={{
              backgroundColor: tint(store.color, 0.12),
              borderColor: tint(store.color, 0.35),
            }}
          >
            <div
              className="pointer-events-none absolute -top-14 -right-14 w-40 h-40 rounded-full blur-3xl"
              style={{ backgroundColor: tint(store.color, 0.4) }}
            />
            <div className="relative flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-14 h-14 rounded-3xl flex items-center justify-center text-3xl shadow-md shrink-0"
                  style={{ background: gradient(store.color), boxShadow: `0 10px 24px ${tint(store.color, 0.45)}` }}
                >
                  <span className="drop-shadow-sm">{store.icon}</span>
                </span>
                <div className="min-w-0">
                  <h1 className="text-xl font-bold truncate" style={{ color: shade(store.color) }}>
                    {store.name}
                  </h1>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {totalCount - checkedCount} of {totalCount} items remaining
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setShowStoreEditor(true)}
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors bg-white/80 hover:bg-white border shadow-sm"
                  style={{ borderColor: tint(store.color, 0.35), color: shade(store.color) }}
                >
                  <Pencil className="w-4 h-4" />
                  <span className="hidden sm:inline">Customize</span>
                </button>
                {store.appUrl && (
                  <a
                    href={store.appUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors bg-white/80 hover:bg-white border shadow-sm"
                    style={{ borderColor: tint(store.color, 0.35), color: shade(store.color) }}
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span className="hidden sm:inline">Open App</span>
                  </a>
                )}
              </div>
            </div>

            {/* Progress */}
            {totalCount > 0 && (
              <div className="relative mt-4">
                <div className="h-2.5 bg-white/70 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: gradient(store.color) }}
                    initial={{ width: 0 }}
                    animate={{ width: `${(checkedCount / totalCount) * 100}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Actions Bar */}
        <div className="flex items-center justify-between py-4 gap-2">
          <div className="flex bg-white/80 backdrop-blur-sm rounded-2xl border border-purple-100 p-1 shadow-sm">
            {[
              { key: "active", label: "To Buy" },
              { key: "completed", label: "Done" },
              { key: "all", label: "All" },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={cn(
                  "px-4 py-1.5 rounded-xl text-sm font-medium transition-all",
                  filter === key
                    ? "text-white shadow-sm"
                    : "text-gray-500 hover:text-purple-700"
                )}
                style={filter === key ? { background: gradient(store.color) } : undefined}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {checkedCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => clearCompletedMutation.mutate()}
                className="text-gray-400 hover:text-red-500 text-xs rounded-lg"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                Clear Done
              </Button>
            )}
            <Button
              onClick={() => setShowAddModal(true)}
              size="sm"
              className="rounded-xl text-white bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:opacity-90 shadow-md shadow-purple-500/20"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          </div>
        </div>

        {/* Items */}
        {filteredItems.length > 0 ? (
          <div className="space-y-6">
            {groupedItems.map(([categoryKey, categoryItems]) => {
              const cat = findEntry(categories, categoryKey);
              return (
                <div key={categoryKey}>
                  <div className="flex items-center gap-2 mb-2 px-1">
                    <span
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-sm"
                      style={{ backgroundColor: tint(cat.color, 0.18) }}
                    >
                      {cat.icon}
                    </span>
                    <h3
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: shade(cat.color, 0.15) }}
                    >
                      {cat.name}
                    </h3>
                    <span className="text-xs text-gray-400">({categoryItems.length})</span>
                  </div>
                  <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/80 shadow-sm divide-y divide-purple-50 overflow-hidden">
                    <AnimatePresence>
                      {categoryItems.map((item) => (
                        <ShoppingItemRow
                          key={item.id}
                          item={item}
                          onToggle={handleToggle}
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
            title={filter === "completed" ? "Nothing completed yet" : "List is empty"}
            subtitle={
              filter === "completed"
                ? "Check off items as you shop to see them here."
                : "Add items to start building your list for this store."
            }
            onAction={filter !== "completed" ? () => setShowAddModal(true) : undefined}
            actionLabel="Add Item"
          />
        )}

        {/* All checked celebration */}
        {totalCount > 0 && checkedCount === totalCount && filter !== "completed" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-12"
          >
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center mx-auto mb-4">
              <CheckCheck className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">All done! 🎉</h3>
            <p className="text-sm text-gray-500 mt-1">You've checked off everything at {store.name}</p>
          </motion.div>
        )}
      </div>

      <AddItemModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={(data) => createMutation.mutate(data)}
        defaultStore={storeKey}
      />
      <StoreEditorModal
        open={showStoreEditor}
        onClose={() => setShowStoreEditor(false)}
        store={store}
        itemCount={totalCount}
        onDeleted={() => {
          invalidate();
          navigate(createPageUrl("Dashboard"));
        }}
      />
    </div>
  );
}
