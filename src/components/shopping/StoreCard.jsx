import React from "react";
import { motion } from "framer-motion";
import { ExternalLink, ChevronRight, Pencil } from "lucide-react";
import { tint } from "./StoreConfig";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

// Quiet white card. The store's own chosen color shows only as a soft
// tint behind its logo and in the thin progress bar.
export default function StoreCard({ store, itemCount, checkedCount, onEdit }) {
  const remaining = itemCount - checkedCount;
  const progress = itemCount > 0 ? (checkedCount / itemCount) * 100 : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <Link to={createPageUrl("StoreList") + `?store=${store.key}`} className="block">
        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(68,64,60,0.05)] transition-shadow hover:shadow-[0_4px_16px_rgba(68,64,60,0.08)]">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-11 h-11 rounded-xl flex items-center justify-center text-[22px] shrink-0"
                style={{ backgroundColor: tint(store.color, 0.14) }}
              >
                {store.icon}
              </span>
              <div className="min-w-0">
                <h3 className="font-semibold text-[15px] text-stone-800 truncate">
                  {store.name}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {itemCount === 0
                    ? "No items yet"
                    : remaining > 0
                      ? `${remaining} item${remaining !== 1 ? "s" : ""} left`
                      : "All done"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              {onEdit && (
                <button
                  type="button"
                  aria-label={`Customize ${store.name}`}
                  title="Customize store"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onEdit(store);
                  }}
                  className="p-2 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              )}
              {store.appUrl && (
                <a
                  href={store.appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${store.name} website`}
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <div className="p-2 text-stone-300">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: store.color }}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>

          <div className="flex justify-between mt-2">
            <span className="text-[11px] text-stone-400">{checkedCount} done</span>
            <span className="text-[11px] text-stone-400">{itemCount} total</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
