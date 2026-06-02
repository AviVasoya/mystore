import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../firebase';
import { collection, query, limit, orderBy, getDocs, where } from 'firebase/firestore';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { ArrowRight, Shield, Truck, RefreshCw, Lock } from 'lucide-react';

export default function Home() {
  const { settings } = useStore();
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const fs = await getDocs(query(collection(db, 'products'), where('featured', '==', true), limit(4)));
        setFeatured(fs.docs.map(d => ({ id: d.id, ...d.data() })));
        const na = await getDocs(query(collection(db, 'products'), orderBy('createdAt', 'desc'), limit(8)));
        setNewArrivals(na.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch {}
    };
    load();
  }, []);

  const TRUSTS = [
    { icon: Shield, text: 'Discreet Packaging' },
    { icon: Lock, text: '100% Privacy' },
    { icon: Truck, text: 'Fast Delivery' },
    { icon: RefreshCw, text: 'Easy Returns' },
  ];

  return (
    <div className="page-enter">
      {/* Hero */}
      <section className="relative h-[85vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={settings.heroBg || 'https://images.unsplash.com/photo-1616671276441-2f2c277b8bf6?w=1600&q=80'} alt="hero" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
        </div>
        <div className="relative max-w-[1440px] mx-auto px-6 md:px-16 w-full">
          <div className="max-w-xl">
            <p className="text-[var(--accent)] text-xs tracking-[.3em] uppercase mb-5">New Collection</p>
            <h1 className="font-serif text-5xl md:text-7xl font-light text-white leading-tight mb-6">{settings.heroHeading}</h1>
            <p className="text-white/70 text-base md:text-lg mb-8 leading-relaxed">{settings.heroSubheading}</p>
            <div className="flex gap-4 flex-wrap">
              <Link to="/products" className="btn btn-accent text-sm tracking-widest uppercase">Shop Now <ArrowRight size={14} /></Link>
              <Link to="/products?cat=new" className="btn btn-outline border-white/40 text-white text-sm tracking-widest uppercase hover:bg-white/10">New Arrivals</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <div className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="max-w-[1440px] mx-auto px-6 py-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          {TRUSTS.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3 justify-center">
              <Icon size={20} className="text-[var(--accent)]" strokeWidth={1.5} />
              <span className="text-xs tracking-widest uppercase font-medium">{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-16">
        <h2 className="font-serif text-3xl md:text-4xl font-light text-center mb-12">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: 'Couples', img: 'https://images.unsplash.com/photo-1529111290557-82f6d5c6cf85?w=400', cat: 'couples' },
            { name: 'Personal', img: 'https://images.unsplash.com/photo-1526045612212-70caf35c14df?w=400', cat: 'personal' },
            { name: 'Accessories', img: 'https://images.unsplash.com/photo-1556760544-74068565f05c?w=400', cat: 'accessories' },
            { name: 'Wellness', img: 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=400', cat: 'wellness' },
          ].map(c => (
            <Link key={c.name} to={`/products?cat=${c.cat}`} className="relative aspect-[3/4] rounded-xl overflow-hidden group">
              <img src={c.img} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-4 left-4">
                <h3 className="text-white font-serif text-xl font-light">{c.name}</h3>
                <span className="text-white/60 text-xs tracking-wider flex items-center gap-1 mt-1">Explore <ArrowRight size={10} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-8">
          <div className="flex justify-between items-end mb-10">
            <h2 className="font-serif text-3xl md:text-4xl font-light">Featured</h2>
            <Link to="/products" className="text-xs tracking-widest uppercase text-[var(--accent)] hover:underline flex items-center gap-1">View All <ArrowRight size={12} /></Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">{featured.map(p => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}

      {/* Editorial Banner */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-12">
        <div className="relative rounded-2xl overflow-hidden h-64 md:h-96">
          <img src="https://images.unsplash.com/photo-1599751449128-eb7249c3d6b1?w=1200&q=80" alt="editorial" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-l from-black/80 via-black/30 to-transparent" />
          <div className="absolute right-8 md:right-16 top-1/2 -translate-y-1/2 text-right text-white">
            <p className="text-xs tracking-[.25em] uppercase text-[var(--accent)] mb-3">Privacy First</p>
            <h2 className="font-serif text-3xl md:text-5xl font-light mb-4">Discreet<br/>Delivery</h2>
            <p className="text-white/70 text-sm mb-6 max-w-xs ml-auto">All orders are packaged in plain, unmarked boxes. Your privacy is our priority.</p>
            <Link to="/products" className="btn btn-accent text-sm">Shop Now</Link>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-8">
          <div className="flex justify-between items-end mb-10">
            <h2 className="font-serif text-3xl md:text-4xl font-light">New Arrivals</h2>
            <Link to="/products?cat=new" className="text-xs tracking-widest uppercase text-[var(--accent)] hover:underline flex items-center gap-1">View All <ArrowRight size={12} /></Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">{newArrivals.map(p => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
    </div>
  );
}
