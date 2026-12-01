"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";

export interface CartProduct {
  id: string;
  name: string;
  weightKg: number;
  retailPriceUSD: number;
  category?: string;
  image?: string;
  retailUnit?: string;
}

export interface CartItem {
  product: CartProduct;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItemsCount: number;
  subtotalUSD: number;
  totalWeightKg: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: CartProduct, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "agro_export_cart_v1";

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  // Hydrate cart from localStorage on client mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch (error) {
      console.error("Failed to read cart from localStorage:", error);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist cart updates to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Failed to save cart to localStorage:", error);
    }
  }, [items, isHydrated]);

  const addToCart = useCallback((product: CartProduct, quantity = 1) => {
    if (quantity <= 0) return;

    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (entry) => entry.product.id === product.id
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          product,
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }

      return [...prev, { product, quantity }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) =>
        prev.filter((entry) => entry.product.id !== productId)
      );
      return;
    }

    setItems((prev) =>
      prev.map((entry) =>
        entry.product.id === productId ? { ...entry, quantity } : entry
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((entry) => entry.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error("Failed to clear cart from localStorage:", error);
    }
  }, []);

  const { totalItemsCount, subtotalUSD, totalWeightKg } = useMemo(() => {
    return items.reduce(
      (acc, { product, quantity }) => {
        acc.totalItemsCount += quantity;
        acc.subtotalUSD += product.retailPriceUSD * quantity;
        acc.totalWeightKg += product.weightKg * quantity;
        return acc;
      },
      { totalItemsCount: 0, subtotalUSD: 0, totalWeightKg: 0 }
    );
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      totalItemsCount,
      subtotalUSD,
      totalWeightKg,
      isOpen,
      openCart,
      closeCart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    }),
    [
      items,
      totalItemsCount,
      subtotalUSD,
      totalWeightKg,
      isOpen,
      openCart,
      closeCart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a <CartProvider>");
  }
  return context;
}
