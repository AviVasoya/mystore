import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Search, User, Menu, X, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import ThemeToggle from './ThemeToggle';

const NAV_LINKS = [
  { label: 'New Arrivals', path: '/products?cat=new' },
  { label: 'Shop All', path: '/products', sub: [
    { label: 'Couples', path: '/products?cat=couples' },
    { label: 'Personal', path: '/products?cat=personal' },
    { label: 'Accessories', path: '/products?cat=accessories' },
    { label: 'Wellness', path: '/products?cat=wellness' },
  ]},
  { label: 'Collections', path: '/products?cat=collections' },
  { label: 'About', path: '/about' },
];

export default function Navbar() {
  const { count, setIsOpen } = useCart();
  const { user, isAdmin } = useAuth();
  const { settings } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (q.trim()) { navigate(`/products?q=${encodeURIComponent(q)}`); setSearchOpen(false); setQ(''); }
  };

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-[var(--primary)] text-[var(--bg)] h-9 overflow-hidden flex items-center">
        <div className="flex marquee-track whitespace-nowrap">
          {[...settings.announcements, ...settings.announcements].map((a, i) => (
            <span key={i} className="px-12 text-xs tracking-widest uppercase">{a}</span>
          ))}
        </div>
      </div>

      {/* Main Nav */}
      <nav className="sticky top-0 z-50 bg-[var(--bg)] border-b border-[var(--border)]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            {settings.logo ? (
              <img src={settings.logo} alt={settings.storeName} className="h-10 w-auto object-contain" />
            ) : (
              <span className="font-serif text-2xl font-light tracking-[.3em] uppercase">{settings.storeName}</span>
            )}
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(link => (
              <div key={link.label} className="relative group"
                onMouseEnter={() => setMegaOpen(link.label)}
                onMouseLeave={() => setMegaOpen(null)}>
                <Link to={link.path} className="flex items-center gap-1 text-xs tracking-widest uppercase font-medium hover:text-[var(--accent)] transition-colors">
                  {link.label}{link.sub && <ChevronDown size={12} />}
                </Link>
                {link.sub && megaOpen === link.label && (
                  <div className="absolute top-full left-0 mt-2 bg-[var(--bg)] border border-[var(--border)] rounded-lg shadow-xl min-w-[180px] py-2 z-50">
                    {link.sub.map(s => (
                      <Link key={s.label} to={s.path} className="block px-5 py-2 text-xs tracking-wider hover:bg-[var(--surface)] hover:text-[var(--accent)] transition-colors">
                        {s.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button onClick={() => setSearchOpen(!searchOpen)} className="p-2 hover:text-[var(--accent)] transition-colors"><Search size={18} /></button>
            <ThemeToggle />
            <Link to={user ? '/profile' : '/login'} className="p-2 hover:text-[var(--accent)] transition-colors">
              <User size={18} />
            </Link>
            {isAdmin && (
              <Link to="/admin" className="hidden md:flex btn btn-sm btn-accent">Admin</Link>
            )}
            <button onClick={() => setIsOpen(true)} className="p-2 hover:text-[var(--accent)] transition-colors relative">
              <ShoppingBag size={18} />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 bg-[var(--accent)] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{count}</span>
              )}
            </button>
            <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {searchOpen && (
          <div className="border-t border-[var(--border)] px-4 md:px-8 py-3">
            <form onSubmit={handleSearch} className="max-w-xl mx-auto flex gap-2">
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search products..." className="input-base" autoFocus />
              <button type="submit" className="btn btn-primary">Search</button>
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[var(--border)] bg-[var(--bg)] pb-4">
            {NAV_LINKS.map(link => (
              <div key={link.label}>
                <Link to={link.path} onClick={() => setMobileOpen(false)} className="block px-6 py-3 text-xs tracking-widest uppercase font-medium hover:text-[var(--accent)]">{link.label}</Link>
                {link.sub?.map(s => (
                  <Link key={s.label} to={s.path} onClick={() => setMobileOpen(false)} className="block px-10 py-2 text-xs text-[var(--muted)] hover:text-[var(--accent)]">{s.label}</Link>
                ))}
              </div>
            ))}
            {isAdmin && <Link to="/admin" onClick={() => setMobileOpen(false)} className="block mx-6 mt-3 btn btn-accent text-center">Admin Panel</Link>}
          </div>
        )}
      </nav>
    </>
  );
}
