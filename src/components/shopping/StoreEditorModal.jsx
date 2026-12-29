import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";
import { catalog } from "@/api/localClient";
import { IconPicker, ColorPicker } from "./CatalogPickers";
import { STORE_ICONS, tint } from "./StoreConfig";

// Add a new store (store = null) or customize an existing one.
// Deleting a store moves its items to "Other" — nothing is lost.
export default function StoreEditorModal({ open, onClose, store, itemCount = 0, onSaved, onDeleted }) {
  const [form, setForm] = useState({ name: "", icon: "🛒", color: "#3b82f6", appUrl: "" });
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(
        store
          ? { name: store.name, icon: store.icon, color: store.color, appUrl: store.appUrl || "" }
          : { name: "", icon: "🛒", color: "#3b82f6", appUrl: "" }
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
      <DialogContent className="sm:max-w-md rounded-2xl max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {store ? "Customize Store" : "Add a Store"}
          </DialogTitle>
        </DialogHeader>

        {/* Live preview */}
        <div className="rounded-2xl border border-slate-200 bg-[#F6F8FC] p-4 flex items-center gap-3">
          <span
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
            style={{ backgroundColor: tint(form.color, 0.16) }}
          >
            {form.icon || "🛒"}
          </span>
          <div className="min-w-0">
            <p className="font-semibold truncate text-slate-800">
              {form.name.trim() || "Your Store"}
            </p>
            <p className="text-xs text-slate-500">Preview</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4 mt-1">
          <div>
            <Label className="text-sm font-medium text-slate-600">Store Name</Label>
            <Input
              placeholder="e.g. Farmers Market"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 h-11 rounded-xl border-slate-200 bg-white"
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
            <Label className="text-sm font-medium text-slate-600">Website (optional)</Label>
            <Input
              placeholder="https://…"
              value={form.appUrl}
              onChange={(e) => setForm({ ...form, appUrl: e.target.value })}
              className="mt-1.5 h-11 rounded-xl border-slate-200 bg-white"
            />
          </div>

          <Button
            type="submit"
            disabled={!form.name.trim()}
            className="w-full h-11 rounded-xl text-white font-medium bg-slate-800 hover:bg-slate-700 shadow-none"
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
