import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { db } from '../firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import ProductCard from '../components/ProductCard';
import { SlidersHorizontal, X } from 'lucide-react';

const CATS = ['All','couples','personal','accessories','wellness','new'];
const SORTS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Best Sellers', value: 'bestseller' },
];

export default function ProductList() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sort, setSort] = useState('newest');
  const [priceRange, setPriceRange] = useState([0, 10000]);

  const cat = params.get('cat') || 'All';
  const q = params.get('q') || '';

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const snap = await getDocs(query(collection(db, 'products'), orderBy('createdAt', 'desc')));
        let data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        if (cat && cat !== 'All') data = data.filter(p => p.category === cat || (cat === 'new' && p.isNew));
        if (q) data = data.filter(p => p.name?.toLowerCase().includes(q.toLowerCase()) || p.description?.toLowerCase().includes(q.toLowerCase()));
        data = data.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
        if (sort === 'price_asc') data.sort((a, b) => a.price - b.price);
        else if (sort === 'price_desc') data.sort((a, b) => b.price - a.price);
        else if (sort === 'bestseller') data.sort((a, b) => (b.sold || 0) - (a.sold || 0));
        setProducts(data);
      } catch { setProducts([]); }
      setLoading(false);
    };
    load();
  }, [cat, q, sort, priceRange]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-10 page-enter">
      <div className="mb-8">
        <h1 className="font-serif text-4xl font-light mb-2">{q ? `Search: "${q}"` : cat === 'All' ? 'All Products' : cat.charAt(0).toUpperCase() + cat.slice(1)}</h1>
        <p className="text-[var(--muted)] text-sm">{products.length} products</p>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 flex-wrap mb-6">
        {CATS.map(c => (
          <button key={c} onClick={() => setParams(c === 'All' ? {} : { cat: c })}
            className={`btn btn-sm ${cat === c || (c === 'All' && !params.get('cat')) ? 'btn-primary' : 'btn-outline'}`}>
            {c.charAt(0).toUpperCase() + c.slice(1)}
          </button>
        ))}
      </div>

      <div className="flex gap-8">
        {/* Filters Sidebar */}
        <div className={`${filterOpen ? 'block' : 'hidden'} md:block w-56 flex-shrink-0`}>
          <div className="card p-5 sticky top-24">
            <h3 className="font-medium text-sm tracking-widest uppercase mb-5">Filters</h3>
            <div className="mb-5">
              <label className="text-xs text-[var(--muted)] uppercase tracking-wider block mb-3">Sort By</label>
              {SORTS.map(s => (
                <label key={s.value} className="flex items-center gap-2 mb-2 cursor-pointer">
                  <input type="radio" name="sort" value={s.value} checked={sort === s.value} onChange={e => setSort(e.target.value)} className="accent-[var(--accent)]" />
                  <span className="text-sm">{s.label}</span>
                </label>
              ))}
            </div>
            <div>
              <label className="text-xs text-[var(--muted)] uppercase tracking-wider block mb-3">Max Price: ₹{priceRange[1].toLocaleString()}</label>
              <input type="range" min={0} max={10000} step={100} value={priceRange[1]} onChange={e => setPriceRange([0, +e.target.value])} className="w-full accent-[var(--accent)]" />
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="flex-1">
          <div className="flex justify-between items-center mb-5 md:hidden">
            <button onClick={() => setFilterOpen(!filterOpen)} className="btn btn-outline btn-sm"><SlidersHorizontal size={14} /> Filters</button>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => <div key={i} className="aspect-[3/4] bg-[var(--surface)] rounded-xl animate-pulse" />)}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 text-[var(--muted)]">
              <p className="text-lg mb-2">No products found</p>
              <p className="text-sm">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5 md:gap-6">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
