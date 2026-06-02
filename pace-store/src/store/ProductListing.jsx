import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useProducts } from '../hooks/useFirestore';
import { useStore } from '../contexts/StoreContext';
import { useCart } from '../contexts/CartContext';
import { SlidersHorizontal, X, Star, ShoppingBag, Heart } from 'lucide-react';

const SORT_OPTIONS = [
  { label: 'Featured', value: 'featured' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Best Rated', value: 'rating' },
];

function ProductCard({ product }) {
  const { addItem } = useCart();
  const { config } = useStore();
  const sym = config.currencySymbol || '₹';
  const [wished, setWished] = useState(false);
  const discount = product.comparePrice ? Math.round((1 - product.price / product.comparePrice) * 100) : null;

  return (
    <div className="group">
      <Link to={`/products/${product.id}`} className="block">
        <div className="relative overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800 aspect-[3/4] mb-3">
          {product.images?.[0]
            ? <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"/>
            : <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl">📦</div>
          }
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.label && <span className="px-2 py-0.5 bg-gray-900 dark:bg-amber-500 text-white dark:text-gray-900 text-[10px] font-bold tracking-widest uppercase rounded">{product.label}</span>}
            {discount && <span className="px-2 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded">-{discount}%</span>}
          </div>
          <button onClick={(e) => { e.preventDefault(); setWished(w => !w); }} className="absolute top-3 right-3 w-8 h-8 bg-white dark:bg-gray-900 rounded-full flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition-opacity">
            <Heart size={14} className={wished ? 'fill-red-500 text-red-500' : 'text-gray-400'}/>
          </button>
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button onClick={(e) => { e.preventDefault(); addItem(product); }} className="w-full bg-white dark:bg-gray-900 text-gray-900 dark:text-white py-2.5 text-xs font-bold tracking-widest uppercase rounded-xl hover:bg-gray-900 hover:text-white dark:hover:bg-white dark:hover:text-gray-900 transition-colors flex items-center justify-center gap-2">
              <ShoppingBag size={12}/> Quick Add
            </button>
          </div>
        </div>
        <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">{product.category}</p>
        <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">{product.name}</p>
        {product.rating > 0 && (
          <div className="flex items-center gap-1 mt-0.5">
            {[...Array(5)].map((_, i) => <Star key={i} size={9} className={i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200 dark:text-gray-700'}/>)}
            <span className="text-xs text-gray-400 ml-1">({product.reviews || 0})</span>
          </div>
        )}
        <div className="flex items-center gap-2 mt-1">
          <span className="font-bold text-sm">{sym}{product.price?.toLocaleString('en-IN')}</span>
          {product.comparePrice && <span className="text-xs text-gray-400 line-through">{sym}{product.comparePrice}</span>}
        </div>
      </Link>
    </div>
  );
}

export default function ProductListing() {
  const { config } = useStore();
  const [searchParams] = useSearchParams();
  const { data: products, loading } = useProducts();
  const [sort, setSort] = useState('featured');
  const [showFilters, setShowFilters] = useState(false);
  const [priceMax, setPriceMax] = useState(10000);
  const [selectedCats, setSelectedCats] = useState([]);

  const q = searchParams.get('q') || '';
  const catParam = searchParams.get('cat') || '';
  const saleParam = searchParams.get('sale') || '';

  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

  const filtered = useMemo(() => {
    let list = [...products];
    if (q) list = list.filter(p => p.name?.toLowerCase().includes(q.toLowerCase()) || p.description?.toLowerCase().includes(q.toLowerCase()) || p.tags?.some(t => t.toLowerCase().includes(q.toLowerCase())));
    if (catParam) list = list.filter(p => p.category === catParam);
    if (saleParam) list = list.filter(p => p.comparePrice && p.comparePrice > p.price);
    if (selectedCats.length) list = list.filter(p => selectedCats.includes(p.category));
    list = list.filter(p => (p.price || 0) <= priceMax);
    switch (sort) {
      case 'price_asc': return list.sort((a, b) => (a.price || 0) - (b.price || 0));
      case 'price_desc': return list.sort((a, b) => (b.price || 0) - (a.price || 0));
      case 'rating': return list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      default: return list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }
  }, [products, q, catParam, saleParam, sort, selectedCats, priceMax]);

  const toggleCat = (c) => setSelectedCats(s => s.includes(c) ? s.filter(x => x !== c) : [...s, c]);

  const Filters = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs tracking-widest uppercase font-semibold mb-3">Categories</h3>
        {categories.length === 0 ? <p className="text-sm text-gray-400">No categories yet</p> : categories.map(c => (
          <label key={c} className="flex items-center gap-2 mb-2 cursor-pointer">
            <input type="checkbox" checked={selectedCats.includes(c)} onChange={() => toggleCat(c)} className="rounded"/>
            <span className="text-sm text-gray-600 dark:text-gray-400">{c}</span>
          </label>
        ))}
      </div>
      <div>
        <h3 className="text-xs tracking-widest uppercase font-semibold mb-3">Max Price: {config.currencySymbol || '₹'}{priceMax.toLocaleString('en-IN')}</h3>
        <input type="range" min={0} max={10000} step={100} value={priceMax} onChange={e => setPriceMax(parseInt(e.target.value))} className="w-full accent-gray-900"/>
      </div>
      {(selectedCats.length > 0) && (
        <button onClick={() => { setSelectedCats([]); setPriceMax(10000); }} className="text-xs text-red-500 hover:text-red-700 underline">Clear Filters</button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="font-serif text-4xl font-light">
          {q ? `Search: "${q}"` : saleParam ? 'Sale' : catParam || 'All Products'}
        </h1>
        <p className="text-gray-400 mt-1 text-sm">{loading ? 'Loading...' : `${filtered.length} products`}</p>
      </div>

      <div className="flex gap-8">
        <aside className="hidden lg:block w-52 flex-shrink-0"><Filters/></aside>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-6 gap-3">
            <button onClick={() => setShowFilters(true)} className="lg:hidden flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-full text-sm">
              <SlidersHorizontal size={14}/> Filters
            </button>
            <div className="ml-auto flex items-center gap-2">
              <select className="input py-1.5 text-sm w-44" value={sort} onChange={e => setSort(e.target.value)}>
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => <div key={i} className="aspect-[3/4] bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse"/>)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <ShoppingBag size={48} className="mx-auto mb-4 opacity-30"/>
              <p className="font-medium">{products.length === 0 ? 'No products added yet.' : 'No products match your filters.'}</p>
              {products.length > 0 && <button onClick={() => { setSelectedCats([]); setPriceMax(10000); }} className="mt-3 text-sm underline">Clear filters</button>}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {filtered.map(p => <ProductCard key={p.id} product={p}/>)}
            </div>
          )}
        </div>
      </div>

      {showFilters && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowFilters(false)}/>
          <div className="absolute right-0 top-0 h-full w-72 bg-white dark:bg-gray-900 p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold">Filters</h2>
              <button onClick={() => setShowFilters(false)}><X size={18}/></button>
            </div>
            <Filters/>
            <button onClick={() => setShowFilters(false)} className="btn-primary w-full rounded-xl mt-6">Apply Filters</button>
          </div>
        </div>
      )}
    </div>
  );
}
