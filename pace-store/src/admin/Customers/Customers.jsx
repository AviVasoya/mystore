import { useState } from 'react';
import { useCollection, firestoreOps } from '../../hooks/useFirestore';
import { useStore } from '../../contexts/StoreContext';
import { Search, Eye, Ban, CheckCircle, Mail, Phone, MapPin, X, Users } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Customers() {
  const { config } = useStore();
  const sym = config.currencySymbol || '₹';
  const { data: customers, loading } = useCollection('users', []);
  const { data: orders } = useCollection('orders', []);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const filtered = customers.filter(c =>
    !search ||
    c.displayName?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  const customerOrders = (uid) => orders.filter(o => o.userId === uid);

  const toggleBlock = async (c) => {
    try {
      await firestoreOps.update('users', c.id, { blocked: !c.blocked });
      toast.success(`${c.displayName || c.email} ${c.blocked ? 'unblocked' : 'blocked'}`);
    } catch { toast.error('Failed to update'); }
  };

  const formatDate = (ts) => {
    try {
      const d = ts?.toDate ? ts.toDate() : ts?.seconds ? new Date(ts.seconds * 1000) : new Date(ts);
      return d.toLocaleDateString('en-IN');
    } catch { return '—'; }
  };

  const totalSpent = (uid) => customerOrders(uid).reduce((s, o) => s + (o.total || 0), 0);

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Customers</h1>
          <p className="text-sm text-gray-500">{filtered.length} customers</p>
        </div>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input className="input pl-9" placeholder="Search by name, email or phone..." value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-xs text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-5 py-3">Customer</th>
                <th className="text-left px-5 py-3">Phone</th>
                <th className="text-left px-5 py-3">Orders</th>
                <th className="text-left px-5 py-3">Total Spent</th>
                <th className="text-left px-5 py-3">Joined</th>
                <th className="text-left px-5 py-3">Status</th>
                <th className="text-left px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-16 text-center text-gray-400">Loading customers...</td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-gray-400">
                    <Users size={40} className="mx-auto mb-3 opacity-30"/>
                    <p>{customers.length === 0 ? 'No customers yet. They appear here after signup.' : 'No customers match search.'}</p>
                  </td>
                </tr>
              ) : filtered.map(c => (
                <tr key={c.id} className="table-row">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900 dark:to-amber-800 flex items-center justify-center font-semibold text-sm text-amber-700 dark:text-amber-300">
                        {(c.displayName || c.email || '?')[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-medium">{c.displayName || 'No name'}</div>
                        <div className="text-xs text-gray-400">{c.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-sm text-gray-500">{c.phone || '—'}</td>
                  <td className="px-5 py-3 text-sm font-medium">{customerOrders(c.id).length}</td>
                  <td className="px-5 py-3 text-sm font-semibold">{sym}{totalSpent(c.id).toLocaleString('en-IN')}</td>
                  <td className="px-5 py-3 text-sm text-gray-500">{formatDate(c.createdAt)}</td>
                  <td className="px-5 py-3">
                    <span className={`badge ${c.blocked ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'}`}>
                      {c.blocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setSelected(c)} className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg" title="View">
                        <Eye size={14}/>
                      </button>
                      <button onClick={() => toggleBlock(c)} className={`p-1.5 rounded-lg ${c.blocked ? 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20' : 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'}`} title={c.blocked ? 'Unblock' : 'Block'}>
                        {c.blocked ? <CheckCircle size={14}/> : <Ban size={14}/>}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
              <h2 className="font-bold text-lg">Customer Profile</h2>
              <button onClick={() => setSelected(null)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"><X size={16}/></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900 dark:to-amber-800 flex items-center justify-center font-bold text-2xl text-amber-700 dark:text-amber-300">
                  {(selected.displayName || selected.email || '?')[0].toUpperCase()}
                </div>
                <div>
                  <div className="font-bold text-lg">{selected.displayName || 'No name'}</div>
                  <div className="text-sm text-gray-500">Customer since {formatDate(selected.createdAt)}</div>
                  {selected.blocked && <span className="badge bg-red-100 text-red-700 text-xs">Blocked</span>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="card p-3 text-center">
                  <div className="text-2xl font-bold">{customerOrders(selected.id).length}</div>
                  <div className="text-xs text-gray-400">Total Orders</div>
                </div>
                <div className="card p-3 text-center">
                  <div className="text-xl font-bold">{sym}{totalSpent(selected.id).toLocaleString('en-IN')}</div>
                  <div className="text-xs text-gray-400">Total Spent</div>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400"><Mail size={14}/> {selected.email}</div>
                {selected.phone && <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400"><Phone size={14}/> {selected.phone}</div>}
                {selected.dob && <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">🎂 DOB: {selected.dob}</div>}
                {selected.lastAddress?.city && (
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <MapPin size={14}/> {selected.lastAddress.city}, {selected.lastAddress.state}
                  </div>
                )}
              </div>

              {customerOrders(selected.id).length > 0 && (
                <div>
                  <h3 className="font-semibold text-sm mb-2">Recent Orders</h3>
                  <div className="space-y-2">
                    {customerOrders(selected.id).slice(0, 5).map(o => (
                      <div key={o.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl text-sm">
                        <span className="font-mono font-semibold">#{o.id?.slice(-6)}</span>
                        <span className="capitalize text-gray-500">{o.status}</span>
                        <span className="font-semibold">{sym}{(o.total || 0).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button onClick={() => toggleBlock(selected)} className={`w-full py-2.5 rounded-xl text-sm font-medium transition-colors ${selected.blocked ? 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200' : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'}`}>
                {selected.blocked ? '✓ Unblock Customer' : '🚫 Block Customer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
