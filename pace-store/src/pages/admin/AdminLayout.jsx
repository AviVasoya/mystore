import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import ThemeToggle from '../../components/ThemeToggle';
import {
  LayoutDashboard, Package, ShoppingBag, Users, Settings,
  Truck, Tag, Palette, Menu, X, LogOut, ChevronRight,
  FileText, Globe, BarChart2
} from 'lucide-react';

const MENU = [
  { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/admin/products', icon: Package, label: 'Products' },
  { path: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
  { path: '/admin/labels', icon: FileText, label: 'Labels' },
  { path: '/admin/customers', icon: Users, label: 'Customers' },
  { path: '/admin/discounts', icon: Tag, label: 'Discounts' },
  { path: '/admin/delivery', icon: Truck, label: 'Delivery' },
  { path: '/admin/theme', icon: Palette, label: 'Theme' },
  { path: '/admin/settings', icon: Settings, label: 'Settings' },
];

export default function AdminLayout({ children }) {
  const { isAdmin, logout, user } = useAuth();
  const { settings } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!isAdmin) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center"><h2 className="font-serif text-2xl mb-3">Access Denied</h2><p className="text-[var(--muted)] mb-5">Admin privileges required</p><Link to="/" className="btn btn-primary">Go Home</Link></div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[var(--bg)] overflow-hidden">
      {/* Sidebar Overlay Mobile */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-[var(--surface)] border-r border-[var(--border)] flex flex-col transition-transform md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo */}
        <div className="p-5 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            {settings.logo ? <img src={settings.logo} alt="" className="h-8 object-contain" /> : <span className="font-serif text-lg tracking-widest">{settings.storeName}</span>}
            <p className="text-xs text-[var(--muted)] mt-0.5">Admin Panel</p>
          </div>
          <button className="md:hidden" onClick={() => setSidebarOpen(false)}><X size={16} /></button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4">
          {MENU.map(item => {
            const active = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
            return (
              <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)}
                className={`sidebar-link flex items-center gap-3 px-5 py-3 text-sm transition-all ${active ? 'bg-[var(--accent)] text-white font-medium' : 'hover:bg-[var(--border)] text-[var(--primary)]'}`}>
                <item.icon size={16} />
                <span>{item.label}</span>
                {active && <ChevronRight size={12} className="ml-auto" />}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="p-4 border-t border-[var(--border)]">
          <div className="flex items-center gap-2 mb-3 px-1">
            <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center text-white text-xs font-bold">{user?.displayName?.[0] || 'A'}</div>
            <div className="flex-1 min-w-0"><p className="text-xs font-medium truncate">{user?.displayName || 'Admin'}</p><p className="text-xs text-[var(--muted)] truncate">{user?.email}</p></div>
          </div>
          <div className="flex gap-2">
            <Link to="/" className="btn btn-sm btn-outline flex-1 justify-center"><Globe size={12} />Store</Link>
            <button onClick={async () => { await logout(); navigate('/'); }} className="btn btn-sm btn-danger"><LogOut size={12} /></button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-14 border-b border-[var(--border)] px-4 flex items-center justify-between bg-[var(--bg)] flex-shrink-0">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-1" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
            <h1 className="font-medium text-sm">{MENU.find(m => m.path === location.pathname || (m.path !== '/admin' && location.pathname.startsWith(m.path)))?.label || 'Admin'}</h1>
          </div>
          <ThemeToggle />
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
