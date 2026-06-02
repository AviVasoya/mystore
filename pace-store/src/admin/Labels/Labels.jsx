import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useOrders, firestoreOps } from '../../hooks/useFirestore';
import { useStore } from '../../contexts/StoreContext';
import { FileText, Printer, RefreshCw, Check, Search, Package } from 'lucide-react';
import toast from 'react-hot-toast';

const generateAWB = () => `AWB${Date.now()}${Math.floor(Math.random() * 9000 + 1000)}`;

function LabelTemplate({ order, config }) {
  const sym = config.currencySymbol || '₹';
  const addr = order.shippingAddress || {};
  const formatDate = (ts) => { try { return (ts?.toDate ? ts.toDate() : new Date(ts)).toLocaleDateString('en-IN'); } catch { return new Date().toLocaleDateString('en-IN'); } };
  return (
    <div className="label-print border-2 border-gray-900 rounded-lg p-4 bg-white text-gray-900" style={{ width: '100%', maxWidth: '400px', fontFamily: 'monospace' }}>
      <div className="flex justify-between items-start border-b border-gray-300 pb-2 mb-2">
        <div>
          <div className="font-bold text-base tracking-widest uppercase">{config.storeName}</div>
          {config.contactPhone && <div className="text-xs">{config.contactPhone}</div>}
          {config.address && <div className="text-xs">{config.address}</div>}
        </div>
        <div className="text-right">
          <div className="text-xs font-bold">ORDER</div>
          <div className="text-sm font-bold">#{order.id?.slice(-8)}</div>
          <div className="text-xs">{formatDate(order.createdAt)}</div>
          <div className="text-xs mt-1 bg-gray-100 px-1 rounded">{order.awb}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 mb-2 text-xs">
        <div>
          <div className="font-bold uppercase text-[10px] text-gray-500 mb-0.5">From</div>
          <div className="font-semibold">{config.storeName}</div>
          <div className="text-gray-600">{config.address || 'Warehouse'}</div>
        </div>
        <div>
          <div className="font-bold uppercase text-[10px] text-gray-500 mb-0.5">To</div>
          <div className="font-bold">{addr.name || order.customerName}</div>
          <div className="text-gray-600">{addr.address}</div>
          <div className="text-gray-600">{addr.city} {addr.state} {addr.pincode}</div>
          <div className="font-semibold">📞 {addr.phone}</div>
        </div>
      </div>
      <div className="border-t border-gray-200 pt-2 mb-2 text-xs">
        <div className="text-[10px] uppercase font-bold text-gray-500 mb-1">Items</div>
        {(order.items || []).map((item, i) => (
          <div key={i} className="flex justify-between">
            <span>{item.name} × {item.qty}</span>
            <span>{sym}{(item.price * item.qty).toLocaleString('en-IN')}</span>
          </div>
        ))}
      </div>
      <div className="flex justify-between items-center border-t border-gray-200 pt-2 text-xs">
        <div><span className="font-bold text-sm">{sym}{(order.total || 0).toLocaleString('en-IN')}</span> <span className="text-gray-400">{order.paymentMethod === 'cod' ? 'COD' : 'Prepaid'}</span></div>
        <div className="capitalize text-gray-500">{order.deliveryPartner || 'Standard'}</div>
      </div>
      <div className="text-center mt-2 text-[8px] text-gray-400 font-mono tracking-widest">|||||||||||||||  {order.awb}  |||||||||||||||</div>
    </div>
  );
}

