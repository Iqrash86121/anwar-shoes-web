import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";

const CartCtx = createContext(null);
const KEY = "anwar_cart_v1";
const lineKey = (i) => `${i.id}|${i.size}|${i.color}`;

function reducer(state, a) {
  switch (a.type) {
    case "add": {
      const k = lineKey(a.item);
      const found = state.find((i) => lineKey(i) === k);
      if (found) return state.map((i) => (lineKey(i) === k ? { ...i, max: a.item.max, qty: Math.min(i.qty + a.item.qty, a.item.max) } : i));
      return [...state, a.item];
    }
    case "qty":
      return state.map((i) => (lineKey(i) === a.key ? { ...i, qty: Math.max(1, Math.min(a.qty, i.max)) } : i));
    case "remove": return state.filter((i) => lineKey(i) !== a.key);
    case "clear": return [];
    default: return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, [], () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  });
  const [open, setOpen] = useState(false);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage off */ } }, [items]);
  const value = useMemo(() => ({
    items, dispatch, lineKey, open, setOpen,
    count: items.reduce((s, i) => s + i.qty, 0),
    total: items.reduce((s, i) => s + i.qty * i.price, 0),
  }), [items, open]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
export const useCart = () => useContext(CartCtx);
