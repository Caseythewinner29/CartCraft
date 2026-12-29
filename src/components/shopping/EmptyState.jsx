import React from "react";
import { motion } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function EmptyState({ title, subtitle, onAction, actionLabel }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-14 px-6 rounded-2xl bg-white border border-stone-200/80 shadow-[0_1px_3px_rgba(68,64,60,0.05)]"
    >
      <div className="w-14 h-14 rounded-2xl bg-[#EEF1EE] flex items-center justify-center mb-5">
        <ShoppingCart className="w-6 h-6 text-[#4A6FA5]" />
      </div>
      <h3 className="text-base font-semibold text-stone-800 mb-1">{title}</h3>
      <p className="text-sm text-stone-500 text-center max-w-xs mb-6">{subtitle}</p>
      {onAction && (
        <Button
          onClick={onAction}
          className="rounded-xl text-white px-6 h-11 bg-stone-800 hover:bg-stone-700 shadow-none"
        >
          {actionLabel || "Add Item"}
        </Button>
      )}
    </motion.div>
  );
}
