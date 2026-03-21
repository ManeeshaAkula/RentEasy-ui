import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartCtx = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("renteasy_cart") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("renteasy_cart", JSON.stringify(items));
  }, [items]);

  const getQtyInCart = (id) => {
    const it = items.find((x) => String(x.id) === String(id));
    return it ? Number(it.qty) || 0 : 0;
  };

  const add = (product, qty = 1) => {
    const addQty = Math.max(1, Number(qty) || 1);

    setItems((prev) => {
      const i = prev.findIndex((x) => String(x.id) === String(product.id));
      if (i >= 0) {
        const next = [...prev];
        next[i] = {
          ...next[i],
          qty: Math.min(9999, (Number(next[i].qty) || 0) + addQty),
        };
        return next;
      }

      return [
        ...prev,
        {
          id: product.id,
          title: product.title,
          image_url: product.image_url,
          price_per_day: Number(product.price_per_day) || 0,
          qty: addQty,
          deposit: Number(product.deposit || 0),
        },
      ];
    });
  };

  const setQty = (id, qty) =>
    setItems((prev) =>
      prev.map((x) =>
        String(x.id) === String(id)
          ? { ...x, qty: Math.max(1, Math.min(9999, Number(qty) || 1)) }
          : x
      )
    );

  const remove = (id) => setItems((prev) => prev.filter((x) => String(x.id) !== String(id)));
  const clear = () => setItems([]);

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (s, it) => s + (Number(it.price_per_day) || 0) * (Number(it.qty) || 0),
      0
    );
    const deposit = items.reduce(
      (s, it) => s + (Number(it.deposit) || 0) * (Number(it.qty) || 0),
      0
    );
    const total = subtotal + deposit;
    return { subtotal, deposit, total };
  }, [items]);

  const value = useMemo(
    () => ({ items, add, setQty, remove, clear, totals, getQtyInCart }),
    [items, totals]
  );

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
