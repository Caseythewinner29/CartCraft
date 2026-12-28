import React, { useState, useMemo } from "react";
import { localClient } from "@/api/localClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AnimatePresence } from "framer-motion";
import ShoppingItemRow from "@/components/shopping/ShoppingItemRow";
import AddItemModal from "@/components/shopping/AddItemModal";
import EmptyState from "@/components/shopping/EmptyState";
import { STORE_CONFIG } from "@/components/shopping/StoreConfig";
import { cn } from "@/lib/utils";

export default function AllItems() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["shopping-items"],
    queryFn: () => localClient.entities.ShoppingItem.list("-created_date", 500),
  });

  const createMutation = useMutation({
    mutationFn: (data) => localClient.entities.ShoppingItem.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["shopping-items"] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => localClient.entities.ShoppingItem.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["shopping-items"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => localClient.entities.ShoppingItem.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["shopping-items"] }),
  });

  const handleToggle = (item) => {
    updateMutation.mutate({ id: item.id, data: { checked: !item.checked } });
  };

  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    const q = search.toLowerCase();
    return items.filter(
      (i) =>
        i.name?.toLowerCase().includes(q) ||
        i.notes?.toLowerCase().includes(q)
    );
  }, [items, search]);

  // Group by store
  const groupedByStore = useMemo(() => {
    const groups = {};
    filtered.forEach((item) => {
      const store = item.store || "other";
      if (!groups[store]) groups[store] = [];
      groups[store].push(item);
    });
    return groups;
  }, [filtered]);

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
        <div className="pt-8 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">All Items</h1>
              <p className="text-sm text-gray-500 mt-1">
                {items.filter((i) => !i.checked).length} items remaining
              </p>
            </div>
            <Button
              onClick={() => setShowAddModal(true)}
              className="h-11 px-5 rounded-2xl bg-gray-900 hover:bg-gray-800 text-white shadow-lg shadow-gray-900/10"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11 rounded-xl border-gray-200 bg-white"
            />
          </div>
        </div>

        {/* Items grouped by store */}
        {filtered.length > 0 ? (
          <div className="space-y-6 mt-4">
            {Object.entries(groupedByStore)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([storeKey, storeItems]) => {
                const store = STORE_CONFIG[storeKey] || STORE_CONFIG.other;
                const unchecked = storeItems.filter((i) => !i.checked).length;
                return (
                  <div key={storeKey}>
                    <div className="flex items-center gap-2 mb-2 px-1">
                      <span className="text-base">{store.icon}</span>
                      <h3 className={cn("text-sm font-semibold", store.textColor)}>
                        {store.name}
                      </h3>
                      <span className="text-xs text-gray-400">
                        {unchecked} left
                      </span>
                    </div>
                    <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 overflow-hidden">
                      <AnimatePresence>
                        {storeItems.map((item) => (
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
            title={search ? "No matches found" : "No items yet"}
            subtitle={search ? "Try a different search term" : "Add items to get started"}
            onAction={!search ? () => setShowAddModal(true) : undefined}
          />
        )}
      </div>

      <AddItemModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={(data) => createMutation.mutate(data)}
      />
    </div>
  );
}