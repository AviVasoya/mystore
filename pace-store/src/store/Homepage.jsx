import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../contexts/StoreContext';
import { useCart } from '../contexts/CartContext';
import { useCollection } from '../hooks/useFirestore';
import { ArrowRight, Star, ShoppingBag, Heart } from 'lucide-react';

export function ProductCard({ product }) {
  const { addItem } = useCart();
  const { config } = useStore();
  const navigate = useNavigate();
  const sym = config.currencySymbol || '₹';
  const [wished, setWished] = useState(false);
  const discount = product.comparePrice ? Math.round((1 - product.price / product.comparePrice) * 100) : null;

  return (
    <div className="group">
      <div className="relative overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800 aspect-[3/4] mb-3 cursor-pointer"
        onClick={() => navigate(`/products/${product.id}`)}>
        {product.images?.[0]
          ? <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"/>
          : <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl">📦</div>
        }
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.label && <span className="px-2 py-0.5 bg-gray-900 dark:bg-amber-500 text-white dark:text-gray-900 text-[10px] font-bold tracking-widest uppercase rounded">{product.label}</span>}
          {discount && <span className="px-2 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded">-{discount}%</span>}
        </div>
        <button onClick={e => { e.stopPropagation(); setWished(w => !w); }}
          className="absolute top-3 right-3 w-8 h-8 bg-white dark:bg-gray-900 rounded-full flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition-opacity">
          <Heart size={14} className={wished ? 'fill-red-500 text-red-500' : 'text-gray-400'}/>
        </button>
        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button onClick={e => { e.stopPropagation(); addItem(product); }}
            className="w-full bg-white dark:bg-gray-900 text-gray-900 dark:text-white py-2.5 text-xs font-bold tracking-widest uppercase rounded-xl hover:bg-gray-900 hover:text-white dark:hover:bg-white dark:hover:text-gray-900 transition-colors flex items-center justify-center gap-2">
            <ShoppingBag size={12}/> Quick Add
          </button>
        </div>
      </div>
      <Link to={`/products/${product.id}`} className="block">
        <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">{product.category}</p>
        <p className="font-medium text-gray-900 dark:text-white hover:underline line-clamp-1 text-sm">{product.name}</p>
        {product.rating > 0 && (
          <div className="flex items-center gap-0.5 mt-0.5">
            {[...Array(5)].map((_, i) => <Star key={i} size={10} className={i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200 dark:text-gray-700'}/>)}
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

function CategorySection({ categoryName, products, sym }) {
  const catProducts = products.filter(p => p.category === categoryName).slice(0, 8);
  if (catProducts.length === 0) return null;
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="text-xs tracking-[.3em] uppercase text-gray-400 mb-1">Collection</p>
          <h2 className="font-serif text-4xl font-light">{categoryName}</h2>
        </div>
        <Link to={`/products?cat=${encodeURIComponent(categoryName)}`}
          className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center gap-1 border-b border-gray-300 dark:border-gray-600 pb-0.5">
          View All <ArrowRight size={14}/>
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {catProducts.map(p => <ProductCard key={p.id} product={p}/>)}
      </div>
    </section>
  );
}

export default function Homepage() {
  const { config } = useStore();
  const { data: allProducts, loading } = useCollection('products', []);
  const featured = allProducts.filter(p => p.featured).slice(0, 4);
  const categories = config.categories || ['Men', 'Women'];
  const sym = config.currencySymbol || '₹';

  return (
    <div className="pb-20 lg:pb-0">
      {/* Hero */}
      <section className="relative h-[85vh] min-h-[500px] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gray-900">
          {config.heroBanner
            ? <img src={config.heroBanner} alt="hero" className="w-full h-full object-cover opacity-60"/>
            : <div className="w-full h-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"/>
          }
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <div className="max-w-xl">
            <p className="text-amber-400 text-xs tracking-[.4em] uppercase mb-4">New Season</p>
            <h1 className="font-serif text-5xl sm:text-7xl text-white font-light leading-none mb-6">{config.heroTitle || 'New Arrivals'}</h1>
            <p className="text-gray-300 text-lg mb-8">{config.heroSubtitle || 'Explore the latest collection'}</p>
            <Link to="/products" className="btn-primary rounded-none inline-flex items-center gap-2">Shop Now <ArrowRight size={14}/></Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {(loading || featured.length > 0) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs tracking-[.3em] uppercase text-gray-400 mb-2">Handpicked</p>
              <h2 className="font-serif text-4xl font-light">Featured</h2>
            </div>
            <Link to="/products" className="text-sm font-medium text-gray-500 hover:text-gray-900 dark:hover:text-white flex items-center gap-1">
              View All <ArrowRight size={14}/>
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => <div key={i} className="aspect-[3/4] bg-gray-100 dark:bg-gray-800 rounded-2xl animate-pulse"/>)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {featured.map(p => <ProductCard key={p.id} product={p}/>)}
            </div>
          )}
        </section>
      )}

      {/* Divider */}
      {categories.length > 0 && <div className="border-t border-gray-100 dark:border-gray-800"/>}

      {/* Category Sections */}
      {!loading && categories.map((cat, i) => (
        <div key={cat}>
          <CategorySection categoryName={cat} products={allProducts} sym={sym}/>
          {i < categories.length - 1 && <div className="border-t border-gray-100 dark:border-gray-800 mx-4 sm:mx-6"/>}
        </div>
      ))}

      {/* Empty state */}
      {!loading && allProducts.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <ShoppingBag size={48} className="mx-auto mb-4 opacity-30"/>
          <p>No products yet. Add products from the Admin Panel.</p>
        </div>
      )}

      {/* Benefits */}
      <section className="bg-gray-50 dark:bg-gray-900 py-10 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 text-center">
            {[
              { icon: '🔒', title: 'Privacy & Security', text: 'Your privacy is our priority' },
              { icon: '📦', title: 'Discreet Packaging', text: 'Plain brown boxes, no labels' },
              { icon: '💳', title: 'Secure Payment', text: 'Encrypted & safe checkout' },
            ].map((b, i) => (
              <div key={i}>
                <div className="text-3xl mb-3">{b.icon}</div>
                <div className="font-semibold text-sm mb-1">{b.title}</div>
                <div className="text-xs text-gray-400">{b.text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="max-w-xl mx-auto px-4 sm:px-6 py-14 text-center">
        <h2 className="font-serif text-3xl font-light mb-3">Stay Updated</h2>
        <p className="text-gray-500 text-sm mb-6">Get exclusive offers and new arrivals in your inbox.</p>
        <form className="flex gap-2" onSubmit={e => { e.preventDefault(); alert('Subscribed!'); }}>
          <input className="input flex-1 rounded-full" type="email" placeholder="your@email.com" required/>
          <button type="submit" className="btn-primary rounded-full px-5 whitespace-nowrap">Subscribe</button>
        </form>
      </section>
    </div>
  );
}
