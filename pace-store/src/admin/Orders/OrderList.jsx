import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrders, firestoreOps } from '../../hooks/useFirestore';
import { useStore } from '../../contexts/StoreContext';
import { Search, Eye, FileText, RefreshCw, ChevronDown, CheckCircle, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUS_FLOW = ['processing', 'confirmed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'];
const PARTNERS = ['delhivery', 'shiprocket', 'xpressbees', 'bluedart'];

const statusColor = {
  processing: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  shipped: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  out_for_delivery: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  delivered: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  returned: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
};

const nextStatus = { processing: 'confirmed', confirmed: 'shipped', shipped: 'out_for_delivery', out_for_delivery: 'delivered' };

export default function OrderList() {
  const { config } = useStore();
  const sym = config.currencySymbol || '₹';
  const { data: orders, loading } = useOrders();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState([]);
  const [bulkPartner, setBulkPartner] = useState('');
  const [updating, setUpdating] = useState({});

  const filtered = orders.filter(o => {
    const matchSearch = !search || o.id?.toLowerCase().includes(search.toLowerCase()) || o.customerName?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const toggleSelect = (id) => setSelected(s => s.includes(id) ? s.filter(i => i !== id) : [...s, id]);
  const selectAll = () => setSelected(selected.length === filtered.length ? [] : filtered.map(o => o.id));

  const updateStatus = async (orderId, status) => {
    setUpdating(u => ({ ...u, [orderId]: true }));
    try {
      await firestoreOps.update('orders', orderId, { status });
      toast.success(`Status → ${status.replace(/_/g, ' ')}`);
    } catch { toast.error('Failed to update status'); }
    setUpdating(u => ({ ...u, [orderId]: false }));
  };

  const confirmNext = async (order) => {
    const next = nextStatus[order.status];
    if (!next) { toast('Order already at final status'); return; }
    await updateStatus(order.id, next);
  };

  const assignPartner = async (orderId, partner) => {
    setUpdating(u => ({ ...u, [`partner_${orderId}`]: true }));
    try {
      await firestoreOps.update('orders', orderId, { deliveryPartner: partner, awb: `AWB${Date.now()}` });
      toast.success(`Assigned to ${partner}`);
    } catch { toast.error('Failed to assign'); }
    setUpdating(u => ({ ...u, [`partner_${orderId}`]: false }));
  };

  const bulkAssign = async () => {
    if (!bulkPartner || !selected.length) { toast.error('Select orders and partner'); return; }
    for (const id of selected) await assignPartner(id, bulkPartner);
    setSelected([]); setBulkPartner('');
  };

  const bulkConfirm = async () => {
    if (!selected.length) { toast.error('Select orders first'); return; }
    for (const id of selected) {
      const order = orders.find(o => o.id === id);
      if (order && nextStatus[order.status]) await updateStatus(id, nextStatus[order.status]);
    }
    setSelected([]);
  };

  const formatDate = (ts) => { try { return format(ts?.toDate ? ts.toDate() : new Date(ts), 'dd MMM yy'); } catch { return '—'; } };

  return (
    <div className="space-y-5 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Orders</h1>
          <p className="text-sm text-gray-500">{filtered.length} orders</p>
        </div>
        <button onClick={() => navigate('/admin/labels')} className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800">
          <FileText size={14}/> Manage Labels
        </button>
      </div>

      {/* Bulk Actions */}
      {selected.length > 0 && (
        <div className="card p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-blue-700 dark:text-blue-400">{selected.length} selected</span>
          <button onClick={bulkConfirm} className="flex items-center gap-1 px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-medium hover:bg-green-600">
            <CheckCircle size={12}/> Advance Status
          </button>
          <select className="input text-sm py-1.5 w-40" value={bulkPartner} onChange={e => setBulkPartner(e.target.value)}>
            <option value="">Select Partner</option>
            {PARTNERS.map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
          </select>
          <button onClick={bulkAssign} className="btn-primary text-xs py-1.5 rounded-lg">Assign Partner</button>
          <button onClick={() => navigate('/admin/labels', { state: { orderIds: selected } })} className="btn-outline text-xs py-1.5 rounded-lg flex items-center gap-1">
            <FileText size={12}/> Labels
          </button>
          <button onClick={() => setSelected([])} className="text-xs text-gray-400 hover:text-gray-600 ml-auto">Clear</button>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input className="input pl-9" placeholder="Search order ID or customer..." value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          {['all', ...STATUS_FLOW].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap capitalize transition-colors ${statusFilter === s ? 'bg-gray-900 dark:bg-amber-500 text-white dark:text-gray-900' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
              {s === 'all' ? 'All' : s.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-xs text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-800/50">
                <th className="px-4 py-3 text-left"><input type="checkbox" onChange={selectAll} checked={selected.length === filtered.length && filtered.length > 0} className="rounded"/></th>
                <th className="text-left px-4 py-3">Order</th>
                <th className="text-left px-4 py-3">Customer</th>
                <th className="text-left px-4 py-3">Amount</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Action</th>
                <th className="text-left px-4 py-3">Partner</th>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Label</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="py-16 text-center text-gray-400">Loading orders...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={9} className="py-16 text-center text-gray-400">
                  <Package size={40} className="mx-auto mb-3 opacity-30"/>
                  <p>{orders.length === 0 ? 'No orders yet' : 'No orders match filters'}</p>
                </td></tr>
              ) : filtered.map(o => (
                <tr key={o.id} className="table-row">
                  <td className="px-4 py-3"><input type="checkbox" checked={selected.includes(o.id)} onChange={() => toggleSelect(o.id)} className="rounded"/></td>
                  <td className="px-4 py-3">
                    <div className="font-mono text-sm font-semibold">#{o.id.slice(-6)}</div>
                    {o.awb && <div className="text-xs text-gray-400">AWB: {o.awb.slice(-8)}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium">{o.customerName}</div>
                    <div className="text-xs text-gray-400">{o.shippingAddress?.city}</div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-sm">{sym}{(o.total || 0).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span className={`badge capitalize ${statusColor[o.status] || 'bg-gray-100 text-gray-500'}`}>{o.status?.replace(/_/g, ' ')}</span>
                  </td>
                  <td className="px-4 py-3">
                    {nextStatus[o.status] && (
                      <button onClick={() => confirmNext(o)} disabled={updating[o.id]}
                        className="flex items-center gap-1 px-2.5 py-1 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800 rounded-lg text-xs font-medium hover:bg-green-100 transition-colors whitespace-nowrap">
                        <CheckCircle size={11}/> {nextStatus[o.status].replace(/_/g,' ')}
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <select className="input text-xs py-1 w-28" value={o.deliveryPartner || ''} onChange={e => assignPartner(o.id, e.target.value)} disabled={updating[`partner_${o.id}`]}>
                      <option value="">Not set</option>
                      {PARTNERS.map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => navigate(`/admin/orders/${o.id}`)} className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg" title="View Detail"><Eye size={14}/></button>
                      <button onClick={() => navigate('/admin/labels', { state: { orderIds: [o.id] } })} className="p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg" title="Generate Label">
                      <FileText size={14}/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Cancel order modal - add to the bottom of the component before export
