"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type BuyerMode = "retail" | "wholesale";
type Currency = "USD" | "GBP" | "EUR" | "NGN";

interface BuyerModeContextType {
  mode: BuyerMode;
  setMode: (mode: BuyerMode) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
}

const BuyerModeContext = createContext<BuyerModeContextType | undefined>(undefined);

export function BuyerModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<BuyerMode>("retail");
  const [currency, setCurrencyState] = useState<Currency>("USD");

  // Load saved preferences when the page mounts
  useEffect(() => {
    const savedMode = localStorage.getItem("agro_buyer_mode") as BuyerMode;
    const savedCurrency = localStorage.getItem("agro_currency") as Currency;
    if (savedMode) setModeState(savedMode);
    if (savedCurrency) setCurrencyState(savedCurrency);
  }, []);

  const setMode = (newMode: BuyerMode) => {
    setModeState(newMode);
    localStorage.setItem("agro_buyer_mode", newMode);
  };

  const setCurrency = (newCurrency: Currency) => {
    setCurrencyState(newCurrency);
    localStorage.setItem("agro_currency", newCurrency);
  };

  return (
    <BuyerModeContext.Provider value={{ mode, setMode, currency, setCurrency }}>
      {children}
    </BuyerModeContext.Provider>
  );
}


export function useBuyerMode() {
  const context = useContext(BuyerModeContext);
  if (!context) {
    throw new Error("useBuyerMode must be used within a BuyerModeProvider");
  }
  return context;
}
