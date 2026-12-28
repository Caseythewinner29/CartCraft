import React from "react";
import { motion } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function EmptyState({ title, subtitle, onAction, actionLabel }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-6"
    >
      <div className="w-20 h-20 rounded-3xl bg-gray-100 flex items-center justify-center mb-6">
        <ShoppingCart className="w-9 h-9 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 text-center max-w-xs mb-6">{subtitle}</p>
      {onAction && (
        <Button
          onClick={onAction}
          className="rounded-xl bg-gray-900 hover:bg-gray-800 text-white px-6 h-11"
        >
          {actionLabel || "Add Item"}
        </Button>
      )}
    </motion.div>
  );
}