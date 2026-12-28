import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";
import { catalog } from "@/api/localClient";
import { IconPicker, ColorPicker } from "./CatalogPickers";
import { STORE_ICONS, tint, shade, gradient } from "./StoreConfig";

// Add a new store (store = null) or customize an existing one.
// Deleting a store moves its items to "Other" — nothing is lost.
export default function StoreEditorModal({ open, onClose, store, itemCount = 0, onSaved, onDeleted }) {
  const [form, setForm] = useState({ name: "", icon: "🛒", color: "#ec4899", appUrl: "" });
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(
        store
          ? { name: store.name, icon: store.icon, color: store.color, appUrl: store.appUrl || "" }
          : { name: "", icon: "🛒", color: "#ec4899", appUrl: "" }
      );
      setConfirmingDelete(false);
    }
  }, [open, store]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const saved = catalog.stores.save({ ...form, key: store?.key });
    onSaved?.(saved);
    onClose();
  };

  const handleDelete = () => {
    catalog.stores.remove(store.key);
    onDeleted?.(store);
    onClose();
  };

  const canDelete = store && store.key !== "other" && !store.isFallback;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {store ? "Customize Store" : "Add a Store"}
          </DialogTitle>
        </DialogHeader>

        {/* Live preview */}
        <div
          className="rounded-2xl border p-4 flex items-center gap-3"
          style={{ backgroundColor: tint(form.color, 0.12), borderColor: tint(form.color, 0.35) }}
        >
          <span
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm shrink-0"
            style={{ background: gradient(form.color) }}
          >
            <span className="drop-shadow-sm">{form.icon || "🛒"}</span>
          </span>
          <div className="min-w-0">
            <p className="font-semibold truncate" style={{ color: shade(form.color) }}>
              {form.name.trim() || "Your Store"}
            </p>
            <p className="text-xs text-gray-500">Preview</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4 mt-1">
          <div>
            <Label className="text-sm font-medium text-gray-600">Store Name</Label>
            <Input
              placeholder="e.g. Farmers Market"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 h-11 rounded-xl border-gray-200 bg-white/80"
              autoFocus={!store}
            />
          </div>

          <IconPicker
            icons={STORE_ICONS}
            value={form.icon}
            color={form.color}
            onChange={(icon) => setForm({ ...form, icon })}
          />

          <ColorPicker value={form.color} onChange={(color) => setForm({ ...form, color })} />

          <div>
            <Label className="text-sm font-medium text-gray-600">Website (optional)</Label>
            <Input
              placeholder="https://…"
              value={form.appUrl}
              onChange={(e) => setForm({ ...form, appUrl: e.target.value })}
              className="mt-1.5 h-11 rounded-xl border-gray-200 bg-white/80"
            />
          </div>

          <Button
            type="submit"
            disabled={!form.name.trim()}
            className="w-full h-11 rounded-xl text-white font-medium bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:opacity-90 shadow-lg shadow-purple-500/20"
          >
            {store ? "Save Changes" : "Add Store"}
          </Button>
        </form>

        {canDelete &&
          (confirmingDelete ? (
            <div className="rounded-2xl bg-red-50 border border-red-100 p-4 text-center">
              <p className="text-sm text-red-700">
                Delete {store.name}?
                {itemCount > 0
                  ? ` Its ${itemCount} item${itemCount !== 1 ? "s" : ""} will move to Other.`
                  : ""}
              </p>
              <div className="flex gap-2 mt-3">
                <Button
                  variant="outline"
                  className="flex-1 rounded-xl"
                  onClick={() => setConfirmingDelete(false)}
                >
                  Keep It
                </Button>
                <Button
                  className="flex-1 rounded-xl bg-red-500 hover:bg-red-600 text-white"
                  onClick={handleDelete}
                >
                  Delete Store
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="ghost"
              onClick={() => setConfirmingDelete(true)}
              className="w-full rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Store
            </Button>
          ))}
      </DialogContent>
    </Dialog>
  );
}
