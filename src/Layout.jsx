import React from "react";

// Calm, neutral shell: warm off-white background, no gradients or glows.
// The Items/Stores toggle on the main page replaces the old bottom nav,
// so there's only one way to switch views and nothing competing for
// attention.
export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-800">
      <style>{`
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          background: #FAF9F6;
        }
      `}</style>

      {children}

      <footer className="max-w-2xl mx-auto px-4 pb-10 pt-4 text-center">
        <p className="text-xs text-stone-400">
          © {new Date().getFullYear()} Casey Goldstein. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
