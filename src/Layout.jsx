import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { LayoutGrid, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Layout({ children, currentPageName }) {
  return (
    <div className="min-h-screen relative">
      {/* Soft pink / purple / blue backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10"
        style={{
          background:
            "linear-gradient(160deg, #fdf2f8 0%, #f5f3ff 45%, #eff6ff 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="fixed -top-32 -right-32 w-96 h-96 rounded-full bg-pink-300/30 blur-3xl -z-10 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="fixed top-1/3 -left-40 w-96 h-96 rounded-full bg-purple-300/25 blur-3xl -z-10 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="fixed -bottom-40 right-1/4 w-96 h-96 rounded-full bg-blue-300/25 blur-3xl -z-10 pointer-events-none"
      />

      <style>{`
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
      `}</style>

      {children}

      <footer className="max-w-2xl mx-auto px-4 pb-28 pt-2 text-center">
        <p className="text-xs text-gray-400">
          © {new Date().getFullYear()} Casey Goldstein. All rights reserved.
        </p>
        <p className="text-[11px] text-gray-300 mt-1">Made with 🛒 CartCraft</p>
      </footer>

      <nav className="fixed bottom-0 left-0 right-0 bg-white/75 backdrop-blur-xl border-t border-purple-100 z-50 shadow-[0_-8px_30px_rgba(168,85,247,0.08)]">
        <div className="max-w-2xl mx-auto flex items-center justify-around py-2 px-4">
          <Link
            to={createPageUrl("Dashboard")}
            className={cn(
              "flex flex-col items-center gap-0.5 px-8 py-2 rounded-2xl transition-all",
              currentPageName === "Dashboard" || currentPageName === "StoreList"
                ? "text-white bg-gradient-to-r from-pink-500 to-purple-500 shadow-lg shadow-purple-500/25"
                : "text-gray-400 hover:text-purple-600"
            )}
          >
            <LayoutGrid className="w-5 h-5" />
            <span className="text-[10px] font-medium">Lists</span>
          </Link>
          <Link
            to={createPageUrl("AllItems")}
            className={cn(
              "flex flex-col items-center gap-0.5 px-8 py-2 rounded-2xl transition-all",
              currentPageName === "AllItems"
                ? "text-white bg-gradient-to-r from-purple-500 to-blue-500 shadow-lg shadow-purple-500/25"
                : "text-gray-400 hover:text-purple-600"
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
