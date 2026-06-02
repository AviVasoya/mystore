import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { fmtINR, calcGST } from '../utils/gst';

export default function CartDrawer() {
  const { items, remove, update, total, count, isOpen, setIsOpen } = useCart();
  const { settings } = useStore();
  const { gst, total: grandTotal } = calcGST(total + (total < settings.freeShippingAbove ? settings.shippingCharge : 0), settings.gstRate, settings.gstEnabled);
  const shipping = total >= settings.freeShippingAbove ? 0 : settings.shippingCharge;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex">
      <div className="flex-1 bg-black/50" onClick={() => setIsOpen(false)} />
      <div className="w-full max-w-sm bg-[var(--bg)] flex flex-col h-full shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <span className="font-serif text-xl font-light">Cart ({count})</span>
          <button onClick={() => setIsOpen(false)}><X size={20} /></button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-[var(--muted)]">
            <ShoppingBag size={48} strokeWidth={1} />
            <p className="text-sm">Your cart is empty</p>
            <button onClick={() => setIsOpen(false)} className="btn btn-primary btn-sm">Continue Shopping</button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {items.map(item => (
                <div key={item.key} className="flex gap-3">
                  <div className="w-20 h-20 bg-[var(--surface)] rounded-lg overflow-hidden flex-shrink-0">
                    {item.product.images?.[0] && <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.product.name}</p>
                    {item.variant && <p className="text-xs text-[var(--muted)]">{item.variant}</p>}
                    <p className="text-sm text-[var(--accent)] font-semibold mt-1">{fmtINR(item.product.price)}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => update(item.key, item.qty - 1)} className="w-6 h-6 border border-[var(--border)] rounded flex items-center justify-center hover:bg-[var(--surface)]"><Minus size={10} /></button>
                      <span className="text-sm w-6 text-center">{item.qty}</span>
                      <button onClick={() => update(item.key, item.qty + 1)} className="w-6 h-6 border border-[var(--border)] rounded flex items-center justify-center hover:bg-[var(--surface)]"><Plus size={10} /></button>
                      <button onClick={() => remove(item.key)} className="ml-auto text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[var(--border)] px-5 py-4 space-y-2">
              <div className="flex justify-between text-sm"><span className="text-[var(--muted)]">Subtotal</span><span>{fmtINR(total)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-[var(--muted)]">Shipping</span><span>{shipping === 0 ? <span className="text-green-500">FREE</span> : fmtINR(shipping)}</span></div>
              {settings.gstEnabled && <div className="flex justify-between text-sm"><span className="text-[var(--muted)]">GST ({settings.gstRate}%)</span><span>{fmtINR(gst)}</span></div>}
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-[var(--border)]"><span>Total</span><span>{fmtINR(grandTotal)}</span></div>
              {total < settings.freeShippingAbove && (
                <p className="text-xs text-[var(--muted)] text-center">Add {fmtINR(settings.freeShippingAbove - total)} more for free shipping</p>
              )}
              <Link to="/checkout" onClick={() => setIsOpen(false)} className="btn btn-primary w-full justify-center mt-2">Checkout</Link>
              <button onClick={() => setIsOpen(false)} className="btn btn-outline w-full justify-center">Continue Shopping</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
