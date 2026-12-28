import React from "react";
import { motion } from "framer-motion";
import { ExternalLink, ChevronRight, Pencil } from "lucide-react";
import { tint, shade, gradient } from "./StoreConfig";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function StoreCard({ store, itemCount, checkedCount, onEdit }) {
  const remaining = itemCount - checkedCount;
  const progress = itemCount > 0 ? (checkedCount / itemCount) * 100 : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3 }}
    >
      <Link to={createPageUrl("StoreList") + `?store=${store.key}`} className="block">
        <div
          className="relative overflow-hidden rounded-3xl border p-5 cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 bg-white/70 backdrop-blur-sm"
          style={{
            backgroundColor: tint(store.color, 0.1),
            borderColor: tint(store.color, 0.3),
          }}
        >
          {/* soft color glow in the corner */}
          <div
            className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl"
            style={{ backgroundColor: tint(store.color, 0.35) }}
          />
          <div className="relative flex items-start justify-between mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-md shrink-0"
                style={{ background: gradient(store.color), boxShadow: `0 8px 20px ${tint(store.color, 0.4)}` }}
              >
                <span className="drop-shadow-sm">{store.icon}</span>
              </span>
              <div className="min-w-0">
                <h3 className="font-semibold text-base truncate" style={{ color: shade(store.color) }}>
                  {store.name}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {itemCount === 0
                    ? "No items yet"
                    : remaining > 0
                      ? `${remaining} item${remaining !== 1 ? "s" : ""} left`
                      : "All done! 🎉"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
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
                  className="p-2 rounded-xl bg-white/70 hover:bg-white transition-colors shadow-sm"
                  style={{ color: shade(store.color) }}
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
                  className="p-2 rounded-xl bg-white/70 hover:bg-white transition-colors shadow-sm"
                  style={{ color: shade(store.color) }}
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <div className="p-2 rounded-xl" style={{ color: shade(store.color) }}>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="relative h-2 bg-white/70 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: gradient(store.color) }}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>

          <div className="relative flex justify-between mt-2">
            <span className="text-[11px] text-gray-500">{checkedCount} done</span>
            <span className="text-[11px] text-gray-500">{itemCount} total</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
