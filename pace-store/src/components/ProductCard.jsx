import { Link } from 'react-router-dom';
import { ShoppingBag, Heart } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { fmtINR } from '../utils/gst';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const { settings } = useStore();
  const [wishlisted, setWishlisted] = useState(false);
  const [adding, setAdding] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    setAdding(true);
    add(product);
    setTimeout(() => setAdding(false), 800);
  };

  const discount = product.comparePrice > product.price
    ? Math.round((1 - product.price / product.comparePrice) * 100) : 0;

  return (
    <Link to={`/product/${product.id}`} className="product-card group block">
      <div className="relative aspect-[3/4] bg-[var(--surface)] rounded-xl overflow-hidden mb-3">
        {product.images?.[0]
          ? <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full flex items-center justify-center text-[var(--muted)]"><ShoppingBag size={40} strokeWidth={1} /></div>
        }
        {discount > 0 && <span className="absolute top-3 left-3 badge bg-[var(--accent)] text-white">{discount}% OFF</span>}
        {product.bestSeller && <span className="absolute top-3 right-10 badge bg-[var(--primary)] text-[var(--bg)]">Best Seller</span>}
        {product.isNew && <span className="absolute top-3 left-3 badge bg-green-500 text-white">New</span>}
        <button onClick={(e) => { e.preventDefault(); setWishlisted(!wishlisted); }}
          className="absolute top-3 right-3 p-2 bg-[var(--bg)] rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
          <Heart size={14} fill={wishlisted ? 'currentColor' : 'none'} className={wishlisted ? 'text-red-500' : ''} />
        </button>
        <button onClick={handleAdd}
          className="absolute bottom-3 left-3 right-3 btn btn-primary justify-center py-2 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
          {adding ? 'Added ✓' : 'Quick Add'}
        </button>
        {!product.inStock && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="text-white text-sm font-medium tracking-widest uppercase">Out of Stock</span>
          </div>
        )}
      </div>
      <div className="px-1">
        <p className="text-xs text-[var(--muted)] uppercase tracking-wider mb-1">{product.category}</p>
        <h3 className="font-serif text-lg font-light leading-tight mb-2">{product.name}</h3>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm">{fmtINR(product.price)}</span>
          {product.comparePrice > product.price && <span className="text-xs text-[var(--muted)] line-through">{fmtINR(product.comparePrice)}</span>}
        </div>
      </div>
    </Link>
  );
}
