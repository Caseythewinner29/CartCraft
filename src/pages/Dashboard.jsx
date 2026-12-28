import React, { useState, useMemo } from "react";
import { localClient } from "@/api/localClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, ShoppingBag, Check, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import StoreCard from "@/components/shopping/StoreCard";
import AddItemModal from "@/components/shopping/AddItemModal";
import EmptyState from "@/components/shopping/EmptyState";
import { STORE_CONFIG } from "@/components/shopping/StoreConfig";

export default function Dashboard() {
  const [showAddModal, setShowAddModal] = useState(false);
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["shopping-items"],
    queryFn: () => localClient.entities.ShoppingItem.list("-created_date", 500),
  });

  const createMutation = useMutation({
    mutationFn: (data) => localClient.entities.ShoppingItem.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["shopping-items"] }),
  });

  const storeGroups = useMemo(() => {
    const groups = {};
    items.forEach((item) => {
      const store = item.store || "other";
      if (!groups[store]) groups[store] = { items: [], checked: 0 };
      groups[store].items.push(item);
      if (item.checked) groups[store].checked++;
    });
    return groups;
  }, [items]);

  const totalItems = items.length;
  const checkedItems = items.filter((i) => i.checked).length;
  const activeStores = Object.keys(storeGroups).length;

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
        <div className="pt-8 pb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Shopping Lists</h1>
              <p className="text-sm text-gray-500 mt-1">Everything you need, organized by store</p>
            </div>
            <Button
              onClick={() => setShowAddModal(true)}
              className="h-11 px-5 rounded-2xl bg-gray-900 hover:bg-gray-800 text-white shadow-lg shadow-gray-900/10"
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
            <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
              <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center mx-auto mb-2">
                <ShoppingBag className="w-4 h-4 text-gray-600" />
              </div>
              <p className="text-xl font-bold text-gray-900">{totalItems}</p>
              <p className="text-[11px] text-gray-400 uppercase tracking-wide mt-0.5">Items</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
              <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center mx-auto mb-2">
                <Check className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-xl font-bold text-gray-900">{checkedItems}</p>
              <p className="text-[11px] text-gray-400 uppercase tracking-wide mt-0.5">Done</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
              <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center mx-auto mb-2">
                <ListChecks className="w-4 h-4 text-purple-600" />
              </div>
              <p className="text-xl font-bold text-gray-900">{activeStores}</p>
              <p className="text-[11px] text-gray-400 uppercase tracking-wide mt-0.5">Stores</p>
            </div>
          </motion.div>
        )}

        {/* Store Cards */}
        {totalItems > 0 ? (
          <div>
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Your Stores</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AnimatePresence>
                {Object.entries(storeGroups)
                  .sort(([, a], [, b]) => (b.items.length - b.checked) - (a.items.length - a.checked))
                  .map(([storeKey, group]) => (
                    <StoreCard
                      key={storeKey}
                      storeKey={storeKey}
                      itemCount={group.items.length}
                      checkedCount={group.checked}
                    />
                  ))}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <EmptyState
            title="No items yet"
            subtitle="Start by adding items to your shopping list. They'll be organized by store automatically."
            onAction={() => setShowAddModal(true)}
            actionLabel="Add Your First Item"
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