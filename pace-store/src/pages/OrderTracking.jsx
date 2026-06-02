import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { fmtINR } from '../utils/gst';
import { Package, Truck, CheckCircle, Clock, XCircle, MapPin } from 'lucide-react';

const STEPS = [
  { status: 'pending', icon: Clock, label: 'Order Placed', desc: 'We received your order' },
  { status: 'processing', icon: Package, label: 'Processing', desc: 'Your order is being prepared' },
  { status: 'shipped', icon: Truck, label: 'Shipped', desc: 'On its way to you' },
  { status: 'delivered', icon: CheckCircle, label: 'Delivered', desc: 'Enjoy your order!' },
];

const STATUS_ORDER = { pending: 0, processing: 1, shipped: 2, delivered: 3 };

export default function OrderTracking() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'orders', id), (snap) => {
      if (snap.exists()) setOrder({ id: snap.id, ...snap.data() });
      setLoading(false);
    });
    return unsub;
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" /></div>;
  if (!order) return <div className="text-center py-20">Order not found</div>;

  const currentStep = order.status === 'cancelled' ? -1 : (STATUS_ORDER[order.status] ?? 0);

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 page-enter">
      <div className="text-center mb-10">
        <h1 className="font-serif text-3xl font-light mb-2">Track Order</h1>
        <p className="text-[var(--muted)] text-sm">#{order.id.slice(0,8).toUpperCase()}</p>
      </div>

      {order.status === 'cancelled' ? (
        <div className="card p-8 text-center">
          <XCircle size={48} className="text-red-500 mx-auto mb-4" strokeWidth={1} />
          <h2 className="font-serif text-2xl mb-2">Order Cancelled</h2>
          <p className="text-[var(--muted)] text-sm">This order has been cancelled.</p>
        </div>
      ) : (
        <div className="card p-6 mb-6">
          <div className="relative">
            {/* Progress line */}
            <div className="absolute top-6 left-6 right-6 h-0.5 bg-[var(--border)]" />
            <div className="absolute top-6 left-6 h-0.5 bg-[var(--accent)] transition-all duration-1000" style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%`, right: 'auto' }} />

            <div className="flex justify-between relative">
              {STEPS.map((step, i) => {
                const done = i <= currentStep;
                const active = i === currentStep;
                return (
                  <div key={step.status} className="flex flex-col items-center flex-1 text-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 bg-[var(--bg)] ${done ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-[var(--border)] text-[var(--muted)]'} ${active ? 'scale-110 shadow-lg' : ''}`}>
                      <step.icon size={20} />
                    </div>
                    <p className={`text-xs font-medium mt-2 ${done ? 'text-[var(--accent)]' : 'text-[var(--muted)]'}`}>{step.label}</p>
                    <p className="text-xs text-[var(--muted)] mt-0.5 hidden md:block">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Delivery Info */}
      {order.awb && (
        <div className="card p-5 mb-5 flex gap-4 items-center">
          <MapPin size={24} className="text-[var(--accent)] flex-shrink-0" />
          <div>
            <p className="font-medium text-sm">AWB Number</p>
            <p className="text-xs text-[var(--muted)] font-mono mt-0.5">{order.awb}</p>
            <p className="text-xs text-[var(--muted)]">Via {order.deliveryPartner?.toUpperCase()}</p>
          </div>
          {order.trackingUrl && <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="btn btn-sm btn-accent ml-auto">Track Package</a>}
        </div>
      )}

      {/* Order Details */}
      <div className="card p-5">
        <h3 className="font-medium text-sm tracking-widest uppercase mb-4">Order Details</h3>
        {order.items?.map((item, i) => (
          <div key={i} className="flex gap-3 mb-3 pb-3 border-b border-[var(--border)] last:border-0 last:mb-0 last:pb-0">
            <div className="w-14 h-14 bg-[var(--surface)] rounded-lg overflow-hidden flex-shrink-0">
              {item.product?.images?.[0] && <img src={item.product.images[0]} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">{item.product?.name}</p>
              {item.variant && <p className="text-xs text-[var(--muted)]">{item.variant}</p>}
              <p className="text-xs text-[var(--muted)]">Qty: {item.qty}</p>
            </div>
            <p className="text-sm font-semibold">{fmtINR(item.product?.price * item.qty)}</p>
          </div>
        ))}
        <div className="pt-3 border-t border-[var(--border)] flex justify-between font-semibold">
          <span>Total</span><span>{fmtINR(order.total || 0)}</span>
        </div>
        <div className="mt-3 text-sm text-[var(--muted)]">
          <p>Deliver to: {order.customerName}</p>
          <p>{order.address}, {order.city}, {order.state} {order.pincode}</p>
        </div>
      </div>
    </div>
  );
}
