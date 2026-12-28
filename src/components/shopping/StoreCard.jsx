import React from "react";
import { motion } from "framer-motion";
import { ExternalLink, ChevronRight } from "lucide-react";
import { STORE_CONFIG } from "./StoreConfig";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function StoreCard({ storeKey, itemCount, checkedCount }) {
  const store = STORE_CONFIG[storeKey];
  if (!store) return null;

  const remaining = itemCount - checkedCount;
  const progress = itemCount > 0 ? (checkedCount / itemCount) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link to={createPageUrl("StoreList") + `?store=${storeKey}`}>
        <div className={cn(
          "relative overflow-hidden rounded-2xl border p-5 cursor-pointer transition-all duration-300",
          "hover:shadow-lg hover:-translate-y-0.5",
          store.borderColor, store.lightColor
        )}>
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{store.icon}</span>
              <div>
                <h3 className={cn("font-semibold text-base", store.textColor)}>{store.name}</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {remaining > 0 ? `${remaining} item${remaining !== 1 ? "s" : ""} left` : "All done!"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {store.appUrl && (
                <a
                  href={store.appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className={cn(
                    "p-2 rounded-xl transition-colors",
                    "hover:bg-white/80",
                    store.textColor
                  )}
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <div className={cn("p-2 rounded-xl", store.textColor)}>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1.5 bg-white/60 rounded-full overflow-hidden">
            <motion.div
              className={cn("h-full rounded-full bg-gradient-to-r", store.gradient)}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>

          <div className="flex justify-between mt-2">
            <span className="text-[11px] text-gray-400">{checkedCount} done</span>
            <span className="text-[11px] text-gray-400">{itemCount} total</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}