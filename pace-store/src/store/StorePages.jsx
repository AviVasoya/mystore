import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCollection, firestoreOps } from '../hooks/useFirestore';
import { useCart } from '../contexts/CartContext';
import { useStore } from '../contexts/StoreContext';
import { useAuth } from '../contexts/AuthContext';
import { getDb } from '../firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import { Star, ShoppingBag, Heart, Shield, Truck, RotateCcw, Minus, Plus, Play, ChevronRight, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import AddressForm, { buildFullAddress } from '../components/AddressForm';

// ===== PRODUCT DETAIL =====
export function ProductDetail() {
  const { id } = useParams();
  const { config } = useStore();
  const { addItem } = useCart();
  const sym = config.currencySymbol || '₹';
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeMedia, setActiveMedia] = useState(0);
  const [wished, setWished] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const db = getDb();
        if (!db) { setLoading(false); return; }
        const snap = await getDoc(doc(db, 'products', id));
        if (snap.exists()) setProduct({ id: snap.id, ...snap.data() });
      } catch { toast.error('Failed to load product'); }
      setLoading(false);
    };
    load();
  }, [id]);

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-20 text-center"><div className="w-8 h-8 border-2 border-gray-900 border-t-transparent rounded-full animate-spin mx-auto"/></div>;
  if (!product) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center text-gray-400">
      <Package size={48} className="mx-auto mb-4 opacity-30"/>
      <p className="mb-4">Product not found</p>
      <Link to="/products" className="btn-primary inline-block rounded-xl">Browse Products</Link>
    </div>
  );

  const discount = product.comparePrice ? Math.round((1 - product.price / product.comparePrice) * 100) : null;
  const allMedia = [
    ...(product.images || []).map(url => ({ type: 'image', url })),
    ...(product.videoLinks || []).map(url => ({ type: 'video', url })),
  ];

  const getYoutubeEmbed = (url) => {
    const vid = url?.match(/(?:v=|youtu\.be\/)([^&?/]+)/)?.[1];
    return vid ? `https://www.youtube.com/embed/${vid}` : url;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="text-sm text-gray-400 mb-6 flex items-center gap-1 flex-wrap">
        <Link to="/" className="hover:text-gray-900 dark:hover:text-white">Home</Link>
        <ChevronRight size={12}/> <Link to="/products" className="hover:text-gray-900 dark:hover:text-white">Products</Link>
        <ChevronRight size={12}/> <span className="text-gray-600 dark:text-gray-300">{product.name}</span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-3">
          <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800">
            {allMedia.length === 0
              ? <div className="w-full h-full flex items-center justify-center text-gray-300 text-6xl">📦</div>
              : allMedia[activeMedia]?.type === 'video'
                ? (allMedia[activeMedia].url.includes('youtube') || allMedia[activeMedia].url.includes('youtu.be')
                    ? <iframe src={getYoutubeEmbed(allMedia[activeMedia].url)} className="w-full h-full" allowFullScreen title="video"/>
                    : <video src={allMedia[activeMedia].url} controls className="w-full h-full object-cover"/>)
                : <img src={allMedia[activeMedia]?.url} alt={product.name} className="w-full h-full object-cover"/>
            }
          </div>
          {allMedia.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              {allMedia.map((m, i) => (
                <button key={i} onClick={() => setActiveMedia(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-colors ${activeMedia === i ? 'border-gray-900 dark:border-amber-400' : 'border-transparent'}`}>
                  {m.type === 'video'
                    ? <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center"><Play size={16} className="text-gray-500"/></div>
                    : <img src={m.url} alt="" className="w-full h-full object-cover"/>}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div>
            <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">{product.category}</p>
            <h1 className="font-serif text-4xl font-light mb-3">{product.name}</h1>
            {product.rating > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex">{[...Array(5)].map((_,i) => <Star key={i} size={14} className={i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}/>)}</div>
                <span className="text-sm text-gray-500">{product.rating} ({product.reviews || 0} reviews)</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold">{sym}{product.price?.toLocaleString('en-IN')}</span>
            {product.comparePrice && <span className="text-xl text-gray-400 line-through">{sym}{product.comparePrice}</span>}
            {discount && <span className="badge bg-red-100 text-red-600 text-sm font-bold">{discount}% OFF</span>}
          </div>
          {config.gstEnabled && <p className="text-xs text-gray-400">Inclusive of {config.gstRate}% GST</p>}
          {product.description && <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{product.description}</p>}

          {product.variants?.length > 0 && product.variants.map(v => (
            <div key={v.id}>
              <p className="text-sm font-semibold mb-2">{v.name}</p>
              <div className="flex flex-wrap gap-2">
                {v.options?.split(',').map(opt => (
                  <button key={opt} onClick={() => setSelectedVariant({ ...v, selectedOption: opt.trim() })}
                    className={`px-4 py-2 border rounded-xl text-sm font-medium transition-colors ${selectedVariant?.selectedOption === opt.trim() ? 'border-gray-900 dark:border-amber-400 bg-gray-900 dark:bg-amber-400 text-white dark:text-gray-900' : 'border-gray-200 dark:border-gray-700'}`}>
                    {opt.trim()}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="flex items-center gap-3">
            <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"><Minus size={14}/></button>
              <span className="px-4 font-medium w-12 text-center">{qty}</span>
              <button onClick={() => setQty(q => q + 1)} className="px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"><Plus size={14}/></button>
            </div>
            <button onClick={() => { addItem(product, selectedVariant, qty); toast.success('Added to cart!'); }}
              className="flex-1 btn-primary rounded-xl py-3 flex items-center justify-center gap-2 text-sm">
              <ShoppingBag size={16}/> Add to Cart
            </button>
            <button onClick={() => setWished(w => !w)} className="p-3 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800">
              <Heart size={18} className={wished ? 'fill-red-500 text-red-500' : ''}/>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
            {[{icon:Shield,text:'100% Authentic'},{icon:Truck,text:'Discreet Shipping'},...(product.returnable ? [{icon:RotateCcw,text:'7-Day Returns'}] : [])].map((g,i) => (
              <div key={i} className="text-center"><g.icon size={20} className="mx-auto mb-1 text-gray-400"/><p className="text-xs text-gray-500">{g.text}</p></div>
            ))}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className={`w-2 h-2 rounded-full ${(product.stock || 0) > 0 ? 'bg-green-500' : 'bg-red-400'}`}/>
            {(product.stock || 0) > 0 ? <span className="text-green-600">In Stock ({product.stock} left)</span> : <span className="text-red-500">Out of Stock</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== CHECKOUT =====
export function Checkout() {
  const { items, total, clearCart } = useCart();
  const { config } = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();
  const sym = config.currencySymbol || '₹';
  const [step, setStep] = useState(1);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponData, setCouponData] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [address, setAddress] = useState({ name:'', phone:'', houseName:'', society:'', street:'', landmark:'', city:'', state:'', pincode:'', addressType:'home' });
  const [email, setEmail] = useState(user?.email || '');
  const [paymentMethod, setPaymentMethod] = useState('online');

  // Load saved address from profile
  useEffect(() => {
    if (!user?.uid) return;
    const load = async () => {
      try {
        const db = getDb();
        if (!db) return;
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          const d = snap.data();
          setAddress(prev => ({ ...prev, name: d.displayName || '', phone: d.phone || '', ...(d.lastAddress || {}) }));
          setEmail(d.email || user.email || '');
        }
      } catch {}
    };
    load();
  }, [user]);

  const shipping = total >= (config.freeShippingAbove || 999) ? 0 : (config.shippingCharges || 99);
  const gst = config.gstEnabled ? Math.round(total * (config.gstRate || 18) / 100) : 0;
  const finalTotal = total + gst + shipping - discount;

  const validateAddress = () => {
    if (!address.name) { toast.error('Enter your name'); return false; }
    if (!address.phone || address.phone.length < 10) { toast.error('Enter valid 10-digit phone'); return false; }
    if (!address.houseName) { toast.error('Enter house/flat name'); return false; }
    if (!address.street) { toast.error('Enter street name'); return false; }
    if (!address.state) { toast.error('Select your state'); return false; }
    if (!address.city) { toast.error('Select your city'); return false; }
    if (!address.pincode || address.pincode.length < 6) { toast.error('Enter valid 6-digit pincode'); return false; }
    return true;
  };

  const applyCoupon = async () => {
    if (!coupon.trim()) { toast.error('Enter a coupon code'); return; }
    try {
      const { getDocs, query, collection, where } = await import('firebase/firestore');
      const db = getDb();
      if (!db) { toast.error('Firebase not connected'); return; }
      const q = query(collection(db, 'discounts'), where('code', '==', coupon.toUpperCase()), where('active', '==', true));
      const snap = await getDocs(q);
      if (snap.empty) { toast.error('Invalid or expired coupon'); return; }
      const data = { id: snap.docs[0].id, ...snap.docs[0].data() };
      if (data.minOrder && total < data.minOrder) { toast.error(`Min order ${sym}${data.minOrder} required`); return; }
      if (data.maxUses && (data.usedCount || 0) >= data.maxUses) { toast.error('Coupon usage limit reached'); return; }
      let discountAmt = 0;
      if (data.type === 'percentage') discountAmt = Math.round(total * data.value / 100);
      else if (data.type === 'flat') discountAmt = Math.min(data.value, total);
      else if (data.type === 'free_shipping') discountAmt = shipping;
      setDiscount(discountAmt);
      setCouponData(data);
      toast.success(`✅ ${data.code} applied! You save ${sym}${discountAmt}`);
    } catch { toast.error('Failed to apply coupon'); }
  };

  const placeOrder = async () => {
    setPlacing(true);
    const fullAddress = buildFullAddress(address);
    const orderData = {
      userId: user?.uid || 'guest',
      customerName: address.name,
      customerEmail: email,
      shippingAddress: { ...address, fullAddress },
      items: items.map(i => ({ name: i.product.name, qty: i.qty, price: i.price, productId: i.product.id })),
      subtotal: total, gst, shipping, discount,
      couponCode: couponData?.code || null,
      total: finalTotal,
      status: 'processing',
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      deliveryPartner: null, trackingId: null, awb: null,
      notes: '',
    };

    const doPayment = async () => {
      if (paymentMethod === 'online' && config.activePaymentGateway === 'razorpay' && config.razorpay?.keyId) {
        return new Promise((resolve, reject) => {
          if (!window.Razorpay) { toast.error('Add Razorpay script to index.html'); reject('no-script'); return; }
          const options = {
            key: config.razorpay.keyId,
            amount: finalTotal * 100,
            currency: config.currency || 'INR',
            name: config.storeName,
            description: 'Order Payment',
            handler: () => resolve(true),
            modal: { ondismiss: () => reject('dismissed') },
            prefill: { name: address.name, email, contact: address.phone },
          };
          new window.Razorpay(options).open();
        });
      }
      return true;
    };

    try {
      await doPayment();
      const ref = await firestoreOps.add('orders', orderData);
      if (couponData) await firestoreOps.update('discounts', couponData.id, { usedCount: (couponData.usedCount || 0) + 1 });
      // Save address to user profile
      if (user?.uid) {
        await firestoreOps.set('users', user.uid, {
          displayName: address.name, email,
          phone: address.phone,
          lastAddress: { houseName: address.houseName, society: address.society, street: address.street, landmark: address.landmark, city: address.city, state: address.state, pincode: address.pincode, addressType: address.addressType }
        });
      }
      clearCart();
      setStep(3);
      toast.success('Order placed successfully! 🎉');
    } catch(e) {
      if (e !== 'dismissed') toast.error('Order failed. Please try again.');
    }
    setPlacing(false);
  };

  if (items.length === 0 && step !== 3) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <ShoppingBag size={48} className="mx-auto mb-4 text-gray-300"/>
      <h2 className="text-2xl font-serif mb-3">Cart is empty</h2>
      <Link to="/products" className="btn-primary inline-block rounded-xl">Shop Now</Link>
    </div>
  );

  const Summary = () => (
    <div className="space-y-4">
      <div className="card p-5 space-y-3">
        <h2 className="font-semibold">Order Summary</h2>
        {items.map(i => (
          <div key={i.key} className="flex items-center gap-3">
            {i.product.images?.[0] ? <img src={i.product.images[0]} alt="" className="w-12 h-12 rounded-lg object-cover bg-gray-100 flex-shrink-0"/>
              : <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-lg flex-shrink-0">📦</div>}
            <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{i.product.name}</p><p className="text-xs text-gray-400">×{i.qty}</p></div>
            <span className="text-sm font-bold">{sym}{(i.price * i.qty).toLocaleString('en-IN')}</span>
          </div>
        ))}
        <div className="pt-3 border-t border-gray-100 dark:border-gray-700 space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>{sym}{total.toLocaleString('en-IN')}</span></div>
          {gst > 0 && <div className="flex justify-between"><span className="text-gray-500">GST ({config.gstRate}%)</span><span>{sym}{gst}</span></div>}
          <div className="flex justify-between"><span className="text-gray-500">Shipping</span>
            <span>{shipping === 0 ? <span className="text-green-500 font-medium">FREE</span> : `${sym}${shipping}`}</span>
          </div>
          {discount > 0 && <div className="flex justify-between text-green-500"><span>Discount ({couponData?.code})</span><span>-{sym}{discount}</span></div>}
          <div className="flex justify-between font-bold text-base border-t border-gray-100 dark:border-gray-700 pt-2"><span>Total</span><span>{sym}{finalTotal.toLocaleString('en-IN')}</span></div>
        </div>
      </div>
      <div className="card p-4 space-y-2">
        <label className="text-sm font-medium block">Coupon Code</label>
        <div className="flex gap-2">
          <input className="input flex-1 text-sm uppercase tracking-wider" placeholder="Enter code" value={coupon} onChange={e => setCoupon(e.target.value.toUpperCase())} onKeyDown={e => e.key === 'Enter' && applyCoupon()}/>
          <button onClick={applyCoupon} className="btn-primary text-xs py-2 px-3 rounded-lg">Apply</button>
        </div>
        {discount > 0 && <p className="text-xs text-green-500">✓ {couponData?.code} — saving {sym}{discount}</p>}
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link to="/" className="hover:text-gray-900 dark:hover:text-white">Home</Link>
        <ChevronRight size={12}/>
        <span className="text-gray-900 dark:text-white">Checkout</span>
      </div>

      {step === 3 ? (
        <div className="text-center py-16">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">✓</div>
          <h2 className="font-serif text-3xl mb-3">Order Placed!</h2>
          <p className="text-gray-500 mb-8">Thank you, {address.name}! Your order is being processed.</p>
          <Link to="/track" className="btn-primary inline-block rounded-xl mr-3">Track Order</Link>
          <Link to="/" className="btn-outline inline-block rounded-xl">Go Home</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-5">
            {/* Step indicator */}
            <div className="flex items-center gap-3 mb-2">
              {['Address','Payment'].map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${step === i+1 ? 'bg-gray-900 dark:bg-amber-500 text-white dark:text-gray-900' : step > i+1 ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
                    {step > i+1 ? '✓' : i+1}
                  </div>
                  <span className={`text-sm ${step === i+1 ? 'font-semibold' : 'text-gray-400'}`}>{s}</span>
                  {i < 1 && <ChevronRight size={14} className="text-gray-300"/>}
                </div>
              ))}
            </div>

            {step === 1 && (
              <div className="card p-5 space-y-4">
                <h2 className="font-semibold">Shipping Address</h2>
                <div>
                  <label className="text-sm font-medium mb-1 block">Email</label>
                  <input className="input" type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)}/>
                </div>
                <AddressForm value={address} onChange={setAddress} showName={true} showPhone={true}/>
                <button onClick={() => { if (validateAddress()) setStep(2); }} className="btn-primary w-full rounded-xl mt-2">
                  Continue to Payment
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-semibold">Delivery Address</h2>
                    <button onClick={() => setStep(1)} className="text-xs text-blue-500 underline">Change</button>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-xl text-sm text-gray-600 dark:text-gray-400">
                    <p className="font-medium text-gray-900 dark:text-white">{address.name} · {address.phone}</p>
                    <p>{buildFullAddress(address)}</p>
                  </div>
                </div>
                <div className="card p-5 space-y-3">
                  <h2 className="font-semibold">Payment Method</h2>
                  {[{ v:'online', label:`Pay Online (${config.activePaymentGateway || 'Razorpay/Paytm'})`, sub:'UPI, Cards, Net Banking' },
                    { v:'cod', label:'Cash on Delivery', sub:'Pay when you receive' }].map(opt => (
                    <label key={opt.v} className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${paymentMethod === opt.v ? 'border-gray-900 dark:border-amber-400' : 'border-gray-200 dark:border-gray-700'}`}>
                      <input type="radio" name="pay" value={opt.v} checked={paymentMethod === opt.v} onChange={e => setPaymentMethod(e.target.value)}/>
                      <div>
                        <p className="font-medium text-sm">{opt.label}</p>
                        <p className="text-xs text-gray-400">{opt.sub}</p>
                      </div>
                    </label>
                  ))}
                  <button onClick={placeOrder} disabled={placing} className="btn-primary w-full rounded-xl py-3 mt-2 text-base">
                    {placing ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>Processing...</span>
                      : `Place Order — ${sym}${finalTotal.toLocaleString('en-IN')}`}
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="lg:sticky lg:top-24 lg:self-start"><Summary/></div>
        </div>
      )}
    </div>
  );
}

