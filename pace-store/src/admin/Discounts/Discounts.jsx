import { useState } from 'react';
import { useDiscounts, firestoreOps } from '../../hooks/useFirestore';
import { isFirebaseConfigured } from '../../firebase/config';
import { useStore } from '../../contexts/StoreContext';
import { Plus, Trash2, Tag, Copy, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const emptyDiscount = {
  code:'', type:'percentage', value:'', minOrder:'', maxUses:'',
  usedCount:0, active:true, expiresAt:'', description:'',
  appliesTo:'all', productIds:[]
};

const generateCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from({length:8}, ()=>chars[Math.floor(Math.random()*chars.length)]).join('');
};

const localDiscounts = [
  { id:'d1', code:'WELCOME10', type:'percentage', value:10, minOrder:499, maxUses:100, usedCount:23, active:true, description:'Welcome discount', expiresAt:'2024-12-31', createdAt:{toDate:()=>new Date('2024-01-01')} },
  { id:'d2', code:'FLAT100', type:'flat', value:100, minOrder:999, maxUses:50, usedCount:11, active:true, description:'Flat ₹100 off', expiresAt:'2024-06-30', createdAt:{toDate:()=>new Date('2024-02-01')} },
  { id:'d3', code:'FREESHIP', type:'free_shipping', value:0, minOrder:299, maxUses:200, usedCount:67, active:false, description:'Free shipping coupon', expiresAt:'2024-04-30', createdAt:{toDate:()=>new Date('2024-03-01')} },
];

export default function Discounts() {
  const { config } = useStore();
  const sym = config.currencySymbol || '₹';
  const { data: liveDiscounts } = useDiscounts();
  const discounts = isFirebaseConfigured() ? liveDiscounts : localDiscounts;
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyDiscount);
  const [saving, setSaving] = useState(false);

  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const save = async () => {
    if (!form.code || !form.value) { toast.error('Code and value are required'); return; }
    setSaving(true);
    try {
      const data = { ...form, value: parseFloat(form.value), minOrder: parseFloat(form.minOrder)||0, maxUses: parseInt(form.maxUses)||999 };
      if (isFirebaseConfigured()) await firestoreOps.add('discounts', data);
      toast.success('Discount created');
      setShowForm(false);
      setForm(emptyDiscount);
    } catch(e) { toast.error(e.message); }
    setSaving(false);
  };

  const toggleActive = async (disc) => {
    try {
      if (isFirebaseConfigured()) await firestoreOps.update('discounts', disc.id, { active: !disc.active });
      toast.success(`${disc.code} ${disc.active ? 'disabled' : 'enabled'}`);
    } catch { toast.error('Failed to update'); }
  };

  const deleteDiscount = async (id) => {
    if (!confirm('Delete this discount?')) return;
    try {
      if (isFirebaseConfigured()) await firestoreOps.delete('discounts', id);
      toast.success('Deleted');
    } catch { toast.error('Failed'); }
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    toast.success('Code copied!');
  };

  const typeLabel = { percentage:'%', flat:'Flat', free_shipping:'Free Ship' };

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Discounts & Coupons</h1>
          <p className="text-sm text-gray-500">{discounts.length} discount codes</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 rounded-lg">
          <Plus size={14}/> Create Discount
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold">New Discount</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Coupon Code</label>
              <div className="flex gap-2">
                <input className="input uppercase" placeholder="SAVE10" value={form.code} onChange={e=>set('code',e.target.value.toUpperCase())} />
                <button onClick={() => set('code', generateCode())} className="px-3 border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-800 text-xs whitespace-nowrap">Auto</button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Type</label>
              <select className="input" value={form.type} onChange={e=>set('type',e.target.value)}>
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Amount</option>
                <option value="free_shipping">Free Shipping</option>
              </select>
            </div>
            {form.type !== 'free_shipping' && (
              <div>
                <label className="text-sm font-medium mb-1 block">Value {form.type==='percentage'?'(%)':'('+sym+')'}</label>
                <input className="input" type="number" placeholder={form.type==='percentage'?'10':'100'} value={form.value} onChange={e=>set('value',e.target.value)} />
              </div>
            )}
            <div>
              <label className="text-sm font-medium mb-1 block">Min Order Amount ({sym})</label>
              <input className="input" type="number" placeholder="0" value={form.minOrder} onChange={e=>set('minOrder',e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Max Uses</label>
              <input className="input" type="number" placeholder="100" value={form.maxUses} onChange={e=>set('maxUses',e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Expiry Date</label>
              <input className="input" type="date" value={form.expiresAt} onChange={e=>set('expiresAt',e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm font-medium mb-1 block">Description</label>
              <input className="input" placeholder="Internal description" value={form.description} onChange={e=>set('description',e.target.value)} />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={save} disabled={saving} className="btn-primary rounded-lg">{saving?'Saving...':'Create Discount'}</button>
            <button onClick={()=>{setShowForm(false);setForm(emptyDiscount);}} className="btn-outline rounded-lg">Cancel</button>
          </div>
        </div>
      )}

      {/* Discounts List */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-xs text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-5 py-3">Code</th>
                <th className="text-left px-5 py-3">Type</th>
                <th className="text-left px-5 py-3">Value</th>
                <th className="text-left px-5 py-3">Min Order</th>
                <th className="text-left px-5 py-3">Usage</th>
                <th className="text-left px-5 py-3">Expires</th>
                <th className="text-left px-5 py-3">Status</th>
                <th className="text-left px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {discounts.map(d => (
                <tr key={d.id} className="table-row">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm">{d.code}</span>
                      <button onClick={()=>copyCode(d.code)} className="text-gray-400 hover:text-gray-600"><Copy size={12}/></button>
                    </div>
                    {d.description && <div className="text-xs text-gray-400">{d.description}</div>}
                  </td>
                  <td className="px-5 py-3">
                    <span className="badge bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">{typeLabel[d.type]}</span>
                  </td>
                  <td className="px-5 py-3 text-sm font-semibold">
                    {d.type==='percentage' ? `${d.value}%` : d.type==='flat' ? `${sym}${d.value}` : 'Free'}
                  </td>
                  <td className="px-5 py-3 text-sm">{d.minOrder ? `${sym}${d.minOrder}` : 'None'}</td>
                  <td className="px-5 py-3 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                        <div className="bg-blue-500 h-1.5 rounded-full" style={{width:`${Math.min(100,(d.usedCount||0)/(d.maxUses||1)*100)}%`}}/>
                      </div>
                      <span className="text-xs text-gray-400">{d.usedCount||0}/{d.maxUses||'∞'}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-sm text-gray-500">{d.expiresAt || 'No expiry'}</td>
                  <td className="px-5 py-3">
                    <button onClick={()=>toggleActive(d)}>
                      {d.active ? <ToggleRight size={24} className="text-green-500"/> : <ToggleLeft size={24} className="text-gray-400"/>}
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <button onClick={()=>deleteDiscount(d.id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                      <Trash2 size={14}/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {discounts.length === 0 && (
            <div className="py-16 text-center text-gray-400">
              <Tag size={40} className="mx-auto mb-3 opacity-30"/>
              <p>No discounts yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
