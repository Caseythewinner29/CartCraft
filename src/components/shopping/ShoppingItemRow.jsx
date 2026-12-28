import React from "react";
import { motion } from "framer-motion";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { CATEGORY_CONFIG } from "./StoreConfig";
import { cn } from "@/lib/utils";

export default function ShoppingItemRow({ item, onToggle, onDelete }) {
  const category = CATEGORY_CONFIG[item.category] || CATEGORY_CONFIG.other;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
        "hover:bg-gray-50",
        item.checked && "opacity-50"
      )}
    >
      <Checkbox
        checked={item.checked}
        onCheckedChange={() => onToggle(item)}
        className="h-5 w-5 rounded-full border-2 border-gray-300 data-[state=checked]:bg-gray-900 data-[state=checked]:border-gray-900"
      />

      <span className="text-lg select-none">{category.icon}</span>

      <div className="flex-1 min-w-0">
        <p className={cn(
          "font-medium text-gray-900 truncate transition-all",
          item.checked && "line-through text-gray-400"
        )}>
          {item.name}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {item.quantity > 1 && (
            <span className="text-xs text-gray-500">
              {item.quantity}{item.unit ? ` ${item.unit}` : "x"}
            </span>
          )}
          {item.quantity === 1 && item.unit && (
            <span className="text-xs text-gray-500">1 {item.unit}</span>
          )}
          {item.notes && (
            <span className="text-xs text-gray-400 truncate max-w-[180px]">
              — {item.notes}
            </span>
          )}
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDelete(item)}
        className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </motion.div>
  );
}