import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { LayoutGrid, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Layout({ children, currentPageName }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <style>{`
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
      `}</style>

      {children}

      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100 z-50">
        <div className="max-w-2xl mx-auto flex items-center justify-around py-2">
          <Link
            to={createPageUrl("Dashboard")}
            className={cn(
              "flex flex-col items-center gap-0.5 px-6 py-2 rounded-xl transition-colors",
              currentPageName === "Dashboard" ? "text-gray-900" : "text-gray-400 hover:text-gray-600"
            )}
          >
            <LayoutGrid className="w-5 h-5" />
            <span className="text-[10px] font-medium">Lists</span>
          </Link>
          <Link
            to={createPageUrl("AllItems")}
            className={cn(
              "flex flex-col items-center gap-0.5 px-6 py-2 rounded-xl transition-colors",
              currentPageName === "AllItems" ? "text-gray-900" : "text-gray-400 hover:text-gray-600"
            )}
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="text-[10px] font-medium">All Items</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}