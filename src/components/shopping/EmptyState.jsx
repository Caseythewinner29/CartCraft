import React from "react";
import { motion } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function EmptyState({ title, subtitle, onAction, actionLabel }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-6 rounded-3xl bg-white/60 backdrop-blur-sm border border-white/70 shadow-sm"
    >
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 flex items-center justify-center mb-6 shadow-inner">
        <ShoppingCart className="w-9 h-9 text-purple-500" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 text-center max-w-xs mb-6">{subtitle}</p>
      {onAction && (
        <Button
          onClick={onAction}
          className="rounded-xl text-white px-6 h-11 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:opacity-90 shadow-lg shadow-purple-500/20"
        >
          {actionLabel || "Add Item"}
        </Button>
      )}
    </motion.div>
  );
}
