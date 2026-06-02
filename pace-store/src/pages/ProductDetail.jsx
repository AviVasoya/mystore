import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { fmtINR, calcGST } from '../utils/gst';
import { ShoppingBag, ChevronLeft, Shield, Truck, Lock, ZoomIn } from 'lucide-react';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const { settings } = useStore();

  useEffect(() => {
    const load = async () => {
      const snap = await getDoc(doc(db, 'products', id));
      if (snap.exists()) { const p = { id: snap.id, ...snap.data() }; setProduct(p); if (p.variants?.[0]) setSelectedVariant(p.variants[0]); }
      setLoading(false);
    };
    load();
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" /></div>;
  if (!product) return <div className="text-center py-20">Product not found</div>;

  const { gst, total } = calcGST(product.price, settings.gstRate, settings.gstEnabled);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-10 page-enter">
      <Link to="/products" className="inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--accent)] mb-8 transition-colors"><ChevronLeft size={14} />Back to Products</Link>

      <div className="grid md:grid-cols-2 gap-10 md:gap-16">
        {/* Images */}
        <div>
          <div className="aspect-square bg-[var(--surface)] rounded-2xl overflow-hidden mb-3 relative group">
            {product.images?.[selectedImg] && <img src={product.images[selectedImg]} alt={product.name} className="w-full h-full object-cover" />}
            <button className="absolute top-4 right-4 p-2 bg-white/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><ZoomIn size={16} /></button>
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImg(i)} className={`w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-colors ${i === selectedImg ? 'border-[var(--accent)]' : 'border-transparent'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <p className="text-xs tracking-widest uppercase text-[var(--muted)] mb-2">{product.category}</p>
          <h1 className="font-serif text-3xl md:text-4xl font-light mb-3">{product.name}</h1>
          <div className="flex items-center gap-3 mb-5">
            <span className="text-2xl font-semibold">{fmtINR(product.price)}</span>
            {product.comparePrice > product.price && <span className="text-[var(--muted)] line-through">{fmtINR(product.comparePrice)}</span>}
            {settings.gstEnabled && <span className="text-xs text-[var(--muted)]">incl. GST {fmtINR(gst)}</span>}
          </div>

          {product.variants?.length > 0 && (
            <div className="mb-5">
              <label className="text-xs tracking-widest uppercase text-[var(--muted)] block mb-3">Select Variant</label>
              <div className="flex gap-2 flex-wrap">
                {product.variants.map(v => (
                  <button key={v} onClick={() => setSelectedVariant(v)}
                    className={`px-4 py-2 text-sm border rounded-lg transition-all ${selectedVariant === v ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border)] hover:border-[var(--accent)]'}`}>{v}</button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 mb-6">
            <label className="text-xs tracking-widest uppercase text-[var(--muted)]">Qty</label>
            <div className="flex items-center border border-[var(--border)] rounded-lg">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2 hover:bg-[var(--surface)] transition-colors">−</button>
              <span className="px-4 py-2 text-sm font-medium">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="px-3 py-2 hover:bg-[var(--surface)] transition-colors">+</button>
            </div>
            {product.stock > 0 && <span className="text-xs text-[var(--muted)]">{product.stock} left</span>}
          </div>

          {product.inStock !== false ? (
            <button onClick={() => add(product, qty, selectedVariant)} className="btn btn-primary text-base py-3 justify-center mb-3">
              <ShoppingBag size={18} /> Add to Cart — {fmtINR(product.price * qty)}
            </button>
          ) : (
            <button disabled className="btn bg-[var(--border)] text-[var(--muted)] cursor-not-allowed py-3 justify-center mb-3">Out of Stock</button>
          )}

          <div className="card p-4 mb-6">
            <div className="grid grid-cols-3 gap-3 text-center">
              {[{ icon: Shield, t: 'Discreet' }, { icon: Lock, t: 'Private' }, { icon: Truck, t: 'Fast Ship' }].map(({ icon: Icon, t }) => (
                <div key={t} className="flex flex-col items-center gap-1"><Icon size={16} className="text-[var(--accent)]" strokeWidth={1.5} /><span className="text-xs text-[var(--muted)]">{t}</span></div>
              ))}
            </div>
          </div>

          {product.description && (
            <div>
              <h3 className="font-medium text-sm tracking-widest uppercase mb-3">Description</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">{product.description}</p>
            </div>
          )}

          {product.specs && (
            <div className="mt-5">
              <h3 className="font-medium text-sm tracking-widest uppercase mb-3">Specifications</h3>
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="flex justify-between py-2 border-b border-[var(--border)] text-sm">
                  <span className="text-[var(--muted)]">{k}</span><span>{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
