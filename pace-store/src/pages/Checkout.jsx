import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { fmtINR, calcGST } from '../utils/gst';
import { toast } from 'react-hot-toast';
import { CreditCard, Smartphone } from 'lucide-react';

export default function Checkout() {
  const { items, total, clear } = useCart();
  const { user, userDoc } = useAuth();
  const { settings } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: userDoc?.name || user?.displayName || '',
    email: user?.email || '',
    phone: userDoc?.phone || '',
    address: userDoc?.address || '',
    city: userDoc?.city || '',
    state: userDoc?.state || '',
    pincode: userDoc?.pincode || '',
  });
  const [paying, setPaying] = useState(false);

  const shipping = total >= settings.freeShippingAbove ? 0 : settings.shippingCharge;
  const { gst, total: grandTotal } = calcGST(total + shipping, settings.gstRate, settings.gstEnabled);
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const placeOrder = async (paymentId = 'COD') => {
    try {
      const orderDoc = await addDoc(collection(db, 'orders'), {
        userId: user?.uid || null,
        customerName: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        items: items.map(i => ({ product: { id: i.product.id, name: i.product.name, price: i.product.price, images: i.product.images || [] }, qty: i.qty, variant: i.variant })),
        subtotal: total,
        shipping,
        gst: gst,
        total: grandTotal,
        paymentId,
        paymentGateway: settings.activePaymentGateway,
        status: 'pending',
        deliveryPartner: settings.activeDelivery,
        createdAt: serverTimestamp(),
        labelGenerated: false,
        awb: null,
        trackingUrl: null,
        autoTrack: settings.autoTrackOrders,
      });
      clear();
      toast.success('Order placed successfully!');
      navigate(`/track/${orderDoc.id}`);
    } catch { toast.error('Order failed. Please try again.'); }
  };

  const handleRazorpay = () => {
    if (!settings.razorpayKeyId) { toast.error('Payment gateway not configured. Contact admin.'); return; }
    setPaying(true);
    const options = {
      key: settings.razorpayKeyId,
      amount: Math.round(grandTotal * 100),
      currency: settings.currency || 'INR',
      name: settings.storeName,
      description: 'Order Payment',
      handler: (res) => { setPaying(false); placeOrder(res.razorpay_payment_id); },
      prefill: { name: form.name, email: form.email, contact: form.phone },
      theme: { color: settings.accentColor || '#c8a96e' },
      modal: { ondismiss: () => setPaying(false) },
    };
    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const handlePaytm = () => {
    toast('Paytm integration requires server-side token generation. Configure in Admin → Settings.', { icon: 'ℹ️' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-10 page-enter">
      <h1 className="font-serif text-3xl font-light mb-8">Checkout</h1>
      <div className="grid md:grid-cols-2 gap-10">
        {/* Form */}
        <div>
          <h2 className="font-medium text-sm tracking-widest uppercase mb-5">Delivery Details</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-[var(--muted)] uppercase block mb-1">Name</label><input value={form.name} onChange={set('name')} className="input-base" required /></div>
              <div><label className="text-xs text-[var(--muted)] uppercase block mb-1">Phone</label><input value={form.phone} onChange={set('phone')} className="input-base" required /></div>
            </div>
            <div><label className="text-xs text-[var(--muted)] uppercase block mb-1">Email</label><input type="email" value={form.email} onChange={set('email')} className="input-base" required /></div>
            <div><label className="text-xs text-[var(--muted)] uppercase block mb-1">Address</label><input value={form.address} onChange={set('address')} className="input-base" required /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="text-xs text-[var(--muted)] uppercase block mb-1">City</label><input value={form.city} onChange={set('city')} className="input-base" /></div>
              <div><label className="text-xs text-[var(--muted)] uppercase block mb-1">State</label><input value={form.state} onChange={set('state')} className="input-base" /></div>
              <div><label className="text-xs text-[var(--muted)] uppercase block mb-1">Pincode</label><input value={form.pincode} onChange={set('pincode')} className="input-base" /></div>
            </div>
          </div>
        </div>

        {/* Summary & Payment */}
        <div>
          <div className="card p-5 mb-5">
            <h2 className="font-medium text-sm tracking-widest uppercase mb-4">Order Summary</h2>
            {items.map(i => (
              <div key={i.key} className="flex justify-between text-sm mb-2">
                <span className="text-[var(--muted)]">{i.product.name} × {i.qty}</span>
                <span>{fmtINR(i.product.price * i.qty)}</span>
              </div>
            ))}
            <div className="border-t border-[var(--border)] mt-3 pt-3 space-y-1.5">
              <div className="flex justify-between text-sm"><span className="text-[var(--muted)]">Subtotal</span><span>{fmtINR(total)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-[var(--muted)]">Shipping</span><span>{shipping === 0 ? 'FREE' : fmtINR(shipping)}</span></div>
              {settings.gstEnabled && <div className="flex justify-between text-sm"><span className="text-[var(--muted)]">GST ({settings.gstRate}%)</span><span>{fmtINR(gst)}</span></div>}
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-[var(--border)]"><span>Total</span><span>{fmtINR(grandTotal)}</span></div>
            </div>
          </div>

          <h2 className="font-medium text-sm tracking-widest uppercase mb-4">Payment</h2>
          <div className="space-y-3">
            {settings.activePaymentGateway === 'razorpay' && (
              <button onClick={handleRazorpay} disabled={paying} className="btn btn-primary w-full justify-center py-3 text-base">
                <CreditCard size={18} /> Pay with Razorpay — {fmtINR(grandTotal)}
              </button>
            )}
            {settings.activePaymentGateway === 'paytm' && (
              <button onClick={handlePaytm} disabled={paying} className="btn btn-accent w-full justify-center py-3 text-base">
                <Smartphone size={18} /> Pay with Paytm — {fmtINR(grandTotal)}
              </button>
            )}
            {settings.activePaymentGateway === 'both' && (
              <>
                <button onClick={handleRazorpay} disabled={paying} className="btn btn-primary w-full justify-center py-3"><CreditCard size={18} /> Razorpay</button>
                <button onClick={handlePaytm} disabled={paying} className="btn btn-outline w-full justify-center py-3"><Smartphone size={18} /> Paytm</button>
              </>
            )}
            <button onClick={() => placeOrder('COD')} disabled={paying} className="btn btn-outline w-full justify-center py-3">💵 Cash on Delivery</button>
          </div>
        </div>
      </div>
    </div>
  );
}
