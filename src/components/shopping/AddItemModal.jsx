import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { useCatalog } from "@/hooks/useCatalog";
import StoreEditorModal from "./StoreEditorModal";
import CategoryEditorModal from "./CategoryEditorModal";

export default function AddItemModal({ open, onClose, onAdd, defaultStore }) {
  const { stores, categories } = useCatalog();
  const [showStoreEditor, setShowStoreEditor] = useState(false);
  const [showCategoryEditor, setShowCategoryEditor] = useState(false);
  const [form, setForm] = useState({
    name: "",
    quantity: 1,
    unit: "",
    store: defaultStore || "walmart",
    category: "other",
    notes: "",
  });

  // Keep the selected store in sync with where the modal was opened from,
  // and fall back gracefully if a selected store/category was deleted.
  useEffect(() => {
    if (!open) return;
    setForm((f) => ({
      ...f,
      store:
        defaultStore && stores.some((s) => s.key === defaultStore)
          ? defaultStore
          : stores.some((s) => s.key === f.store)
            ? f.store
            : stores[0]?.key || "other",
      category: categories.some((c) => c.key === f.category) ? f.category : "other",
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, defaultStore]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onAdd({ ...form, checked: false });
    setForm({ name: "", quantity: 1, unit: "", store: defaultStore || form.store, category: "other", notes: "" });
    onClose();
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md rounded-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Add Item</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div>
              <Label className="text-sm font-medium text-gray-600">Item Name</Label>
              <Input
                placeholder="e.g. Organic Milk"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1.5 h-11 rounded-xl border-gray-200 focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                autoFocus
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm font-medium text-gray-600">Quantity</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                  className="mt-1.5 h-11 rounded-xl border-gray-200"
                />
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-600">Unit</Label>
                <Input
                  placeholder="lbs, oz, pack..."
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="mt-1.5 h-11 rounded-xl border-gray-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm font-medium text-gray-600">Store</Label>
                <Select value={form.store} onValueChange={(v) => setForm({ ...form, store: v })}>
                  <SelectTrigger className="mt-1.5 h-11 rounded-xl border-gray-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {stores.map((store) => (
                      <SelectItem key={store.key} value={store.key}>
                        <span className="flex items-center gap-2">
                          <span>{store.icon}</span>
                          <span>{store.name}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <button
                  type="button"
                  onClick={() => setShowStoreEditor(true)}
                  className="mt-1.5 text-xs font-medium text-purple-600 hover:text-purple-800 inline-flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" /> New store
                </button>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-600">Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger className="mt-1.5 h-11 rounded-xl border-gray-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.key} value={category.key}>
                        <span className="flex items-center gap-2">
                          <span>{category.icon}</span>
                          <span>{category.name}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <button
                  type="button"
                  onClick={() => setShowCategoryEditor(true)}
                  className="mt-1.5 text-xs font-medium text-purple-600 hover:text-purple-800 inline-flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" /> New category
                </button>
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-600">Notes (optional)</Label>
              <Textarea
                placeholder="Brand preference, size, etc..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-1.5 rounded-xl border-gray-200 resize-none h-20"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 rounded-xl text-white font-medium bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:opacity-90 shadow-lg shadow-purple-500/20"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add to List
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <StoreEditorModal
        open={showStoreEditor}
        onClose={() => setShowStoreEditor(false)}
        store={null}
        onSaved={(saved) => setForm((f) => ({ ...f, store: saved.key }))}
      />
      <CategoryEditorModal
        open={showCategoryEditor}
        onClose={() => setShowCategoryEditor(false)}
        category={null}
        onSaved={(saved) => setForm((f) => ({ ...f, category: saved.key }))}
      />
    </>
  );
}
