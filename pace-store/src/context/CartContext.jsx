import { createContext, useContext, useState, useEffect } from 'react';
const CartContext = createContext();
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch { return []; }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => { localStorage.setItem('cart', JSON.stringify(items)); }, [items]);

  const add = (product, qty = 1, variant = null) => {
    setItems(prev => {
      const key = variant ? `${product.id}_${variant}` : product.id;
      const ex = prev.find(i => i.key === key);
      if (ex) return prev.map(i => i.key === key ? { ...i, qty: i.qty + qty } : i);
      return [...prev, { key, product, qty, variant }];
    });
    setIsOpen(true);
  };

  const remove = (key) => setItems(p => p.filter(i => i.key !== key));
  const update = (key, qty) => {
    if (qty <= 0) return remove(key);
    setItems(p => p.map(i => i.key === key ? { ...i, qty } : i));
  };
  const clear = () => setItems([]);
  const total = items.reduce((s, i) => s + (i.product.price * i.qty), 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  return (
    <CartContext.Provider value={{ items, add, remove, update, clear, total, count, isOpen, setIsOpen }}>
      {children}
    </CartContext.Provider>
  );
}
export const useCart = () => useContext(CartContext);
