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
import { tint, shade } from "@/components/shopping/StoreConfig";
import { useCatalog, findEntry } from "@/hooks/useCatalog";

export default function AllItems() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState("");
  const { stores } = useCatalog();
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

  // Group by store, in the order stores are defined
  const groupedByStore = useMemo(() => {
    const groups = {};
    filtered.forEach((item) => {
      const store = item.store || "other";
      if (!groups[store]) groups[store] = [];
      groups[store].push(item);
    });
    const order = new Map(stores.map((s, i) => [s.key, i]));
    return Object.entries(groups).sort(
      ([a], [b]) => (order.get(a) ?? 999) - (order.get(b) ?? 999)
    );
  }, [filtered, stores]);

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
        <div className="pt-8 pb-4">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-pink-500 via-purple-600 to-blue-500 bg-clip-text text-transparent">
                All Items
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {items.filter((i) => !i.checked).length} items remaining
              </p>
            </div>
            <Button
              onClick={() => setShowAddModal(true)}
              className="h-11 px-5 rounded-2xl text-white shrink-0 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:opacity-90 shadow-lg shadow-purple-500/25"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
            <Input
              placeholder="Search items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11 rounded-2xl border-purple-100 bg-white/80 backdrop-blur-sm shadow-sm focus:ring-2 focus:ring-purple-300"
            />
          </div>
        </div>

        {/* Items grouped by store */}
        {filtered.length > 0 ? (
          <div className="space-y-6 mt-4">
            {groupedByStore.map(([storeKey, storeItems]) => {
              const store = findEntry(stores, storeKey, "🛒");
              const unchecked = storeItems.filter((i) => !i.checked).length;
              return (
                <div key={storeKey}>
                  <div className="flex items-center gap-2 mb-2 px-1">
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-base"
                      style={{ backgroundColor: tint(store.color, 0.18) }}
                    >
                      {store.icon}
                    </span>
                    <h3 className="text-sm font-semibold" style={{ color: shade(store.color) }}>
                      {store.name}
                    </h3>
                    <span className="text-xs text-gray-400">
                      {unchecked} left
                    </span>
                  </div>
                  <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-white/80 shadow-sm divide-y divide-purple-50 overflow-hidden">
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
