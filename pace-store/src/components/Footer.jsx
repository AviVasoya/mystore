import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Instagram, Twitter, Facebook, Mail } from 'lucide-react';
export default function Footer() {
  const { settings } = useStore();
  return (
    <footer className="bg-[var(--primary)] text-[var(--bg)] mt-20">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div>
            <span className="font-serif text-2xl tracking-widest block mb-4">{settings.storeName}</span>
            <p className="text-sm opacity-60 leading-relaxed">{settings.tagline}</p>
            <div className="flex gap-4 mt-6 opacity-60">
              <Instagram size={18} className="cursor-pointer hover:opacity-100 transition-opacity" />
              <Twitter size={18} className="cursor-pointer hover:opacity-100 transition-opacity" />
              <Facebook size={18} className="cursor-pointer hover:opacity-100 transition-opacity" />
              <Mail size={18} className="cursor-pointer hover:opacity-100 transition-opacity" />
            </div>
          </div>
          <div>
            <h4 className="text-xs tracking-widest uppercase mb-5 opacity-40">Shop</h4>
            {['New Arrivals','Best Sellers','Collections','Sale'].map(l => <Link key={l} to="/products" className="block text-sm opacity-60 hover:opacity-100 mb-2 transition-opacity">{l}</Link>)}
          </div>
          <div>
            <h4 className="text-xs tracking-widest uppercase mb-5 opacity-40">Support</h4>
            {['Contact Us','Shipping Policy','Returns','Privacy Policy','Terms'].map(l => <Link key={l} to="#" className="block text-sm opacity-60 hover:opacity-100 mb-2 transition-opacity">{l}</Link>)}
          </div>
          <div>
            <h4 className="text-xs tracking-widest uppercase mb-5 opacity-40">Newsletter</h4>
            <p className="text-sm opacity-60 mb-4">Exclusive offers & new arrivals</p>
            <div className="flex gap-2">
              <input placeholder="Your email" className="flex-1 bg-white/10 border border-white/20 rounded px-3 py-2 text-sm text-white placeholder-white/40 outline-none focus:border-[var(--accent)]" />
              <button className="btn btn-sm bg-[var(--accent)] text-white border-0">Join</button>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs opacity-40">© {new Date().getFullYear()} {settings.storeName}. All rights reserved.</p>
          <p className="text-xs opacity-40">All products sold to adults 18+ only.</p>
        </div>
      </div>
    </footer>
  );
}
