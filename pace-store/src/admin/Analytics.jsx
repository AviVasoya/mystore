import { useOrders, useProducts, useCustomers } from '../hooks/useFirestore';
import { useStore } from '../contexts/StoreContext';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, ShoppingCart, Users, Package, ArrowUpRight } from 'lucide-react';
import { useMemo } from 'react';
import { format, subDays, startOfDay } from 'date-fns';

export default function Analytics() {
  const { config } = useStore();
  const sym = config.currencySymbol || '₹';
  const { data: orders } = useOrders();
  const { data: products } = useProducts();
  const { data: customers } = useCustomers();

  const totalRevenue = orders.reduce((s, o) => s + (o.total || 0), 0);
  const totalOrders = orders.length;
  const avgOrder = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
  const delivered = orders.filter(o => o.status === 'delivered').length;

  // Last 30 days daily revenue
  const dailyData = useMemo(() => {
    const days = Array.from({ length: 30 }, (_, i) => {
      const date = subDays(new Date(), 29 - i);
      const dayStr = format(date, 'dd MMM');
      const dayOrders = orders.filter(o => {
        try { const d = o.createdAt?.toDate ? o.createdAt.toDate() : new Date(o.createdAt); return format(d, 'dd MMM') === dayStr; } catch { return false; }
      });
      return { day: dayStr, revenue: dayOrders.reduce((s, o) => s + (o.total || 0), 0), orders: dayOrders.length };
    });
    return days;
  }, [orders]);

  // Revenue by status
  const statusData = [
    { name: 'Delivered', value: orders.filter(o => o.status === 'delivered').length },
    { name: 'Processing', value: orders.filter(o => o.status === 'processing').length },
    { name: 'Shipped', value: orders.filter(o => ['shipped','out_for_delivery'].includes(o.status)).length },
    { name: 'Cancelled', value: orders.filter(o => o.status === 'cancelled').length },
  ].filter(d => d.value > 0);

  const COLORS = ['#22c55e', '#f59e0b', '#3b82f6', '#ef4444'];

  // Top products by order count
  const topProducts = useMemo(() => {
    const counts = {};
    orders.forEach(o => (o.items || []).forEach(i => { counts[i.name] = (counts[i.name] || 0) + i.qty; }));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, qty]) => ({ name, qty }));
  }, [orders]);

  // Category breakdown
  const categoryData = useMemo(() => {
    const cats = {};
    products.forEach(p => { cats[p.category || 'Other'] = (cats[p.category || 'Other'] || 0) + 1; });
    return Object.entries(cats).map(([name, value]) => ({ name, value }));
  }, [products]);

  const kpis = [
    { label: 'Total Revenue', value: `${sym}${totalRevenue.toLocaleString('en-IN')}`, icon: TrendingUp, color: 'text-green-600 bg-green-50 dark:bg-green-900/20' },
    { label: 'Total Orders', value: totalOrders, icon: ShoppingCart, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Customers', value: customers.length, icon: Users, color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Avg Order Value', value: `${sym}${avgOrder.toLocaleString('en-IN')}`, icon: Package, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20' },
  ];

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-sm text-gray-500">Live data from your Firebase store</p>
      </div>

      {orders.length === 0 && (
        <div className="card p-6 text-center text-gray-400">
          <ShoppingCart size={40} className="mx-auto mb-3 opacity-30"/>
          <p>No orders yet. Analytics will appear once you receive orders.</p>
        </div>
      )}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k, i) => (
          <div key={i} className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">{k.label}</span>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${k.color}`}><k.icon size={14}/></div>
            </div>
            <div className="text-xl font-bold">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="card p-5 xl:col-span-2">
          <h2 className="font-semibold mb-4">Revenue — Last 30 Days</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={dailyData}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0a0a0a" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#0a0a0a" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="day" tick={{ fontSize: 10 }} interval={4}/>
              <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `${sym}${v}`}/>
              <Tooltip formatter={v => [`${sym}${v.toLocaleString('en-IN')}`, 'Revenue']}/>
              <Area type="monotone" dataKey="revenue" stroke="#0a0a0a" fill="url(#grad)" strokeWidth={2}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold mb-4">Orders by Status</h2>
          {statusData.length === 0 ? <p className="text-sm text-gray-400 text-center py-8">No data yet</p> : (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value">
                    {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                  </Pie>
                  <Tooltip/>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {statusData.map((d, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }}/><span className="text-gray-600 dark:text-gray-400">{d.name}</span></div>
                    <span className="font-medium">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="card p-5">
          <h2 className="font-semibold mb-4">Top Selling Products</h2>
          {topProducts.length === 0 ? <p className="text-sm text-gray-400">No orders yet</p> : (
            <div className="space-y-3">
              {topProducts.map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-4">{i + 1}</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium truncate">{p.name}</div>
                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5 mt-1">
                      <div className="bg-gray-900 dark:bg-amber-500 h-1.5 rounded-full" style={{ width: `${(p.qty / topProducts[0].qty) * 100}%` }}/>
                    </div>
                  </div>
                  <span className="text-sm font-semibold">{p.qty} sold</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-semibold mb-4">Products by Category</h2>
          {categoryData.length === 0 ? <p className="text-sm text-gray-400">No products yet</p> : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                <XAxis dataKey="name" tick={{ fontSize: 11 }}/>
                <YAxis tick={{ fontSize: 11 }}/>
                <Tooltip/>
                <Bar dataKey="value" fill="#c8a96e" radius={[4, 4, 0, 0]}/>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
