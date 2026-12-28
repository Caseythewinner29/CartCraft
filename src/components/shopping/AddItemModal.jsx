import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { STORE_CONFIG, CATEGORY_CONFIG } from "./StoreConfig";

export default function AddItemModal({ open, onClose, onAdd, defaultStore }) {
  const [form, setForm] = useState({
    name: "",
    quantity: 1,
    unit: "",
    store: defaultStore || "walmart",
    category: "other",
    notes: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onAdd({ ...form, checked: false });
    setForm({ name: "", quantity: 1, unit: "", store: defaultStore || form.store, category: "other", notes: "" });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-2xl">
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
              className="mt-1.5 h-11 rounded-xl border-gray-200 focus:ring-2 focus:ring-gray-900 focus:border-transparent"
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
                  {Object.entries(STORE_CONFIG).map(([key, cfg]) => (
                    <SelectItem key={key} value={key}>
                      <span className="flex items-center gap-2">
                        <span>{cfg.icon}</span>
                        <span>{cfg.name}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-600">Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger className="mt-1.5 h-11 rounded-xl border-gray-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => (
                    <SelectItem key={key} value={key}>
                      <span className="flex items-center gap-2">
                        <span>{cfg.icon}</span>
                        <span>{cfg.name}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
            className="w-full h-11 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-medium"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add to List
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}