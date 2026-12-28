import React, { useState, useMemo } from "react";
import { localClient } from "@/api/localClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, ExternalLink, Trash2, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";
import ShoppingItemRow from "@/components/shopping/ShoppingItemRow";
import AddItemModal from "@/components/shopping/AddItemModal";
import EmptyState from "@/components/shopping/EmptyState";
import { STORE_CONFIG, CATEGORY_CONFIG } from "@/components/shopping/StoreConfig";
import { cn } from "@/lib/utils";

export default function StoreList() {
  const urlParams = new URLSearchParams(window.location.search);
  const storeKey = urlParams.get("store") || "other";
  const store = STORE_CONFIG[storeKey] || STORE_CONFIG.other;

  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState("active"); // active, completed, all
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["shopping-items", storeKey],
    queryFn: () => localClient.entities.ShoppingItem.filter({ store: storeKey }, "-created_date", 500),
  });

  const createMutation = useMutation({
    mutationFn: (data) => localClient.entities.ShoppingItem.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shopping-items"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => localClient.entities.ShoppingItem.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shopping-items"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => localClient.entities.ShoppingItem.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shopping-items"] });
    },
  });

  const clearCompletedMutation = useMutation({
    mutationFn: async () => {
      const completed = items.filter((i) => i.checked);
      for (const item of completed) {
        await localClient.entities.ShoppingItem.delete(item.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shopping-items"] });
    },
  });

  const handleToggle = (item) => {
    updateMutation.mutate({ id: item.id, data: { checked: !item.checked } });
  };

  const filteredItems = useMemo(() => {
    if (filter === "active") return items.filter((i) => !i.checked);
    if (filter === "completed") return items.filter((i) => i.checked);
    return items;
  }, [items, filter]);

  // Group by category
  const groupedItems = useMemo(() => {
    const groups = {};
    filteredItems.forEach((item) => {
      const cat = item.category || "other";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });
    return groups;
  }, [filteredItems]);

  const checkedCount = items.filter((i) => i.checked).length;
  const totalCount = items.length;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-200" />
          <div className="h-3 w-24 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 pb-24">
        {/* Header */}
        <div className="pt-6 pb-4">
          <Link
            to={createPageUrl("Dashboard")}
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            All Stores
          </Link>

          <div className={cn("rounded-2xl p-6 mt-2", store.lightColor, "border", store.borderColor)}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{store.icon}</span>
                <div>
                  <h1 className={cn("text-xl font-bold", store.textColor)}>{store.name}</h1>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {totalCount - checkedCount} of {totalCount} items remaining
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {store.appUrl && (
                  <a
                    href={store.appUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors",
                      "bg-white/80 hover:bg-white border",
                      store.borderColor, store.textColor
                    )}
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span className="hidden sm:inline">Open App</span>
                  </a>
                )}
              </div>
            </div>

            {/* Progress */}
            {totalCount > 0 && (
              <div className="mt-4">
                <div className="h-2 bg-white/60 rounded-full overflow-hidden">
                  <motion.div
                    className={cn("h-full rounded-full bg-gradient-to-r", store.gradient)}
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
        <div className="flex items-center justify-between py-4">
          <div className="flex bg-white rounded-xl border border-gray-200 p-1">
            {[
              { key: "active", label: "To Buy" },
              { key: "completed", label: "Done" },
              { key: "all", label: "All" },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-sm font-medium transition-all",
                  filter === key
                    ? "bg-gray-900 text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900"
                )}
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
              className="rounded-xl bg-gray-900 hover:bg-gray-800 text-white"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          </div>
        </div>

        {/* Items */}
        {filteredItems.length > 0 ? (
          <div className="space-y-6">
            {Object.entries(groupedItems)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([categoryKey, categoryItems]) => {
                const cat = CATEGORY_CONFIG[categoryKey] || CATEGORY_CONFIG.other;
                return (
                  <div key={categoryKey}>
                    <div className="flex items-center gap-2 mb-2 px-1">
                      <span className="text-sm">{cat.icon}</span>
                      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                        {cat.name}
                      </h3>
                      <span className="text-xs text-gray-300">({categoryItems.length})</span>
                    </div>
                    <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 overflow-hidden">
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
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCheck className="w-8 h-8 text-green-600" />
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
    </div>
  );
}