// ===== ORDER TRACKING =====
export function OrderTracking() {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState(null);
  const [searching, setSearching] = useState(false);
  const { config } = useStore();
  const { user } = useAuth();
  const { data: myOrders } = useCollection('orders', []);
  const sym = config.currencySymbol || '₹';
  const STEPS = ['processing','confirmed','shipped','out_for_delivery','delivered'];

  const userOrders = myOrders.filter(o => o.userId === user?.uid).slice(0, 10);

  const track = async (id) => {
    const cleanId = (id || orderId).replace('#', '').trim();
    if (!cleanId) { toast.error('Enter an order ID'); return; }
    setSearching(true);
    try {
      const db = getDb();
      if (db) {
        const snap = await getDoc(doc(db, 'orders', cleanId));
        if (snap.exists()) setOrder({ id: snap.id, ...snap.data() });
        else { toast.error('Order not found'); setOrder(null); }
      } else toast.error('Firebase not connected');
    } catch { toast.error('Failed to find order'); }
    setSearching(false);
  };

  const formatDate = (ts) => { try { return (ts?.toDate ? ts.toDate() : new Date(ts)).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }); } catch { return ''; }};
  const statusColor = { processing:'bg-yellow-100 text-yellow-700', confirmed:'bg-blue-100 text-blue-700', shipped:'bg-indigo-100 text-indigo-700', out_for_delivery:'bg-purple-100 text-purple-700', delivered:'bg-green-100 text-green-700', cancelled:'bg-red-100 text-red-700' };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-sm text-gray-400 mb-6 flex items-center gap-1">
        <Link to="/" className="hover:text-gray-900 dark:hover:text-white">Home</Link><ChevronRight size={12}/> Track Order
      </div>
      <h1 className="font-serif text-4xl font-light mb-8 text-center">Track Your Order</h1>

      <div className="card p-6 mb-6">
        <div className="flex gap-3">
          <input className="input flex-1" placeholder="Enter Order ID" value={orderId} onChange={e => setOrderId(e.target.value)} onKeyDown={e => e.key === 'Enter' && track()}/>
          <button onClick={() => track()} disabled={searching} className="btn-primary rounded-xl px-6">{searching ? '...' : 'Track'}</button>
        </div>
      </div>

      {/* User's recent orders */}
      {user && userOrders.length > 0 && !order && (
        <div className="card p-5 mb-6">
          <h2 className="font-semibold mb-3 text-sm">Your Recent Orders</h2>
          <div className="space-y-2">
            {userOrders.map(o => (
              <button key={o.id} onClick={() => { setOrderId(o.id); track(o.id); }}
                className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left">
                <div>
                  <span className="font-mono text-sm font-semibold">#{o.id?.slice(-8)}</span>
                  <span className="ml-3 text-xs text-gray-400">{formatDate(o.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge capitalize text-xs ${statusColor[o.status] || 'bg-gray-100 text-gray-500'}`}>{o.status?.replace(/_/g,' ')}</span>
                  <ChevronRight size={14} className="text-gray-400"/>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {order && (
        <div className="card p-6 space-y-6 fade-in">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h2 className="font-bold text-lg">#{order.id?.slice(-8)}</h2>
              <p className="text-sm text-gray-500">{order.customerName} · {formatDate(order.createdAt)}</p>
              {order.cancelReason && (
                <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-700 dark:text-red-400">
                  ❌ {order.cancelReason}
                </div>
              )}
            </div>
            <span className={`badge capitalize text-sm ${statusColor[order.status] || 'bg-gray-100 text-gray-500'}`}>{order.status?.replace(/_/g,' ')}</span>
          </div>

          {order.trackingId && (
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-xl text-sm">
              <span className="font-medium">Tracking: </span><span className="font-mono">{order.trackingId}</span>
              {order.deliveryPartner && <span className="ml-2 text-gray-500 capitalize">via {order.deliveryPartner}</span>}
            </div>
          )}

          {order.status !== 'cancelled' && (
            <div className="relative pl-8">
              <div className="absolute left-3 top-1 bottom-1 w-0.5 bg-gray-200 dark:bg-gray-700"/>
              {STEPS.map((s, i) => {
                const stepIdx = STEPS.indexOf(order.status);
                const done = i <= stepIdx;
                return (
                  <div key={s} className="relative mb-5 last:mb-0">
                    <div className={`absolute -left-5 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${done ? 'bg-gray-900 dark:bg-amber-500 border-gray-900 dark:border-amber-500 text-white dark:text-gray-900' : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-400'}`}>
                      {done ? '✓' : i + 1}
                    </div>
                    <p className={`font-medium capitalize text-sm ml-2 ${done ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>{s.replace(/_/g,' ')}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div>
            <h3 className="font-semibold mb-3 text-sm">Items</h3>
            {(order.items || []).map((item, i) => (
              <div key={i} className="flex justify-between text-sm py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                <span>{item.name} × {item.qty}</span>
                <span className="font-semibold">{sym}{(item.price * item.qty).toLocaleString('en-IN')}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold mt-3 text-base"><span>Total</span><span>{sym}{(order.total || 0).toLocaleString('en-IN')}</span></div>
          </div>

          <button onClick={() => setOrder(null)} className="text-sm text-gray-400 underline hover:text-gray-600">← Track another order</button>
        </div>
      )}
    </div>
  );
}

// ===== USER PROFILE =====
export function UserProfile() {
  const { user, logout } = useAuth();
  const { config } = useStore();
  const sym = config.currencySymbol || '₹';
  const navigate = useNavigate();
  const [tab, setTab] = useState('orders');
  const [saving, setSaving] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: user?.displayName || '', email: user?.email || '', phone: '', dob: '' });
  const [address, setAddress] = useState({ houseName:'', society:'', street:'', landmark:'', city:'', state:'', pincode:'', addressType:'home' });
  const { data: allOrders } = useCollection('orders', []);
  const myOrders = allOrders.filter(o => o.userId === user?.uid);

  useEffect(() => {
    if (!user?.uid) return;
    const load = async () => {
      try {
        const db = getDb();
        if (!db) return;
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          const d = snap.data();
          setProfileForm(f => ({ ...f, name: d.displayName || f.name, email: d.email || f.email, phone: d.phone || '', dob: d.dob || '' }));
          if (d.lastAddress) setAddress(d.lastAddress);
        }
      } catch {}
    };
    load();
  }, [user]);

  if (!user) { navigate('/login'); return null; }

  const saveProfile = async () => {
    setSaving(true);
    try {
      await firestoreOps.set('users', user.uid, { displayName: profileForm.name, email: profileForm.email, phone: profileForm.phone, dob: profileForm.dob });
      toast.success('Profile saved!');
    } catch { toast.error('Failed to save'); }
    setSaving(false);
  };

  const saveAddress = async () => {
    setSaving(true);
    try {
      await firestoreOps.set('users', user.uid, { lastAddress: address });
      toast.success('Address saved!');
    } catch { toast.error('Failed to save'); }
    setSaving(false);
  };

  const statusColor = { processing:'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400', confirmed:'bg-blue-100 text-blue-700', shipped:'bg-indigo-100 text-indigo-700', delivered:'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', cancelled:'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' };
  const formatDate = (ts) => { try { return (ts?.toDate ? ts.toDate() : new Date(ts)).toLocaleDateString('en-IN'); } catch { return ''; }};

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="text-sm text-gray-400 mb-6 flex items-center gap-1">
        <Link to="/" className="hover:text-gray-900 dark:hover:text-white">Home</Link><ChevronRight size={12}/> My Account
      </div>
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900 dark:to-amber-800 flex items-center justify-center font-bold text-2xl text-amber-700 dark:text-amber-300">
          {profileForm.name?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
        </div>
        <div>
          <h1 className="font-serif text-3xl font-light">{profileForm.name || 'My Account'}</h1>
          <p className="text-gray-400 text-sm">{user?.email}</p>
        </div>
      </div>

      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700 mb-6 overflow-x-auto scrollbar-hide">
        {['orders','profile','addresses','wishlist'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2.5 text-sm font-medium capitalize whitespace-nowrap transition-colors ${tab === t ? 'border-b-2 border-gray-900 dark:border-amber-400 text-gray-900 dark:text-amber-400' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}>{t}</button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="space-y-3">
          {myOrders.length === 0 ? (
            <div className="card p-12 text-center text-gray-400">
              <ShoppingBag size={40} className="mx-auto mb-3 opacity-30"/>
              <p>No orders yet</p>
              <Link to="/products" className="btn-primary mt-4 inline-block rounded-xl text-sm">Shop Now</Link>
            </div>
          ) : myOrders.map(o => (
            <div key={o.id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-mono font-bold">#{o.id?.slice(-8)}</div>
                <div className="text-sm text-gray-500">{formatDate(o.createdAt)} · {(o.items||[]).map(i => i.name).join(', ').slice(0, 40)}</div>
                {o.cancelReason && <div className="text-xs text-red-500 mt-1">{o.cancelReason}</div>}
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className={`badge capitalize text-xs ${statusColor[o.status] || 'bg-gray-100 text-gray-600'}`}>{o.status?.replace(/_/g,' ')}</span>
                <span className="font-bold">{sym}{(o.total||0).toLocaleString('en-IN')}</span>
                <Link to="/track" className="text-xs underline text-gray-500 hover:text-gray-900">Track</Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'profile' && (
        <div className="card p-6 space-y-4 max-w-lg">
          <h2 className="font-semibold">Personal Information</h2>
          <div><label className="text-sm font-medium mb-1 block">Full Name</label><input className="input" value={profileForm.name} onChange={e => setProfileForm(f => ({...f, name: e.target.value}))}/></div>
          <div><label className="text-sm font-medium mb-1 block">Email</label><input className="input" type="email" value={profileForm.email} onChange={e => setProfileForm(f => ({...f, email: e.target.value}))}/></div>
          <div><label className="text-sm font-medium mb-1 block">Phone</label><input className="input" maxLength={10} value={profileForm.phone} onChange={e => setProfileForm(f => ({...f, phone: e.target.value.replace(/\D/,'')}))}/></div>
          <div><label className="text-sm font-medium mb-1 block">Date of Birth</label><input className="input" type="date" value={profileForm.dob} onChange={e => setProfileForm(f => ({...f, dob: e.target.value}))}/></div>
          <button disabled={saving} onClick={saveProfile} className="btn-primary rounded-xl">{saving ? 'Saving...' : 'Save Changes'}</button>
          <button onClick={() => { logout(); navigate('/'); toast.success('Logged out'); }} className="w-full py-2.5 text-sm text-red-500 border border-red-200 dark:border-red-900 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">Sign Out</button>
        </div>
      )}

      {tab === 'addresses' && (
        <div className="card p-6 max-w-lg space-y-4">
          <h2 className="font-semibold">Saved Address</h2>
          <AddressForm value={address} onChange={setAddress} showName={false} showPhone={false}/>
          <button disabled={saving} onClick={saveAddress} className="btn-primary rounded-xl mt-2">{saving ? 'Saving...' : 'Save Address'}</button>
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="card p-12 text-center text-gray-400">
          <Heart size={40} className="mx-auto mb-3 opacity-30 text-red-300"/>
          <p>Your wishlist is empty</p>
          <Link to="/products" className="btn-primary mt-4 inline-block rounded-xl text-sm">Browse Products</Link>
        </div>
      )}
    </div>
  );
}

// ===== LOGIN =====
export function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', password:'', confirmPassword:'' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const set = (k, v) => setForm(f => ({...f, [k]: v}));

  const sendReset = async () => {
    if (!forgotEmail) { toast.error('Enter your email'); return; }
    try {
      const { sendPasswordResetEmail } = await import('firebase/auth');
      const { getAuthInstance } = await import('../firebase/config');
      const auth = getAuthInstance();
      if (!auth) { toast.error('Firebase not configured'); return; }
      await sendPasswordResetEmail(auth, forgotEmail);
      setForgotSent(true);
      toast.success('Reset email sent! Check your inbox.');
    } catch(e) {
      toast.error(e.code === 'auth/user-not-found' ? 'No account with this email' : e.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isRegister && form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      if (isRegister) {
        const result = await register(form.email, form.password, form.name);
        await firestoreOps.set('users', result.user.uid, { displayName: form.name, email: form.email, createdAt: new Date().toISOString() });
        toast.success('Account created! Welcome 🎉');
      } else {
        await login(form.email, form.password);
        toast.success('Welcome back!');
      }
      navigate('/profile');
    } catch(err) {
      const msg = err.code === 'auth/invalid-credential' ? 'Invalid email or password'
        : err.code === 'auth/email-already-in-use' ? 'Email already registered — sign in instead'
        : err.code === 'auth/weak-password' ? 'Password must be at least 6 characters'
        : err.code === 'auth/too-many-requests' ? 'Too many attempts. Try again later.'
        : err.message;
      toast.error(msg);
    }
    setLoading(false);
  };

  if (forgotMode) return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl font-light mb-2">Reset Password</h1>
          <p className="text-gray-400 text-sm">We'll send a reset link to your email</p>
        </div>
        <div className="card p-7 space-y-4">
          {forgotSent ? (
            <div className="text-center py-4">
              <div className="text-4xl mb-3">📧</div>
              <p className="font-medium">Check your email!</p>
              <p className="text-sm text-gray-500 mt-1">We sent a reset link to {forgotEmail}</p>
              <button onClick={() => { setForgotMode(false); setForgotSent(false); }} className="mt-4 text-sm text-blue-500 underline">Back to Sign In</button>
            </div>
          ) : (
            <>
              <div><label className="text-sm font-medium mb-1 block">Email Address</label><input className="input" type="email" placeholder="you@email.com" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)}/></div>
              <button onClick={sendReset} className="btn-primary w-full rounded-xl py-3">Send Reset Link</button>
              <button onClick={() => setForgotMode(false)} className="w-full text-center text-sm text-gray-500 hover:text-gray-700">← Back to Sign In</button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-sm text-gray-400 mb-6 text-center"><Link to="/" className="hover:text-gray-900 dark:hover:text-white">← Back to Home</Link></div>
        <div className="text-center mb-8">
          <h1 className="font-serif text-4xl font-light mb-2">{isRegister ? 'Create Account' : 'Welcome Back'}</h1>
          <p className="text-gray-400 text-sm">{isRegister ? 'Join us today' : 'Sign in to your account'}</p>
        </div>
        <div className="card p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && <div><label className="text-sm font-medium mb-1 block">Full Name</label><input className="input" placeholder="Your name" required value={form.name} onChange={e => set('name', e.target.value)}/></div>}
            <div><label className="text-sm font-medium mb-1 block">Email</label><input className="input" type="email" placeholder="you@email.com" required value={form.email} onChange={e => set('email', e.target.value)}/></div>
            <div>
              <label className="text-sm font-medium mb-1 block">Password</label>
              <div className="relative">
                <input className="input pr-10" type={showPass ? 'text' : 'password'} placeholder="Min 6 characters" required value={form.password} onChange={e => set('password', e.target.value)}/>
                <button type="button" onClick={() => setShowPass(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">{showPass ? '🙈' : '👁️'}</button>
              </div>
            </div>
            {isRegister && (
              <div>
                <label className="text-sm font-medium mb-1 block">Confirm Password</label>
                <input className="input" type={showPass ? 'text' : 'password'} placeholder="Re-enter password" required value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)}/>
                {form.confirmPassword && form.password !== form.confirmPassword && <p className="text-xs text-red-500 mt-1">Passwords do not match</p>}
                {form.confirmPassword && form.password === form.confirmPassword && <p className="text-xs text-green-500 mt-1">✓ Passwords match</p>}
              </div>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full rounded-xl py-3">
              {loading ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>Please wait...</span>
                : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>
          {!isRegister && (
            <button onClick={() => setForgotMode(true)} className="block text-center text-sm text-gray-400 hover:text-gray-600 mt-3 w-full">Forgot password?</button>
          )}
          <p className="text-center text-sm text-gray-500 mt-4">
            {isRegister ? 'Already have an account? ' : 'New here? '}
            <button onClick={() => setIsRegister(r => !r)} className="text-gray-900 dark:text-amber-400 font-semibold hover:underline">{isRegister ? 'Sign In' : 'Create Account'}</button>
          </p>
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            <Link to="/admin/login" className="block text-center text-xs text-gray-400 hover:text-gray-600">Admin Panel →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
