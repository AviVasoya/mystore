import { useState, useCallback } from 'react';
import { useStore } from '../../contexts/StoreContext';
import { useDropzone } from 'react-dropzone';
import { initFirebase, getFirebaseConfig, getStorageInstance, isFirebaseConfigured } from '../../firebase/config';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Save, Eye, EyeOff, CheckCircle, XCircle, ToggleLeft, ToggleRight, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadToCloudinary } from '../../utils/uploadImage';
// ===== STORE SETTINGS =====
export function StoreSettings() {
  const { config, updateConfig } = useStore();
  const [form, setForm] = useState({ ...config });
  const [saving, setSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const onLogoDrop = useCallback(async ([file]) => {
    if (!file) return;
    setLogoUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      set('logo', url);
      toast.success('Logo uploaded!');
    } catch(e) { toast.error('Upload failed: ' + e.message); }
    setLogoUploading(false);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop: onLogoDrop, accept: { 'image/*': [] }, maxFiles: 1 });

  const save = () => {
    setSaving(true);
    updateConfig(form);
    setTimeout(() => { setSaving(false); toast.success('Store settings saved!'); }, 400);
  };

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Store Settings</h1>
        <button onClick={save} disabled={saving} className="btn-primary flex items-center gap-2 rounded-lg">
          <Save size={14}/> {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold">Brand Identity</h2>
          <div><label className="text-sm font-medium mb-1 block">Store Name</label><input className="input" value={form.storeName || ''} onChange={e => set('storeName', e.target.value)}/></div>
          <div><label className="text-sm font-medium mb-1 block">Tagline</label><input className="input" value={form.tagline || ''} onChange={e => set('tagline', e.target.value)}/></div>
          <div>
            <label className="text-sm font-medium mb-2 block">Store Logo</label>
            <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${isDragActive ? 'border-gray-900 bg-gray-50 dark:bg-gray-800' : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'}`}>
              <input {...getInputProps()}/>
              {logoUploading ? <p className="text-sm text-blue-500 animate-pulse">Uploading to Firebase...</p>
              : form.logo ? (
                <div className="flex flex-col items-center gap-2">
                  <img src={form.logo} alt="logo" className="h-16 object-contain rounded-lg"/>
                  <span className="text-xs text-gray-400">Click or drag to change</span>
                </div>
              ) : (
                <div><Upload size={24} className="mx-auto mb-2 text-gray-400"/><p className="text-sm text-gray-400">Upload logo (PNG, SVG, JPG)</p></div>
              )}
            </div>
            {form.logo && <button onClick={() => set('logo', '')} className="mt-2 text-xs text-red-500 hover:text-red-700">Remove logo</button>}
          </div>
          <div><label className="text-sm font-medium mb-1 block">Announcement Text</label><input className="input" value={form.announcementText || ''} onChange={e => set('announcementText', e.target.value)}/></div>
        </div>

        <div className="card p-5 space-y-4">
          <h2 className="font-semibold">Contact & Currency</h2>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium mb-1 block">Currency</label>
              <select className="input" value={form.currency || 'INR'} onChange={e => set('currency', e.target.value)}>
                <option value="INR">INR (₹)</option><option value="USD">USD ($)</option><option value="EUR">EUR (€)</option>
              </select>
            </div>
            <div><label className="text-sm font-medium mb-1 block">Symbol</label><input className="input" value={form.currencySymbol || '₹'} onChange={e => set('currencySymbol', e.target.value)}/></div>
          </div>
          <div><label className="text-sm font-medium mb-1 block">Contact Email</label><input className="input" type="email" value={form.contactEmail || ''} onChange={e => set('contactEmail', e.target.value)}/></div>
          <div><label className="text-sm font-medium mb-1 block">Contact Phone</label><input className="input" value={form.contactPhone || ''} onChange={e => set('contactPhone', e.target.value)}/></div>
          <div><label className="text-sm font-medium mb-1 block">Warehouse Address</label><textarea className="input" rows={2} value={form.address || ''} onChange={e => set('address', e.target.value)}/></div>
        </div>

        <div className="card p-5 space-y-4">
          <h2 className="font-semibold">Hero Banner</h2>
          <div><label className="text-sm font-medium mb-1 block">Hero Title</label><input className="input" value={form.heroTitle || ''} onChange={e => set('heroTitle', e.target.value)}/></div>
          <div><label className="text-sm font-medium mb-1 block">Hero Subtitle</label><input className="input" value={form.heroSubtitle || ''} onChange={e => set('heroSubtitle', e.target.value)}/></div>
          <div><label className="text-sm font-medium mb-1 block">Banner Image URL</label><input className="input" placeholder="https://..." value={form.heroBanner || ''} onChange={e => set('heroBanner', e.target.value)}/></div>
          {form.heroBanner && <img src={form.heroBanner} alt="banner" className="w-full h-32 object-cover rounded-xl"/>}
        </div>

        <div className="card p-5 space-y-4">
          <h2 className="font-semibold">Shipping</h2>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium mb-1 block">Shipping Charge (₹)</label><input className="input" type="number" value={form.shippingCharges || 99} onChange={e => set('shippingCharges', parseFloat(e.target.value))}/></div>
            <div><label className="text-sm font-medium mb-1 block">Free Shipping Above (₹)</label><input className="input" type="number" value={form.freeShippingAbove || 999} onChange={e => set('freeShippingAbove', parseFloat(e.target.value))}/></div>
          </div>
          <p className="text-xs text-gray-400">Set to 0 for always free shipping</p>
          <label className="flex items-center justify-between">
            <span className="text-sm">Allow Guest Checkout</span>
            <button onClick={() => set('allowGuestCheckout', !form.allowGuestCheckout)}>
              {form.allowGuestCheckout ? <ToggleRight size={28} className="text-green-500"/> : <ToggleLeft size={28} className="text-gray-400"/>}
            </button>
          </label>
        </div>
      </div>
    </div>
  );
}

// ===== THEME SETTINGS =====
export function ThemeSettings() {
  const { config, updateConfig } = useStore();
  const [form, setForm] = useState({ ...config });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const save = () => { updateConfig(form); toast.success('Theme saved! Refresh store to see changes.'); };

  const PRESETS = [
    { name: 'Classic Dark', primary: '#0a0a0a', accent: '#c8a96e' },
    { name: 'Rose Gold', primary: '#1a1a1a', accent: '#d4a0a0' },
    { name: 'Ocean', primary: '#0f3460', accent: '#e94560' },
    { name: 'Forest', primary: '#1b4332', accent: '#52b788' },
    { name: 'Lavender', primary: '#6c63ff', accent: '#f5a623' },
    { name: 'Crimson', primary: '#7b1a1a', accent: '#e8c547' },
  ];

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Theme & Design</h1>
        <button onClick={save} className="btn-primary flex items-center gap-2 rounded-lg"><Save size={14}/> Save Theme</button>
      </div>
      <div className="card p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-sm text-blue-700 dark:text-blue-400">
        💡 After saving, refresh the store page to see color changes applied.
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold">Color Presets</h2>
          <div className="grid grid-cols-3 gap-2">
            {PRESETS.map(p => (
              <button key={p.name} onClick={() => { set('primaryColor', p.primary); set('accentColor', p.accent); }}
                className={`p-3 rounded-xl border-2 text-left transition-all ${form.primaryColor === p.primary ? 'border-blue-500' : 'border-gray-200 dark:border-gray-700'}`}>
                <div className="flex gap-1.5 mb-1.5">
                  <div className="w-4 h-4 rounded-full" style={{ background: p.primary }}/>
                  <div className="w-4 h-4 rounded-full" style={{ background: p.accent }}/>
                </div>
                <span className="text-xs font-medium">{p.name}</span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-sm font-medium mb-1 block">Primary Color</label>
              <div className="flex gap-2"><input type="color" className="w-10 h-9 rounded border cursor-pointer" value={form.primaryColor || '#0a0a0a'} onChange={e => set('primaryColor', e.target.value)}/><input className="input flex-1 text-sm font-mono" value={form.primaryColor || '#0a0a0a'} onChange={e => set('primaryColor', e.target.value)}/></div>
            </div>
            <div><label className="text-sm font-medium mb-1 block">Accent Color</label>
              <div className="flex gap-2"><input type="color" className="w-10 h-9 rounded border cursor-pointer" value={form.accentColor || '#c8a96e'} onChange={e => set('accentColor', e.target.value)}/><input className="input flex-1 text-sm font-mono" value={form.accentColor || '#c8a96e'} onChange={e => set('accentColor', e.target.value)}/></div>
            </div>
          </div>
        </div>
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold">Live Preview</h2>
          <div className="rounded-xl overflow-hidden" style={{ background: form.primaryColor || '#0a0a0a', minHeight: 160 }}>
            <div className="p-8 text-center">
              <div className="text-xl font-bold text-white mb-2">{form.storeName || 'Store Name'}</div>
              <div className="text-sm text-white/70 mb-4">{form.heroTitle || 'Hero Title'}</div>
              <button className="px-5 py-2 text-sm font-semibold rounded" style={{ background: form.accentColor || '#c8a96e', color: form.primaryColor || '#0a0a0a' }}>Shop Now</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== PAYMENT SETTINGS =====
export function PaymentSettings() {
  const { config, updateConfig, updateNestedConfig } = useStore();
  const [show, setShow] = useState({});
  const toggleShow = (k) => setShow(s => ({ ...s, [k]: !s[k] }));
  const setGateway = (gw) => { updateConfig({ activePaymentGateway: gw }); toast.success(`${gw} is now active`); };
  const updateRazorpay = (k, v) => updateNestedConfig('razorpay', { [k]: v });
  const updatePaytm = (k, v) => updateNestedConfig('paytm', { [k]: v });

  return (
    <div className="space-y-5 fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Payment Gateways</h1>
      <div className="card p-4 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700 text-sm text-amber-700 dark:text-amber-400">
        ⚡ To enable Razorpay, uncomment the script in <code className="bg-amber-100 dark:bg-amber-900 px-1 rounded">index.html</code>:
        <code className="block mt-1 text-xs bg-amber-100 dark:bg-amber-900 px-2 py-1 rounded">{'<script src="https://checkout.razorpay.com/v1/checkout.js"></script>'}</code>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Razorpay */}
        <div className={`card p-5 space-y-4 ${config.activePaymentGateway === 'razorpay' ? 'ring-2 ring-blue-500' : ''}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">R</div>
              <div><h2 className="font-semibold">Razorpay</h2>{config.activePaymentGateway === 'razorpay' && <span className="badge bg-green-100 text-green-700 text-[10px]">✓ Active</span>}</div>
            </div>
            <button onClick={() => setGateway('razorpay')} className={`px-4 py-1.5 rounded-lg text-sm font-medium ${config.activePaymentGateway === 'razorpay' ? 'bg-green-500 text-white' : 'border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
              {config.activePaymentGateway === 'razorpay' ? 'Active' : 'Set Active'}
            </button>
          </div>
          <div><label className="text-sm font-medium mb-1 block">Key ID</label>
            <div className="relative"><input className="input pr-10" type={show.rzKeyId ? 'text' : 'password'} placeholder="rzp_live_xxxx" value={config.razorpay?.keyId || ''} onChange={e => updateRazorpay('keyId', e.target.value)}/>
              <button onClick={() => toggleShow('rzKeyId')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{show.rzKeyId ? <EyeOff size={14}/> : <Eye size={14}/>}</button>
            </div>
          </div>
          <div><label className="text-sm font-medium mb-1 block">Key Secret</label>
            <div className="relative"><input className="input pr-10" type={show.rzSecret ? 'text' : 'password'} placeholder="Secret key" value={config.razorpay?.keySecret || ''} onChange={e => updateRazorpay('keySecret', e.target.value)}/>
              <button onClick={() => toggleShow('rzSecret')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{show.rzSecret ? <EyeOff size={14}/> : <Eye size={14}/>}</button>
            </div>
          </div>
          <p className="text-xs text-gray-400">Get keys from <a href="https://dashboard.razorpay.com/app/keys" target="_blank" className="underline text-blue-500">Razorpay Dashboard → API Keys</a></p>
        </div>

        {/* Paytm */}
        <div className={`card p-5 space-y-4 ${config.activePaymentGateway === 'paytm' ? 'ring-2 ring-blue-500' : ''}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center text-white font-bold text-sm">P</div>
              <div><h2 className="font-semibold">Paytm</h2>{config.activePaymentGateway === 'paytm' && <span className="badge bg-green-100 text-green-700 text-[10px]">✓ Active</span>}</div>
            </div>
            <button onClick={() => setGateway('paytm')} className={`px-4 py-1.5 rounded-lg text-sm font-medium ${config.activePaymentGateway === 'paytm' ? 'bg-green-500 text-white' : 'border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
              {config.activePaymentGateway === 'paytm' ? 'Active' : 'Set Active'}
            </button>
          </div>
          <div><label className="text-sm font-medium mb-1 block">Merchant ID</label><input className="input" placeholder="PAYTM_MERCHANT_ID" value={config.paytm?.merchantId || ''} onChange={e => updatePaytm('merchantId', e.target.value)}/></div>
          <div><label className="text-sm font-medium mb-1 block">Merchant Key</label>
            <div className="relative"><input className="input pr-10" type={show.paytmKey ? 'text' : 'password'} placeholder="Merchant Key" value={config.paytm?.merchantKey || ''} onChange={e => updatePaytm('merchantKey', e.target.value)}/>
              <button onClick={() => toggleShow('paytmKey')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{show.paytmKey ? <EyeOff size={14}/> : <Eye size={14}/>}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== DELIVERY SETTINGS =====
export function DeliverySettings() {
  const { config, updateConfig, updateNestedConfig } = useStore();
  const [show, setShow] = useState({});
  const setActive = (partner) => { updateConfig({ activeDeliveryPartner: partner }); toast.success(`${partner} set as default`); };
  const updatePartner = (partner, key, val) => updateNestedConfig('deliveryPartners', { [partner]: { ...(config.deliveryPartners?.[partner] || {}), [key]: val } });
  const togglePartner = (partner) => updatePartner(partner, 'enabled', !config.deliveryPartners?.[partner]?.enabled);

  const PARTNERS = [
    { id: 'delhivery', name: 'Delhivery', color: 'bg-red-600', fields: [{ k: 'token', label: 'API Token', secret: true }, { k: 'warehouseName', label: 'Warehouse Name' }, { k: 'returnPin', label: 'Return Pincode' }] },
    { id: 'shiprocket', name: 'Shiprocket', color: 'bg-orange-500', fields: [{ k: 'email', label: 'Email' }, { k: 'password', label: 'Password', secret: true }, { k: 'channelId', label: 'Channel ID' }] },
    { id: 'xpressbees', name: 'XpressBees', color: 'bg-yellow-500', fields: [{ k: 'userId', label: 'User ID' }, { k: 'password', label: 'Password', secret: true }, { k: 'accountCode', label: 'Account Code' }] },
    { id: 'bluedart', name: 'BlueDart', color: 'bg-blue-700', fields: [{ k: 'loginId', label: 'Login ID' }, { k: 'licenseKey', label: 'License Key', secret: true }, { k: 'version', label: 'API Version' }] },
  ];

  return (
    <div className="space-y-5 fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Delivery Partners</h1>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {PARTNERS.map(p => {
          const pc = config.deliveryPartners?.[p.id] || {};
          const isActive = config.activeDeliveryPartner === p.id;
          return (
            <div key={p.id} className={`card p-5 space-y-4 ${isActive ? 'ring-2 ring-blue-500' : ''}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 ${p.color} rounded-xl flex items-center justify-center text-white font-bold`}>{p.name[0]}</div>
                  <div><h2 className="font-semibold">{p.name}</h2>{isActive && <span className="badge bg-green-100 text-green-700 text-[10px]">✓ Default</span>}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => togglePartner(p.id)}>{pc.enabled ? <ToggleRight size={28} className="text-green-500"/> : <ToggleLeft size={28} className="text-gray-400"/>}</button>
                  {pc.enabled && <button onClick={() => setActive(p.id)} className={`px-3 py-1 rounded-lg text-xs font-medium ${isActive ? 'bg-green-500 text-white' : 'border border-gray-300 dark:border-gray-600'}`}>{isActive ? 'Default' : 'Set Default'}</button>}
                </div>
              </div>
              {pc.enabled && p.fields.map(f => (
                <div key={f.k}>
                  <label className="text-sm font-medium mb-1 block">{f.label}</label>
                  <div className="relative">
                    <input className="input pr-10" type={f.secret && !show[`${p.id}_${f.k}`] ? 'password' : 'text'} placeholder={f.label} value={pc[f.k] || ''} onChange={e => updatePartner(p.id, f.k, e.target.value)}/>
                    {f.secret && <button onClick={() => setShow(s => ({ ...s, [`${p.id}_${f.k}`]: !s[`${p.id}_${f.k}`] }))} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{show[`${p.id}_${f.k}`] ? <EyeOff size={14}/> : <Eye size={14}/>}</button>}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ===== GST SETTINGS =====
export function GSTSettings() {
  const { config, updateConfig } = useStore();
  const [gstEnabled, setGstEnabled] = useState(config.gstEnabled ?? true);
  const [gstRate, setGstRate] = useState(config.gstRate || 18);
  const [gstNumber, setGstNumber] = useState(config.gstNumber || '');
  const save = () => { updateConfig({ gstEnabled, gstRate, gstNumber }); toast.success('GST settings saved!'); };

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">GST & Tax</h1>
        <button onClick={save} className="btn-primary flex items-center gap-2 rounded-lg"><Save size={14}/> Save</button>
      </div>
      <div className="card p-5 space-y-4 max-w-lg">
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
          <div><div className="font-medium">Enable GST</div><div className="text-sm text-gray-500">Show GST on invoices & checkout</div></div>
          <button onClick={() => setGstEnabled(e => !e)}>{gstEnabled ? <ToggleRight size={32} className="text-green-500"/> : <ToggleLeft size={32} className="text-gray-400"/>}</button>
        </div>
        {gstEnabled && (
          <>
            <div><label className="text-sm font-medium mb-1 block">GSTIN Number</label><input className="input font-mono" placeholder="22AAAAA0000A1Z5" value={gstNumber} onChange={e => setGstNumber(e.target.value)} maxLength={15}/></div>
            <div><label className="text-sm font-medium mb-1 block">Default GST Rate</label>
              <select className="input" value={gstRate} onChange={e => setGstRate(parseInt(e.target.value))}>
                {[0, 5, 12, 18, 28].map(r => <option key={r} value={r}>{r}% {r === 0 ? '(Exempt)' : ''}</option>)}
              </select>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-2 text-sm">
              <p className="text-xs text-gray-400 font-medium mb-2">Preview on ₹1,000:</p>
              <div className="flex justify-between"><span className="text-gray-500">Price</span><span>₹1,000</span></div>
              <div className="flex justify-between"><span className="text-gray-500">CGST ({gstRate/2}%)</span><span>₹{(1000*gstRate/2/100).toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">SGST ({gstRate/2}%)</span><span>₹{(1000*gstRate/2/100).toFixed(2)}</span></div>
              <div className="flex justify-between font-bold border-t border-gray-200 dark:border-gray-700 pt-2"><span>Total</span><span>₹{(1000 + 1000*gstRate/100).toFixed(2)}</span></div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ===== API SETTINGS =====
export function APISettings() {
  const [firebaseConfig, setFirebaseConfig] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pace_firebase_config') || '{}'); } catch { return {}; }
  });
  const [show, setShow] = useState({});
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [jsonInput, setJsonInput] = useState('');
  const configured = isFirebaseConfigured();

  const setField = (k, v) => setFirebaseConfig(f => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      localStorage.setItem('pace_firebase_config', JSON.stringify(firebaseConfig));
      const success = initFirebase(firebaseConfig);
      if (success) {
        toast.success('Firebase configured! Reloading...');
        setTimeout(() => window.location.reload(), 1500);
      } else {
        toast.error('Invalid config — check your keys');
      }
    } catch(e) { toast.error(e.message); }
    setSaving(false);
  };

  const test = async () => {
    setTesting(true); setTestResult(null);
    try {
      const success = initFirebase(firebaseConfig);
      setTestResult(success ? 'success' : 'error');
      toast[success ? 'success' : 'error'](success ? '✅ Firebase connected!' : '❌ Connection failed — check keys');
    } catch { setTestResult('error'); }
    setTesting(false);
  };

  const pasteJson = () => {
    try {
      const clean = jsonInput.trim().replace(/^const\s+\w+\s*=\s*/, '').replace(/;$/, '');
      const parsed = JSON.parse(clean);
      const cfg = parsed.apiKey ? parsed : (parsed.firebaseConfig || parsed);
      if (!cfg.apiKey) { toast.error('Could not find apiKey in pasted config'); return; }
      setFirebaseConfig(cfg);
      setJsonInput('');
      toast.success('Config parsed! Click Save to apply.');
    } catch { toast.error('Invalid JSON — paste only the config object {}'); }
  };

  const FIELDS = [
    { k: 'apiKey', label: 'API Key', secret: true },
    { k: 'authDomain', label: 'Auth Domain' },
    { k: 'projectId', label: 'Project ID' },
    { k: 'storageBucket', label: 'Storage Bucket' },
    { k: 'messagingSenderId', label: 'Messaging Sender ID' },
    { k: 'appId', label: 'App ID', secret: true },
  ];

  return (
    <div className="space-y-5 fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">API Configuration</h1>

      {/* Connection Status */}
      <div className={`card p-4 flex items-center gap-3 ${configured ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'}`}>
        {configured ? <CheckCircle size={20} className="text-green-500 flex-shrink-0"/> : <XCircle size={20} className="text-red-500 flex-shrink-0"/>}
        <div>
          <p className={`font-medium text-sm ${configured ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
            Firebase: {configured ? 'Connected ✅' : 'Not connected ❌'}
          </p>
          {!configured && <p className="text-xs text-red-500 mt-0.5">Paste your config below and save</p>}
        </div>
      </div>

      {/* .env notice */}
      <div className="card p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-sm text-blue-700 dark:text-blue-400">
        <p className="font-medium mb-1">Using .env file?</p>
        <p>Make sure your <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">.env</code> file has keys starting with <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">VITE_FIREBASE_</code> (e.g. <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">VITE_FIREBASE_API_KEY</code>) and restart the server with <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">npm run dev</code></p>
      </div>

      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="font-semibold">Firebase Config</h2>
          <div className="flex gap-2 items-center">
            <button onClick={test} disabled={testing} className="btn-outline text-xs py-1.5 rounded-lg px-4">{testing ? 'Testing...' : 'Test Connection'}</button>
            {testResult === 'success' && <CheckCircle size={18} className="text-green-500"/>}
            {testResult === 'error' && <XCircle size={18} className="text-red-500"/>}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Paste Full Config JSON</label>
          <textarea className="input font-mono text-xs" rows={6}
            placeholder={`Paste your Firebase config object here:\n{\n  "apiKey": "AIzaSy...",\n  "authDomain": "yourapp.firebaseapp.com",\n  "projectId": "yourapp",\n  "storageBucket": "yourapp.appspot.com",\n  "messagingSenderId": "123456",\n  "appId": "1:123:web:abc"\n}`}
            value={jsonInput} onChange={e => setJsonInput(e.target.value)}/>
          <button onClick={pasteJson} disabled={!jsonInput.trim()} className="mt-2 text-sm text-blue-600 hover:text-blue-800 underline disabled:opacity-40">
            ↳ Parse & Fill Fields Below
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FIELDS.map(f => (
            <div key={f.k}>
              <label className="text-sm font-medium mb-1 block">{f.label}</label>
              <div className="relative">
                <input className="input pr-10 font-mono text-xs" type={f.secret && !show[f.k] ? 'password' : 'text'} placeholder={f.label} value={firebaseConfig[f.k] || ''} onChange={e => setField(f.k, e.target.value)}/>
                {f.secret && <button onClick={() => setShow(s => ({ ...s, [f.k]: !s[f.k] }))} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{show[f.k] ? <EyeOff size={14}/> : <Eye size={14}/>}</button>}
              </div>
            </div>
          ))}
        </div>

        <button onClick={save} disabled={saving} className="btn-primary w-full flex items-center justify-center gap-2 rounded-lg py-3">
          <Save size={14}/> {saving ? 'Saving & Reloading...' : 'Save & Initialize Firebase'}
        </button>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold mb-3">How to get Firebase config</h2>
        <ol className="space-y-2 text-sm text-gray-600 dark:text-gray-400 list-decimal list-inside">
          <li>Go to <a href="https://console.firebase.google.com" target="_blank" className="text-blue-500 underline">console.firebase.google.com</a></li>
          <li>Open your project → click ⚙️ gear icon → <strong>Project Settings</strong></li>
          <li>Scroll to <strong>"Your apps"</strong> section</li>
          <li>Click your web app → copy the <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">firebaseConfig</code> object</li>
          <li>Paste it in the box above → Parse → Save</li>
        </ol>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold mb-3">Default Admin Credentials</h2>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-xl p-4 text-sm space-y-1">
          <p className="font-medium text-yellow-800 dark:text-yellow-300">⚠️ Change after first login</p>
          <p className="font-mono text-yellow-700 dark:text-yellow-400">Email: admin@pace.store</p>
          <p className="font-mono text-yellow-700 dark:text-yellow-400">Password: Admin@1234</p>
        </div>
      </div>
    </div>
  );
}

// ===== CATEGORIES SETTINGS =====
export function CategoriesSettings() {
  const { config, updateConfig } = useStore();
  const [cats, setCats] = useState(config.categories || ['Men', 'Women']);
  const [newCat, setNewCat] = useState('');

  const add = () => {
    const trimmed = newCat.trim();
    if (!trimmed) { toast.error('Enter a category name'); return; }
    if (cats.includes(trimmed)) { toast.error('Already exists'); return; }
    setCats(c => [...c, trimmed]);
    setNewCat('');
  };

  const remove = (cat) => setCats(c => c.filter(x => x !== cat));

  const moveUp = (i) => { if (i === 0) return; const a = [...cats]; [a[i-1], a[i]] = [a[i], a[i-1]]; setCats(a); };
  const moveDown = (i) => { if (i === cats.length - 1) return; const a = [...cats]; [a[i], a[i+1]] = [a[i+1], a[i]]; setCats(a); };

  const save = () => {
    if (cats.length === 0) { toast.error('Need at least one category'); return; }
    updateConfig({ categories: cats });
    toast.success('Categories saved!');
  };

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Categories</h1>
          <p className="text-sm text-gray-500 mt-1">These appear in the nav, homepage, and product filters.</p>
        </div>
        <button onClick={save} className="btn-primary flex items-center gap-2 rounded-lg"><Save size={14}/> Save</button>
      </div>

      <div className="card p-5 max-w-lg space-y-4">
        <div className="flex gap-2">
          <input className="input flex-1" placeholder="e.g. Men, Women, Accessories" value={newCat} onChange={e => setNewCat(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()}/>
          <button onClick={add} className="btn-primary rounded-lg px-5">Add</button>
        </div>

        <div className="space-y-2">
          {cats.map((cat, i) => (
            <div key={cat} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <div className="flex flex-col gap-0.5">
                <button onClick={() => moveUp(i)} className="text-gray-400 hover:text-gray-700 leading-none text-xs">▲</button>
                <button onClick={() => moveDown(i)} className="text-gray-400 hover:text-gray-700 leading-none text-xs">▼</button>
              </div>
              <span className="flex-1 font-medium text-sm">{cat}</span>
              <button onClick={() => remove(cat)} className="p-1 text-red-400 hover:text-red-600"><X size={14}/></button>
            </div>
          ))}
        </div>

        {cats.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No categories. Add one above.</p>}
      </div>
    </div>
  );
}

// ===== PAGES SETTINGS =====
export function PagesSettings() {
  const { config, updateConfig } = useStore();
  const [privacy, setPrivacy] = useState(config.privacyPolicy || '');
  const [terms, setTerms] = useState(config.termsOfService || '');
  const [activeTab, setActiveTab] = useState('privacy');

  const save = () => {
    updateConfig({ privacyPolicy: privacy, termsOfService: terms });
    toast.success('Pages saved!');
  };

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Legal Pages</h1>
          <p className="text-sm text-gray-500 mt-1">Edit Privacy Policy and Terms of Service. Use **bold** for headings.</p>
        </div>
        <button onClick={save} className="btn-primary flex items-center gap-2 rounded-lg"><Save size={14}/> Save</button>
      </div>

      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
        {[['privacy','Privacy Policy'],['terms','Terms of Service']].map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors ${activeTab === key ? 'border-b-2 border-gray-900 dark:border-amber-400 text-gray-900 dark:text-amber-400' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}>
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'privacy' && (
        <div className="card p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold">Privacy Policy</h2>
            <a href="/privacy" target="_blank" className="text-xs text-blue-500 underline">Preview ↗</a>
          </div>
          <textarea className="input font-mono text-xs min-h-[400px] resize-y" value={privacy} onChange={e => setPrivacy(e.target.value)} placeholder="Write your privacy policy here. Use **text** for bold."/>
        </div>
      )}

      {activeTab === 'terms' && (
        <div className="card p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold">Terms of Service</h2>
            <a href="/terms" target="_blank" className="text-xs text-blue-500 underline">Preview ↗</a>
          </div>
          <textarea className="input font-mono text-xs min-h-[400px] resize-y" value={terms} onChange={e => setTerms(e.target.value)} placeholder="Write your terms of service here. Use **text** for bold."/>
        </div>
      )}
    </div>
  );
}
