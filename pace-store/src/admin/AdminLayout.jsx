import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import {
  LayoutDashboard, Package, ShoppingCart, Users, Tag, Truck,
  CreditCard, Settings, Palette, Key, FileText, BarChart2,
  Moon, Sun, LogOut, Menu, X, ChevronDown, Bell, Store,
  Percent, Receipt, List
} from 'lucide-react';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/labels', label: 'Labels', icon: FileText },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/discounts', label: 'Discounts', icon: Tag },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart2 },
  { label: 'SETTINGS', isHeading: true },
  { to: '/admin/settings/store', label: 'Store Settings', icon: Store },
  { to: '/admin/settings/theme', label: 'Theme & Design', icon: Palette },
  { to: '/admin/settings/payment', label: 'Payment Gateways', icon: CreditCard },
  { to: '/admin/settings/delivery', label: 'Delivery Partners', icon: Truck },
  { to: '/admin/settings/gst', label: 'GST & Tax', icon: Receipt },
  { to: '/admin/settings/api', label: 'API Keys', icon: Key },
  { to: '/admin/settings/categories', label: 'Categories', icon: Tag },
  { to: '/admin/settings/pages', label: 'Legal Pages', icon: FileText },
];

export default function AdminLayout() {
  const { isDark, toggle } = useTheme();
  const { user, logout } = useAuth();
  const { config } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-3">
          {config.logo ? (
            <img src={config.logo} alt="logo" className="w-8 h-8 object-contain rounded" />
          ) : (
            <div className="w-8 h-8 bg-gray-900 dark:bg-amber-500 rounded flex items-center justify-center text-white dark:text-gray-900 font-bold text-sm">
              {config.storeName?.[0] || 'P'}
            </div>
          )}
          <div>
            <div className="font-bold text-sm text-gray-900 dark:text-white">{config.storeName}</div>
            <div className="text-xs text-gray-400">Admin Panel</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto scrollbar-hide">
        {NAV.map((item, i) =>
          item.isHeading ? (
            <div key={i} className="pt-4 pb-2 px-4 text-[10px] font-bold tracking-widest text-gray-400 uppercase">{item.label}</div>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `admin-sidebar-link ${isActive ? 'active' : ''}`}
            >
              <item.icon size={16} />
              <span>{item.label}</span>
            </NavLink>
          )
        )}
      </nav>

      {/* User */}
      <div className="p-4 border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center text-amber-700 dark:text-amber-300 font-semibold text-sm">
            {user?.displayName?.[0] || user?.email?.[0] || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{user?.displayName || 'Admin'}</div>
            <div className="text-xs text-gray-400 truncate">{user?.email}</div>
          </div>
        </div>
        <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
          <LogOut size={14} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-700 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative flex flex-col w-72 bg-white dark:bg-gray-900 h-full">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 p-1">
              <X size={20} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700 px-4 lg:px-6 h-16 flex items-center justify-between flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <Menu size={20} />
          </button>
          <div className="flex-1 lg:flex-none" />
          <div className="flex items-center gap-3">
            <a href="/" target="_blank" className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white border border-gray-200 dark:border-gray-700 px-3 py-1.5 rounded-lg hover:border-gray-400 transition-colors">
              View Store ↗
            </a>
            <button className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            {/* Day/Night Toggle */}
            <button
              onClick={toggle}
              className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-full transition-all"
            >
              {isDark ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} className="text-gray-600" />}
              <span className="text-xs font-medium">{isDark ? 'Day' : 'Night'}</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
