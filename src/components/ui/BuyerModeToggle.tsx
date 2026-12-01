"use client";

import { useBuyerMode } from "@/context/BuyerModeContext";

export default function BuyerModeToggle() {
  const { mode, setMode } = useBuyerMode();

  return (
    <div className="inline-flex items-center bg-stone-100 p-0.5 sm:p-1 rounded-full border border-stone-200 shrink-0">
      <button
        type="button"
        onClick={() => setMode("retail")}
        className={`px-2 sm:px-4 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
          mode === "retail"
            ? "bg-green-700 text-white shadow-sm"
            : "text-stone-600 hover:text-stone-900"
        }`}
      >
        <span className="sm:hidden">Retail</span>
        <span className="hidden sm:inline">Retail Shop</span>
      </button>
      <button
        type="button"
        onClick={() => setMode("wholesale")}
        className={`px-2 sm:px-4 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
          mode === "wholesale"
            ? "bg-amber-600 text-white shadow-sm"
            : "text-stone-600 hover:text-stone-900"
        }`}
      >
        <span className="sm:hidden">Wholesale</span>
        <span className="hidden sm:inline">Wholesale / Export</span>
      </button>
    </div>
  );
}