export default function Labels() {
  const { config } = useStore();
  const { data: orders, loading } = useOrders();
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState([]);
  const [awbMap, setAwbMap] = useState({});
  const [preview, setPreview] = useState(null);
  const [printOrders, setPrintOrders] = useState([]);

  useEffect(() => {
    if (location.state?.orderIds) setSelected(location.state.orderIds);
  }, [location.state]);

  // Load existing AWBs
  useEffect(() => {
    const map = {};
    orders.forEach(o => { if (o.awb) map[o.id] = o.awb; });
    setAwbMap(m => ({ ...map, ...m }));
  }, [orders]);

  const filtered = orders.filter(o =>
    !search || o.id?.toLowerCase().includes(search.toLowerCase()) || o.customerName?.toLowerCase().includes(search.toLowerCase())
  );

  const toggleSelect = (id) => setSelected(s => s.includes(id) ? s.filter(i => i !== id) : [...s, id]);
  const selectAll = () => setSelected(selected.length === filtered.length ? [] : filtered.map(o => o.id));

  const generateLabel = async (orderId) => {
    const awb = generateAWB();
    setAwbMap(m => ({ ...m, [orderId]: awb }));
    try {
      await firestoreOps.update('orders', orderId, { awb });
      toast.success(`Label generated: ${awb}`);
    } catch { toast.error('Failed to save AWB'); }
  };

  const generateSelected = async () => {
    if (!selected.length) { toast.error('Select orders first'); return; }
    for (const id of selected) await generateLabel(id);
    toast.success(`${selected.length} labels generated`);
  };

  const generateAll = async () => {
    for (const o of filtered) await generateLabel(o.id);
    toast.success(`${filtered.length} labels generated`);
  };

  const getOrderWithAwb = (o) => ({ ...o, awb: awbMap[o.id] || o.awb });

  const doPrint = (ordersToPrint) => {
    const enriched = ordersToPrint.map(getOrderWithAwb);
    const printHtml = enriched.map(order => {
      const addr = order.shippingAddress || {};
      const sym = config.currencySymbol || '₹';
      const formatDate = (ts) => { try { return (ts?.toDate ? ts.toDate() : new Date(ts)).toLocaleDateString('en-IN'); } catch { return new Date().toLocaleDateString('en-IN'); }};
      return `
        <div style="border:2px solid #111;padding:16px;margin-bottom:20px;font-family:monospace;max-width:400px;page-break-inside:avoid;">
          <div style="display:flex;justify-content:space-between;border-bottom:1px solid #ccc;padding-bottom:8px;margin-bottom:8px;">
            <div>
              <div style="font-weight:bold;font-size:16px;letter-spacing:4px;">${config.storeName}</div>
              <div style="font-size:11px;">${config.contactPhone || ''}</div>
              <div style="font-size:11px;">${config.address || ''}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:11px;font-weight:bold;">ORDER #${order.id?.slice(-8)}</div>
              <div style="font-size:11px;">${formatDate(order.createdAt)}</div>
              <div style="font-size:11px;background:#f0f0f0;padding:2px 4px;">${order.awb || 'NO AWB'}</div>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;font-size:11px;">
            <div>
              <div style="font-size:9px;font-weight:bold;color:#666;margin-bottom:2px;">FROM</div>
              <div style="font-weight:bold;">${config.storeName}</div>
              <div style="color:#444;">${config.address || 'Warehouse'}</div>
            </div>
            <div>
              <div style="font-size:9px;font-weight:bold;color:#666;margin-bottom:2px;">TO</div>
              <div style="font-weight:bold;">${addr.name || order.customerName}</div>
              <div style="color:#444;">${addr.address || ''}</div>
              <div style="color:#444;">${addr.city || ''} ${addr.state || ''} ${addr.pincode || ''}</div>
              <div style="font-weight:bold;">📞 ${addr.phone || ''}</div>
            </div>
          </div>
          <div style="border-top:1px solid #ddd;padding-top:8px;margin-bottom:8px;font-size:11px;">
            ${(order.items || []).map(i => `<div style="display:flex;justify-content:space-between;"><span>${i.name} × ${i.qty}</span><span>${sym}${(i.price * i.qty).toLocaleString('en-IN')}</span></div>`).join('')}
          </div>
          <div style="display:flex;justify-content:space-between;border-top:1px solid #ddd;padding-top:8px;font-size:11px;">
            <div><strong>${sym}${(order.total||0).toLocaleString('en-IN')}</strong> <span style="color:#666;">${order.paymentMethod === 'cod' ? 'COD' : 'Prepaid'}</span></div>
            <div style="color:#666;text-transform:capitalize;">${order.deliveryPartner || 'Standard'}</div>
          </div>
          <div style="text-align:center;margin-top:8px;font-size:8px;color:#888;letter-spacing:4px;">||||||||||||||| ${order.awb || order.id} |||||||||||||||</div>
        </div>
      `;
    }).join('');

    const win = window.open('', '_blank');
    win.document.write(`
      <!DOCTYPE html><html><head><title>Shipping Labels</title>
      <style>body{margin:20px;background:#fff;}@media print{body{margin:0;}}</style>
      </head><body>${printHtml}<script>window.onload=()=>{window.print();window.onafterprint=()=>window.close();}<\/script></body></html>
    `);
    win.document.close();
  };

  const printSelected = () => {
    const toPrint = selected.length > 0 ? orders.filter(o => selected.includes(o.id)) : filtered;
    if (!toPrint.length) { toast.error('No orders to print'); return; }
    const missing = toPrint.filter(o => !awbMap[o.id] && !o.awb);
    if (missing.length) { toast.error(`Generate labels first for ${missing.length} order(s)`); return; }
    doPrint(toPrint);
  };

  return (
    <div className="space-y-5 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Shipping Labels</h1>
          <p className="text-sm text-gray-500">Generate & print shipping labels</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={generateSelected} className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800">
            <FileText size={14}/> Generate Selected
          </button>
          <button onClick={generateAll} className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800">
            <RefreshCw size={14}/> Generate All
          </button>
          <button onClick={printSelected} className="btn-primary flex items-center gap-2 rounded-lg">
            <Printer size={14}/> Print {selected.length > 0 ? `(${selected.length})` : 'All'}
          </button>
        </div>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input className="input pl-9" placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-xs text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-800/50">
                <th className="px-4 py-3 text-left"><input type="checkbox" onChange={selectAll} checked={selected.length === filtered.length && filtered.length > 0} className="rounded"/></th>
                <th className="text-left px-4 py-3">Order</th>
                <th className="text-left px-4 py-3">Customer</th>
                <th className="text-left px-4 py-3">Partner</th>
                <th className="text-left px-4 py-3">AWB</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-16 text-center text-gray-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-16 text-center text-gray-400"><Package size={40} className="mx-auto mb-3 opacity-30"/><p>No orders</p></td></tr>
              ) : filtered.map(o => {
                const awb = awbMap[o.id] || o.awb;
                return (
                  <tr key={o.id} className="table-row">
                    <td className="px-4 py-3"><input type="checkbox" checked={selected.includes(o.id)} onChange={() => toggleSelect(o.id)} className="rounded"/></td>
                    <td className="px-4 py-3 font-mono text-sm font-semibold">#{o.id?.slice(-6)}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium">{o.customerName}</div>
                      <div className="text-xs text-gray-400">{o.shippingAddress?.city}, {o.shippingAddress?.pincode}</div>
                    </td>
                    <td className="px-4 py-3 text-sm capitalize text-gray-500">{o.deliveryPartner || '—'}</td>
                    <td className="px-4 py-3">
                      {awb ? <span className="font-mono text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">{awb}</span>
                           : <span className="text-gray-400 text-xs">Not generated</span>}
                    </td>
                    <td className="px-4 py-3">
                      {awb
                        ? <span className="badge bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 flex items-center gap-1 w-fit"><Check size={10}/> Ready</span>
                        : <span className="badge bg-gray-100 text-gray-500">Pending</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => generateLabel(o.id)} className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg" title="Generate/Regenerate"><RefreshCw size={14}/></button>
                        <button onClick={() => setPreview(getOrderWithAwb(o))} className="p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg" title="Preview"><FileText size={14}/></button>
                        <button onClick={() => doPrint([getOrderWithAwb(o)])} className="p-1.5 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg" title="Print"><Printer size={14}/></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview Modal */}
      {preview && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setPreview(null)}>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg">Label Preview</h2>
              <div className="flex gap-2">
                <button onClick={() => doPrint([preview])} className="btn-primary text-xs py-1.5 rounded-lg flex items-center gap-1"><Printer size={12}/> Print</button>
                <button onClick={() => setPreview(null)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
              </div>
            </div>
            <LabelTemplate order={preview} config={config}/>
          </div>
        </div>
      )}
    </div>
  );
}
