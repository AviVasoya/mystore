import { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../contexts/StoreContext';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { ShoppingBag, Search, User, Menu, X, Moon, Sun, Minus, Plus, Trash2, ChevronRight, Home, Package } from 'lucide-react';

export default function StoreLayout() {
  const { config } = useStore();
  const { items, isOpen, setIsOpen, total, removeItem, updateQty, count } = useCart();
  const { user } = useAuth();
  const { isDark, toggle } = useTheme();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const sym = config.currencySymbol || '₹';
  const categories = config.categories || ['Men', 'Women'];

  const NAV = [
    { label: 'Home', href: '/' },
    { label: 'All Products', href: '/products' },
    ...categories.map(c => ({ label: c, href: `/products?cat=${encodeURIComponent(c)}` })),
    { label: 'Sale', href: '/products?sale=1' },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQ.trim()) { navigate(`/products?q=${encodeURIComponent(searchQ)}`); setSearchOpen(false); setSearchQ(''); }
  };

  const shipping = total >= (config.freeShippingAbove || 0) ? 0 : (config.shippingCharges || 0);
  const gst = config.gstEnabled ? Math.round(total * (config.gstRate || 18) / 100) : 0;
  const cartTotal = total + gst + shipping;

  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-950">
      {/* Announcement */}
      {config.announcementText && (
        <div className="bg-gray-900 dark:bg-amber-500 text-white dark:text-gray-900 py-2 overflow-hidden">
          <div className="flex animate-marquee whitespace-nowrap">
            {[...Array(4)].map((_, i) => <span key={i} className="text-xs tracking-widest uppercase px-12">{config.announcementText}</span>)}
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white dark:bg-gray-950 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <button onClick={() => setMobileMenu(true)} className="lg:hidden p-2 -ml-2"><Menu size={22}/></button>

            {/* Logo + Name */}
            <Link to="/" className="flex items-center gap-2.5 min-w-0">
              {config.logo && (
                <img src={config.logo} alt={config.storeName} className="h-8 w-auto object-contain flex-shrink-0"/>
              )}
              {/* On homepage mobile: hide name if logo exists. On other pages: always show name */}
              <span className={`font-serif text-xl font-light tracking-[.2em] uppercase truncate ${config.logo && isHome ? 'hidden sm:block' : 'block'}`}>
                {config.storeName}
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-7">
              {NAV.map(n => (
                <Link key={n.href} to={n.href} className="text-xs tracking-widest uppercase font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">{n.label}</Link>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <button onClick={() => setSearchOpen(s => !s)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"><Search size={18}/></button>
              <button onClick={toggle} className="hidden sm:flex p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
                {isDark ? <Sun size={18} className="text-amber-400"/> : <Moon size={18}/>}
              </button>
              <Link to={user ? '/profile' : '/login'} className="hidden sm:flex p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"><User size={18}/></Link>
              <button onClick={() => setIsOpen(true)} className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
                <ShoppingBag size={18}/>
                {count > 0 && <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gray-900 dark:bg-amber-500 text-white dark:text-gray-900 text-[10px] font-bold rounded-full flex items-center justify-center">{count}</span>}
              </button>
            </div>
          </div>

          {/* Search */}
          {searchOpen && (
            <div className="py-3 border-t border-gray-100 dark:border-gray-800">
              <form onSubmit={handleSearch} className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                <input autoFocus className="input pl-9 pr-10 rounded-full" placeholder="Search products..." value={searchQ} onChange={e => setSearchQ(e.target.value)}/>
                <button type="button" onClick={() => setSearchOpen(false)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"><X size={14}/></button>
              </form>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenu(false)}/>
          <div className="relative flex flex-col w-72 bg-white dark:bg-gray-900 h-full p-6">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                {config.logo && <img src={config.logo} alt="" className="h-7 object-contain"/>}
                <span className="font-serif text-lg tracking-widest uppercase">{config.storeName}</span>
              </div>
              <button onClick={() => setMobileMenu(false)}><X size={20}/></button>
            </div>
            <nav className="space-y-1 flex-1">
              {NAV.map(n => (
                <Link key={n.href} to={n.href} onClick={() => setMobileMenu(false)}
                  className="flex items-center justify-between py-3 px-2 text-sm font-medium tracking-wider border-b border-gray-100 dark:border-gray-800">
                  {n.label} <ChevronRight size={14} className="text-gray-400"/>
                </Link>
              ))}
            </nav>
            <div className="flex gap-3 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
              <button onClick={toggle} className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg flex-1 flex items-center justify-center gap-2 text-sm">
                {isDark ? <><Sun size={14} className="text-amber-400"/> Day</> : <><Moon size={14}/> Night</>}
              </button>
              <Link to={user ? '/profile' : '/login'} onClick={() => setMobileMenu(false)} className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg flex-1 flex items-center justify-center gap-2 text-sm">
                <User size={14}/> {user ? 'Profile' : 'Login'}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Cart Sidebar */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setIsOpen(false)}/>
          <div className="absolute right-0 top-0 h-full w-full sm:w-96 bg-white dark:bg-gray-900 shadow-2xl flex flex-col slide-in">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-2 font-semibold"><ShoppingBag size={18}/> Cart <span className="text-gray-400 text-sm font-normal">({count})</span></div>
              <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"><X size={16}/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <ShoppingBag size={48} className="text-gray-200 dark:text-gray-700 mb-4"/>
                  <p className="text-gray-500">Your cart is empty</p>
                  <button onClick={() => { setIsOpen(false); navigate('/products'); }} className="mt-4 text-sm underline text-gray-500">Browse Products</button>
                </div>
              ) : items.map(item => (
                <div key={item.key} className="flex gap-3">
                  {item.product.images?.[0]
                    ? <img src={item.product.images[0]} alt={item.product.name} className="w-20 h-20 object-cover rounded-xl flex-shrink-0"/>
                    : <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-xl flex-shrink-0 flex items-center justify-center text-2xl">📦</div>
                  }
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{item.product.name}</div>
                    {item.variant?.selectedOption && <div className="text-xs text-gray-400">{item.variant.name}: {item.variant.selectedOption}</div>}
                    <div className="text-sm font-bold mt-1">{sym}{item.price?.toLocaleString('en-IN')}</div>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => updateQty(item.key, item.qty - 1)} className="w-7 h-7 border border-gray-200 dark:border-gray-700 rounded-full flex items-center justify-center"><Minus size={12}/></button>
                      <span className="text-sm font-medium w-6 text-center">{item.qty}</span>
                      <button onClick={() => updateQty(item.key, item.qty + 1)} className="w-7 h-7 border border-gray-200 dark:border-gray-700 rounded-full flex items-center justify-center"><Plus size={12}/></button>
                      <button onClick={() => removeItem(item.key)} className="ml-auto p-1 text-red-400"><Trash2 size={14}/></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {items.length > 0 && (
              <div className="p-5 border-t border-gray-100 dark:border-gray-700 space-y-2">
                <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span>{sym}{total.toLocaleString('en-IN')}</span></div>
                {config.gstEnabled && <div className="flex justify-between text-sm"><span className="text-gray-500">GST ({config.gstRate}%)</span><span>{sym}{gst}</span></div>}
                <div className="flex justify-between text-sm"><span className="text-gray-500">Shipping</span>
                  <span>{shipping === 0 ? <span className="text-green-500">FREE</span> : `${sym}${shipping}`}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t border-gray-100 dark:border-gray-700 pt-2"><span>Total</span><span>{sym}{cartTotal.toLocaleString('en-IN')}</span></div>
                <Link to="/checkout" onClick={() => setIsOpen(false)} className="btn-primary w-full text-center block rounded-xl py-3 text-sm mt-2">Proceed to Checkout</Link>
                <button onClick={() => setIsOpen(false)} className="w-full text-center text-sm text-gray-500 hover:text-gray-900 underline">Continue Shopping</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1"><Outlet/></main>

      {/* Desktop Footer */}
      <footer className="hidden lg:block bg-gray-900 dark:bg-black text-white mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-4 gap-8 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                {config.logo && <img src={config.logo} alt="" className="h-7 object-contain"/>}
                <span className="font-serif text-xl tracking-[.2em] uppercase">{config.storeName}</span>
              </div>
              <p className="text-gray-400 text-sm">{config.tagline}</p>
              {config.contactEmail && <p className="text-gray-400 text-xs mt-3">{config.contactEmail}</p>}
              {config.contactPhone && <p className="text-gray-400 text-xs">{config.contactPhone}</p>}
            </div>
            <div>
              <h3 className="text-xs tracking-widest uppercase font-semibold mb-4">Shop</h3>
              <div className="space-y-2">
                {categories.map(c => <Link key={c} to={`/products?cat=${encodeURIComponent(c)}`} className="block text-sm text-gray-400 hover:text-white">{c}</Link>)}
                <Link to="/products" className="block text-sm text-gray-400 hover:text-white">All Products</Link>
                <Link to="/products?sale=1" className="block text-sm text-gray-400 hover:text-white">Sale</Link>
              </div>
            </div>
            <div>
              <h3 className="text-xs tracking-widest uppercase font-semibold mb-4">Help</h3>
              <div className="space-y-2 text-sm text-gray-400">
                <Link to="/track" className="block hover:text-white">Track Order</Link>
                <Link to={user ? '/profile' : '/login'} className="block hover:text-white">My Account</Link>
                <Link to="/contact" className="block hover:text-white">Contact Us</Link>
              </div>
            </div>
            <div>
              <h3 className="text-xs tracking-widest uppercase font-semibold mb-4">Legal</h3>
              <div className="space-y-2 text-sm text-gray-400">
                <Link to="/privacy" className="block hover:text-white">Privacy Policy</Link>
                <Link to="/terms" className="block hover:text-white">Terms of Service</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 flex items-center justify-between text-xs text-gray-500">
            <p>© {new Date().getFullYear()} {config.storeName}. All rights reserved.</p>
            <p>18+ only. All orders are discreet.</p>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 px-2 py-2 pb-safe">
        <div className="flex items-center justify-around">
          {[
            { href: '/', icon: Home, label: 'Home' },
            { href: '/products', icon: ShoppingBag, label: 'Shop' },
            { href: '/track', icon: Package, label: 'Orders' },
            { href: user ? '/profile' : '/login', icon: User, label: user ? 'Profile' : 'Login' },
          ].map(item => {
            const active = location.pathname === item.href;
            return (
              <Link key={item.href} to={item.href} className={`flex flex-col items-center gap-1 px-4 py-1 rounded-xl transition-colors ${active ? 'text-gray-900 dark:text-amber-400' : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}>
                <item.icon size={20} className={active ? 'stroke-[2.5px]' : ''}/>
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
          {/* Cart button */}
          <button onClick={() => setIsOpen(true)} className="flex flex-col items-center gap-1 px-4 py-1 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 relative">
            <ShoppingBag size={20}/>
            {count > 0 && <span className="absolute top-0 right-2 w-4 h-4 bg-gray-900 dark:bg-amber-500 text-white dark:text-gray-900 text-[9px] font-bold rounded-full flex items-center justify-center">{count}</span>}
            <span className="text-[10px] font-medium">Cart</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
