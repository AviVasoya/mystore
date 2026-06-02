import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { db, storage } from '../firebase';
import { doc, updateDoc, collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { fmtINR } from '../utils/gst';
import { toast } from 'react-hot-toast';
import { User, Package, MapPin, Shield, Camera, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TABS = [
  { id: 'profile', icon: User, label: 'Profile' },
  { id: 'orders', icon: Package, label: 'My Orders' },
  { id: 'address', icon: MapPin, label: 'Addresses' },
  { id: 'security', icon: Shield, label: 'Security' },
];

export default function Profile() {
  const { user, userDoc, logout } = useAuth();
  const { settings } = useStore();
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ name:'', phone:'', address:'', city:'', state:'', pincode:'', avatar:'' });
  const [orders, setOrders] = useState([]);
  const [passwords, setPasswords] = useState({ current:'', newPass:'', confirm:'' });
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (userDoc) setForm({ name: userDoc.name||'', phone: userDoc.phone||'', address: userDoc.address||'', city: userDoc.city||'', state: userDoc.state||'', pincode: userDoc.pincode||'', avatar: userDoc.avatar||'' });
    // Load orders
    const loadOrders = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'orders'), where('userId', '==', user.uid), orderBy('createdAt', 'desc')));
        setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch {}
    };
    loadOrders();
  }, [user, userDoc]);

  const saveProfile = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), form);
      await updateProfile(user, { displayName: form.name, photoURL: form.avatar });
      toast.success('Profile updated!');
    } catch { toast.error('Failed to save'); }
    setSaving(false);
  };

  const uploadAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const ref2 = ref(storage, `avatars/${user.uid}`);
      await uploadBytes(ref2, file);
      const url = await getDownloadURL(ref2);
      setForm(p => ({ ...p, avatar: url }));
    } catch { toast.error('Upload failed'); }
  };

  const changePassword = async () => {
    if (passwords.newPass !== passwords.confirm) { toast.error('Passwords do not match'); return; }
    setSaving(true);
    try {
      const cred = EmailAuthProvider.credential(user.email, passwords.current);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, passwords.newPass);
      toast.success('Password changed!');
      setPasswords({ current:'', newPass:'', confirm:'' });
    } catch { toast.error('Incorrect current password'); }
    setSaving(false);
  };

  const STATUS_COLOR = { pending:'status-pending', processing:'status-processing', shipped:'status-shipped', delivered:'status-delivered', cancelled:'status-cancelled' };

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-10 page-enter">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="card p-6 text-center mb-4">
            <div className="relative inline-block mb-4">
              <div className="w-20 h-20 rounded-full bg-[var(--surface)] overflow-hidden mx-auto border-2 border-[var(--accent)]">
                {form.avatar ? <img src={form.avatar} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl font-serif">{user?.displayName?.[0]}</div>}
              </div>
              <label className="absolute bottom-0 right-0 bg-[var(--accent)] text-white rounded-full p-1.5 cursor-pointer"><Camera size={12} /><input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} /></label>
            </div>
            <p className="font-medium">{user?.displayName}</p>
            <p className="text-xs text-[var(--muted)] mt-1">{user?.email}</p>
          </div>
          <div className="card overflow-hidden">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} className={`sidebar-link w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-all ${tab === t.id ? 'bg-[var(--accent)] text-white' : 'hover:bg-[var(--surface)]'}`}>
                <t.icon size={16} />{t.label}
              </button>
            ))}
            <button onClick={async () => { await logout(); navigate('/'); }} className="sidebar-link w-full flex items-center gap-3 px-5 py-3.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
              <LogOut size={16} />Sign Out
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {tab === 'profile' && (
            <div className="card p-6">
              <h2 className="font-serif text-2xl font-light mb-6">Personal Information</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div><label className="text-xs text-[var(--muted)] uppercase tracking-wider block mb-1.5">Full Name</label><input value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} className="input-base" /></div>
                <div><label className="text-xs text-[var(--muted)] uppercase tracking-wider block mb-1.5">Phone</label><input value={form.phone} onChange={e => setForm(p => ({...p, phone: e.target.value}))} className="input-base" placeholder="+91 " /></div>
              </div>
              <button onClick={saveProfile} disabled={saving} className="btn btn-primary mt-6">{saving ? 'Saving...' : 'Save Changes'}</button>
            </div>
          )}

          {tab === 'address' && (
            <div className="card p-6">
              <h2 className="font-serif text-2xl font-light mb-6">Delivery Address</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2"><label className="text-xs text-[var(--muted)] uppercase tracking-wider block mb-1.5">Street Address</label><input value={form.address} onChange={e => setForm(p => ({...p, address: e.target.value}))} className="input-base" /></div>
                <div><label className="text-xs text-[var(--muted)] uppercase tracking-wider block mb-1.5">City</label><input value={form.city} onChange={e => setForm(p => ({...p, city: e.target.value}))} className="input-base" /></div>
                <div><label className="text-xs text-[var(--muted)] uppercase tracking-wider block mb-1.5">State</label><input value={form.state} onChange={e => setForm(p => ({...p, state: e.target.value}))} className="input-base" /></div>
                <div><label className="text-xs text-[var(--muted)] uppercase tracking-wider block mb-1.5">Pincode</label><input value={form.pincode} onChange={e => setForm(p => ({...p, pincode: e.target.value}))} className="input-base" /></div>
              </div>
              <button onClick={saveProfile} disabled={saving} className="btn btn-primary mt-6">{saving ? 'Saving...' : 'Save Address'}</button>
            </div>
          )}

          {tab === 'orders' && (
            <div className="card">
              <div className="p-6 border-b border-[var(--border)]"><h2 className="font-serif text-2xl font-light">My Orders</h2></div>
              {orders.length === 0 ? (
                <div className="text-center py-12 text-[var(--muted)]"><Package size={40} strokeWidth={1} className="mx-auto mb-3" /><p>No orders yet</p></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead><tr><th>Order ID</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Track</th></tr></thead>
                    <tbody>
                      {orders.map(o => (
                        <tr key={o.id}>
                          <td className="font-mono text-xs">#{o.id.slice(0,8).toUpperCase()}</td>
                          <td>{o.createdAt?.toDate?.()?.toLocaleDateString?.() || '—'}</td>
                          <td>{o.items?.length || 0} items</td>
                          <td>{fmtINR(o.total || 0)}</td>
                          <td><span className={`badge ${STATUS_COLOR[o.status] || 'status-pending'}`}>{o.status || 'pending'}</span></td>
                          <td><a href={`/track/${o.id}`} className="text-[var(--accent)] text-xs hover:underline">Track</a></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'security' && (
            <div className="card p-6">
              <h2 className="font-serif text-2xl font-light mb-6">Change Password</h2>
              <div className="space-y-4 max-w-sm">
                <div><label className="text-xs text-[var(--muted)] uppercase tracking-wider block mb-1.5">Current Password</label><input type="password" value={passwords.current} onChange={e => setPasswords(p => ({...p, current: e.target.value}))} className="input-base" /></div>
                <div><label className="text-xs text-[var(--muted)] uppercase tracking-wider block mb-1.5">New Password</label><input type="password" value={passwords.newPass} onChange={e => setPasswords(p => ({...p, newPass: e.target.value}))} className="input-base" /></div>
                <div><label className="text-xs text-[var(--muted)] uppercase tracking-wider block mb-1.5">Confirm Password</label><input type="password" value={passwords.confirm} onChange={e => setPasswords(p => ({...p, confirm: e.target.value}))} className="input-base" /></div>
              </div>
              <button onClick={changePassword} disabled={saving} className="btn btn-primary mt-6">{saving ? 'Updating...' : 'Change Password'}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
