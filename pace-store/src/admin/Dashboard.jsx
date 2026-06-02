import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useOrders, useProducts, useCustomers } from '../hooks/useFirestore';
import { useStore } from '../contexts/StoreContext';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, ShoppingCart, Users, Package, ArrowUpRight, Star } from 'lucide-react';
import { format, subDays } from 'date-fns';

const COLORS = ['#0a0a0a', '#c8a96e', '#6b7280', '#d1d5db'];

export default function Dashboard() {
  const { config } = useStore();
  const sym = config.currencySymbol || '₹';
  const { data: orders, loading: ordersLoading } = useOrders();
  const { data: products } = useProducts();
  const { data: customers } = useCustomers();

  const totalRevenue = orders.reduce((s, o) => s + (o.total || 0), 0);
  const pendingOrders = orders.filter(o => o.status === 'processing').length;
  const lowStock = products.filter(p => (p.stock || 0) < 10 && (p.stock || 0) > 0).length;

  // Last 7 days
  const weekData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dayStr = format(date, 'EEE');
    const dayOrders = orders.filter(o => {
      try { const d = o.createdAt?.toDate ? o.createdAt.toDate() : new Date(o.createdAt); return format(d, 'dd/MM') === format(date, 'dd/MM'); } catch { return false; }
    });
    return { day: dayStr, revenue: dayOrders.reduce((s, o) => s + (o.total || 0), 0), orders: dayOrders.length };
  });

  const categoryData = (() => {
    const cats = {};
    products.forEach(p => { cats[p.category || 'Other'] = (cats[p.category || 'Other'] || 0) + 1; });
    return Object.entries(cats).map(([name, value]) => ({ name, value }));
  })();

  const stats = [
    { label: 'Total Revenue', value: `${sym}${totalRevenue.toLocaleString('en-IN')}`, icon: TrendingUp, color: 'bg-green-50 dark:bg-green-900/20 text-green-600' },
    { label: 'Total Orders', value: orders.length, icon: ShoppingCart, color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600' },
    { label: 'Customers', value: customers.length, icon: Users, color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600' },
    { label: 'Pending Orders', value: pendingOrders, icon: Package, color: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600' },
  ];

  const statusColor = {
    processing: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700',
    shipped: 'bg-indigo-100 text-indigo-700', delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  const formatDate = (ts) => { try { return format(ts?.toDate ? ts.toDate() : new Date(ts), 'dd MMM'); } catch { return '—'; } };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-gray-500">Welcome back, {config.storeName}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500">{s.label}</span>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color}`}><s.icon size={16}/></div>
            </div>
            <div className="text-2xl font-bold">{ordersLoading ? '...' : s.value}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="card p-5 xl:col-span-2">
          <h2 className="font-semibold mb-4">Revenue — Last 7 Days</h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={weekData}>
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0a0a0a" stopOpacity={0.1}/><stop offset="95%" stopColor="#0a0a0a" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="day" tick={{ fontSize: 11 }}/>
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${sym}${v}`}/>
              <Tooltip formatter={v => [`${sym}${v.toLocaleString('en-IN')}`, 'Revenue']}/>
              <Area type="monotone" dataKey="revenue" stroke="#0a0a0a" fill="url(#g)" strokeWidth={2}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold mb-4">By Category</h2>
          {categoryData.length === 0 ? <p className="text-sm text-gray-400 text-center py-8">No products yet</p> : (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart><Pie data={categoryData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value">
                  {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                </Pie><Tooltip/></PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {categoryData.map((c, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }}/><span className="text-gray-500 truncate">{c.name}</span></div>
                    <span className="font-medium">{c.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white">View all →</Link>
        </div>
        {orders.length === 0 ? (
          <div className="py-12 text-center text-gray-400"><ShoppingCart size={36} className="mx-auto mb-3 opacity-30"/><p>No orders yet</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="text-xs text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-5 py-3">Order</th><th className="text-left px-5 py-3">Customer</th>
                <th className="text-left px-5 py-3">Amount</th><th className="text-left px-5 py-3">Status</th><th className="text-left px-5 py-3">Date</th>
              </tr></thead>
              <tbody>
                {orders.slice(0, 8).map(o => (
                  <tr key={o.id} className="table-row">
                    <td className="px-5 py-3 font-mono text-sm font-medium">#{o.id?.slice(-6)}</td>
                    <td className="px-5 py-3"><div className="text-sm font-medium">{o.customerName}</div><div className="text-xs text-gray-400">{o.shippingAddress?.city}</div></td>
                    <td className="px-5 py-3 text-sm font-semibold">{sym}{(o.total || 0).toLocaleString('en-IN')}</td>
                    <td className="px-5 py-3"><span className={`badge capitalize ${statusColor[o.status] || 'bg-gray-100 text-gray-500'}`}>{o.status?.replace(/_/g, ' ')}</span></td>
                    <td className="px-5 py-3 text-sm text-gray-500">{formatDate(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Top Products */}
      {products.length > 0 && (
        <div className="card p-5">
          <h2 className="font-semibold mb-4">Products Overview</h2>
          <div className="space-y-3">
            {products.slice(0, 5).map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="text-xs text-gray-400 w-4">{i + 1}</span>
                {p.images?.[0] ? <img src={p.images[0]} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100"/> : <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-lg">📦</div>}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{p.name}</div>
                  <div className="text-xs text-gray-400">Stock: {p.stock || 0}</div>
                </div>
                <div className="text-sm font-semibold">{sym}{(p.price || 0).toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
