"use client";

import { useBuyerMode } from "@/context/BuyerModeContext";

type Currency = "USD" | "GBP" | "EUR" | "NGN";

const CURRENCIES: { code: Currency; symbol: string; label: string }[] = [
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "GBP", symbol: "£", label: "GBP (£)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "NGN", symbol: "₦", label: "NGN (₦)" },
];

export default function CurrencySwitcher() {
  const { currency, setCurrency } = useBuyerMode();

  return (
    <div className="relative inline-block shrink-0">
      <label htmlFor="currency-select" className="sr-only">
        Select Currency
      </label>
      <select
        id="currency-select"
        value={currency}
        onChange={(e) => setCurrency(e.target.value as Currency)}
        className="appearance-none bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs sm:text-sm font-semibold py-1 sm:py-1.5 pl-2 sm:pl-3 pr-6 sm:pr-8 rounded-lg border border-stone-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-green-700 transition"
      >
        {CURRENCIES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.label}
          </option>
        ))}
      </select>

      {/* Custom Dropdown Arrow */}
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1.5 sm:px-2 text-stone-600">
        <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" viewBox="0 0 20 20">
          <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
        </svg>
      </div>
    </div>
  );
}
