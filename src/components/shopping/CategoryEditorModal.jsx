import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";
import { catalog } from "@/api/localClient";
import { IconPicker, ColorPicker } from "./CatalogPickers";
import { CATEGORY_ICONS, tint, shade } from "./StoreConfig";

// Add a new category (category = null) or customize an existing one.
// Deleting a category moves its items to "Other" — nothing is lost.
export default function CategoryEditorModal({ open, onClose, category, itemCount = 0, onSaved, onDeleted }) {
  const [form, setForm] = useState({ name: "", icon: "✨", color: "#a855f7" });
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(
        category
          ? { name: category.name, icon: category.icon, color: category.color }
          : { name: "", icon: "✨", color: "#a855f7" }
      );
      setConfirmingDelete(false);
    }
  }, [open, category]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const saved = catalog.categories.save({ ...form, key: category?.key });
    onSaved?.(saved);
    onClose();
  };

  const handleDelete = () => {
    catalog.categories.remove(category.key);
    onDeleted?.(category);
    onClose();
  };

  const canDelete = category && category.key !== "other" && !category.isFallback;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {category ? "Customize Category" : "Add a Category"}
          </DialogTitle>
        </DialogHeader>

        {/* Live preview */}
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium"
            style={{
              backgroundColor: tint(form.color, 0.14),
              borderColor: tint(form.color, 0.4),
              color: shade(form.color),
            }}
          >
            <span>{form.icon || "✨"}</span>
            {form.name.trim() || "Your Category"}
          </span>
          <span className="text-xs text-gray-400">Preview</span>
        </div>

        <form onSubmit={handleSave} className="space-y-4 mt-1">
          <div>
            <Label className="text-sm font-medium text-gray-600">Category Name</Label>
            <Input
              placeholder="e.g. Baking Supplies"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 h-11 rounded-xl border-gray-200 bg-white/80"
              autoFocus={!category}
            />
          </div>

          <IconPicker
            icons={CATEGORY_ICONS}
            value={form.icon}
            color={form.color}
            onChange={(icon) => setForm({ ...form, icon })}
          />

          <ColorPicker value={form.color} onChange={(color) => setForm({ ...form, color })} />

          <Button
            type="submit"
            disabled={!form.name.trim()}
            className="w-full h-11 rounded-xl text-white font-medium bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:opacity-90 shadow-lg shadow-purple-500/20"
          >
            {category ? "Save Changes" : "Add Category"}
          </Button>
        </form>

        {canDelete &&
          (confirmingDelete ? (
            <div className="rounded-2xl bg-red-50 border border-red-100 p-4 text-center">
              <p className="text-sm text-red-700">
                Delete {category.name}?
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
                  Delete Category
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
              Delete Category
            </Button>
          ))}
      </DialogContent>
    </Dialog>
  );
}
