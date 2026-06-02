import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { firestoreOps } from '../../hooks/useFirestore';
import { useStore } from '../../contexts/StoreContext';
import { getDb } from '../../firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, FileText, CheckCircle, XCircle, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const PARTNERS = ['delhivery','shiprocket','xpressbees','bluedart'];
const STATUS_FLOW = ['processing','confirmed','shipped','out_for_delivery','delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { config } = useStore();
  const sym = config.currencySymbol || '₹';
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelModal, setCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const db = getDb();
      if (!db) return;
      const snap = await getDoc(doc(db, 'orders', id));
      if (snap.exists()) setOrder({ id: snap.id, ...snap.data() });
    } catch { toast.error('Failed to load order'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [id]);

  const updateField = async (updates) => {
    setSaving(true);
    try {
      await firestoreOps.update('orders', id, updates);
      setOrder(o => ({ ...o, ...updates }));
      toast.success('Updated');
    } catch { toast.error('Failed to update'); }
    setSaving(false);
  };

  const cancelOrder = async () => {
    if (!cancelReason.trim()) { toast.error('Enter cancellation reason'); return; }
    await updateField({ status: 'cancelled', cancelReason: `Cancelled by managing team: ${cancelReason}`, cancelledAt: new Date().toISOString() });
    setCancelModal(false);
    toast.success('Order cancelled');
  };

  const formatDate = (ts) => { try { return format(ts?.toDate ? ts.toDate() : new Date(ts), 'dd MMM yyyy, hh:mm a'); } catch { return '—'; }};
  const statusColor = { processing:'bg-yellow-100 text-yellow-700', confirmed:'bg-blue-100 text-blue-700', shipped:'bg-indigo-100 text-indigo-700', out_for_delivery:'bg-purple-100 text-purple-700', delivered:'bg-green-100 text-green-700', cancelled:'bg-red-100 text-red-700', returned:'bg-orange-100 text-orange-700' };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"/></div>;
  if (!order) return <div className="text-center py-20 text-gray-400">Order not found</div>;

  return (
    <div className="space-y-5 fade-in max-w-4xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/admin/orders')} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"><ArrowLeft size={18}/></button>
        <h1 className="text-2xl font-bold flex-1">Order #{id?.slice(-8)}</h1>
        {order.status !== 'cancelled' && order.status !== 'delivered' && (
          <button onClick={() => setCancelModal(true)} className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 border border-red-200 dark:border-red-800 rounded-lg text-sm hover:bg-red-100 transition-colors">
            <XCircle size={14}/> Cancel Order
          </button>
        )}
        <button onClick={() => navigate('/admin/labels', { state: { orderIds: [id] } })} className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm">
          <FileText size={14}/> Label
        </button>
      </div>

      {order.cancelReason && (
        <div className="card p-4 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
          <p className="text-sm text-red-700 dark:text-red-400 font-medium">❌ {order.cancelReason}</p>
          {order.cancelledAt && <p className="text-xs text-red-500 mt-1">{formatDate({ toDate: () => new Date(order.cancelledAt) })}</p>}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Status */}
          <div className="card p-5">
            <h2 className="font-semibold mb-4">Order Status</h2>
            <div className="flex flex-wrap gap-2 mb-4">
              {STATUS_FLOW.map(s => (
                <button key={s} onClick={() => updateField({ status: s })} disabled={order.status === 'cancelled' || saving}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${order.status === s ? 'bg-gray-900 dark:bg-amber-500 text-white dark:text-gray-900' : 'border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                  {s.replace(/_/g,' ')}
                </button>
              ))}
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Delivery Partner</label>
              <select className="input w-48" value={order.deliveryPartner || ''} onChange={e => updateField({ deliveryPartner: e.target.value })} disabled={order.status === 'cancelled'}>
                <option value="">Not assigned</option>
                {PARTNERS.map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
              </select>
            </div>
            {order.awb && <div className="mt-3 text-sm"><span className="font-medium">AWB: </span><span className="font-mono bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">{order.awb}</span></div>}
          </div>

          {/* Items */}
          <div className="card p-5">
            <h2 className="font-semibold mb-4">Order Items</h2>
            {(order.items || []).map((item, i) => (
              <div key={i} className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700 last:border-0 text-sm">
                <div><p className="font-medium">{item.name}</p><p className="text-gray-400 text-xs">Qty: {item.qty}</p></div>
                <span className="font-semibold">{sym}{(item.price * item.qty).toLocaleString('en-IN')}</span>
              </div>
            ))}
            <div className="pt-3 space-y-1 text-sm">
              <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{sym}{(order.subtotal || 0).toLocaleString('en-IN')}</span></div>
              {order.gst > 0 && <div className="flex justify-between text-gray-500"><span>GST</span><span>{sym}{order.gst}</span></div>}
              <div className="flex justify-between text-gray-500"><span>Shipping</span><span>{order.shipping === 0 ? 'FREE' : `${sym}${order.shipping}`}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-green-500"><span>Discount ({order.couponCode})</span><span>-{sym}{order.discount}</span></div>}
              <div className="flex justify-between font-bold text-base border-t border-gray-100 dark:border-gray-700 pt-2"><span>Total</span><span>{sym}{(order.total || 0).toLocaleString('en-IN')}</span></div>
            </div>
          </div>

          {/* Admin Notes */}
          <div className="card p-5">
            <h2 className="font-semibold mb-3">Admin Notes</h2>
            <textarea className="input min-h-[80px] resize-none" placeholder="Internal notes about this order..." value={order.notes || ''} onChange={e => setOrder(o => ({...o, notes: e.target.value}))}/>
            <button onClick={() => updateField({ notes: order.notes })} className="mt-2 btn-primary text-xs py-1.5 rounded-lg">Save Notes</button>
          </div>
        </div>

        <div className="space-y-5">
          {/* Customer */}
          <div className="card p-5">
            <h2 className="font-semibold mb-3">Customer</h2>
            <div className="space-y-1.5 text-sm">
              <p className="font-medium">{order.customerName}</p>
              <p className="text-gray-500">{order.customerEmail}</p>
              {order.shippingAddress?.phone && <p className="text-gray-500">📞 {order.shippingAddress.phone}</p>}
            </div>
          </div>

          {/* Shipping */}
          <div className="card p-5">
            <h2 className="font-semibold mb-3">Shipping Address</h2>
            <div className="text-sm text-gray-600 dark:text-gray-400 space-y-0.5">
              <p className="font-medium text-gray-900 dark:text-white">{order.shippingAddress?.name}</p>
              {order.shippingAddress?.houseName && <p>{order.shippingAddress.houseName}</p>}
              {order.shippingAddress?.society && <p>{order.shippingAddress.society}</p>}
              {order.shippingAddress?.street && <p>{order.shippingAddress.street}</p>}
              {order.shippingAddress?.landmark && <p>Near: {order.shippingAddress.landmark}</p>}
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
            </div>
          </div>

          {/* Payment */}
          <div className="card p-5">
            <h2 className="font-semibold mb-3">Payment</h2>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Method</span><span className="capitalize">{order.paymentMethod}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Status</span>
                <span className={order.paymentStatus === 'paid' ? 'text-green-500 font-medium' : 'text-yellow-500'}>{order.paymentStatus || 'pending'}</span>
              </div>
              <div className="flex justify-between"><span className="text-gray-500">Ordered</span><span>{formatDate(order.createdAt)}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      {cancelModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-md w-full">
            <h2 className="font-bold text-lg mb-1">Cancel Order #{id?.slice(-8)}</h2>
            <p className="text-sm text-gray-500 mb-4">This will be shown to the customer as: "Cancelled by managing team"</p>
            <div>
              <label className="text-sm font-medium mb-1 block">Reason for cancellation <span className="text-red-500">*</span></label>
              <textarea className="input min-h-[80px] resize-none" placeholder="e.g. Item out of stock, Suspicious order, Payment issue..." value={cancelReason} onChange={e => setCancelReason(e.target.value)}/>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setCancelModal(false)} className="btn-outline flex-1 rounded-xl">Keep Order</button>
              <button onClick={cancelOrder} className="flex-1 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors">Confirm Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
