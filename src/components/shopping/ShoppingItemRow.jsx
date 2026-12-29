import React from "react";
import { motion } from "framer-motion";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { tint } from "./StoreConfig";
import { useCatalog, findEntry } from "@/hooks/useCatalog";
import { cn } from "@/lib/utils";

export default function ShoppingItemRow({ item, onToggle, onDelete }) {
  const { categories } = useCatalog();
  const category = findEntry(categories, item.category || "other");

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group flex items-center gap-3 px-4 py-3 transition-all duration-200",
        "hover:bg-slate-50",
        item.checked && "opacity-50"
      )}
    >
      <Checkbox
        checked={item.checked}
        onCheckedChange={() => onToggle(item)}
        className="h-5 w-5 rounded-full border-2 border-slate-300 data-[state=checked]:bg-[#111827] data-[state=checked]:border-[#111827]"
      />

      <span
        className="w-9 h-9 rounded-xl flex items-center justify-center text-lg select-none shrink-0"
        style={{ backgroundColor: tint(category.color, 0.14) }}
        title={category.name}
      >
        {category.icon}
      </span>

      <div className="flex-1 min-w-0">
        <p className={cn(
          "font-medium text-slate-800 truncate transition-all",
          item.checked && "line-through text-slate-400"
        )}>
          {item.name}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {item.quantity > 1 && (
            <span className="text-xs text-slate-500">
              {item.quantity}{item.unit ? ` ${item.unit}` : "x"}
            </span>
          )}
          {item.quantity === 1 && item.unit && (
            <span className="text-xs text-slate-500">1 {item.unit}</span>
          )}
          {item.notes && (
            <span className="text-xs text-slate-400 truncate max-w-[180px]">
              — {item.notes}
            </span>
          )}
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDelete(item)}
        aria-label={`Delete ${item.name}`}
        className="sm:opacity-0 sm:group-hover:opacity-100 transition-opacity h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg shrink-0"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </motion.div>
  );
}
