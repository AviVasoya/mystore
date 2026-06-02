import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { firestoreOps } from '../../hooks/useFirestore';
import { useStore } from '../../contexts/StoreContext';
import { ArrowLeft, Plus, Trash2, Upload, X, Save, Link as LinkIcon, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadToCloudinary } from '../../utils/uploadImage';


const LABELS = ['', 'new', 'bestseller', 'sale', 'hot', 'limited'];

const empty = { name: '', description: '', category: '', price: '', comparePrice: '', stock: '', sku: '', featured: false, gstRate: 18, images: [], videoLinks: [], variants: [], tags: '', weight: '', dimensions: '', shippingClass: 'standard', metaTitle: '', metaDescription: '', label: '', rating: 0, reviews: 0, returnable: false };

export default function ProductForm() {
  const { config } = useStore();
  const CATEGORIES = config.categories || ['Men', 'Women'];
  const { id } = useParams();
  const navigate = useNavigate();
  const sym = config.currencySymbol || '₹';
  const isEdit = id !== 'new';
  const [form, setForm] = useState(empty);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [videoUrl, setVideoUrl] = useState('');

  useEffect(() => {
    if (isEdit) {
      firestoreOps.get('products', id).then(p => { if (p) setForm({ ...empty, ...p, tags: Array.isArray(p.tags) ? p.tags.join(', ') : (p.tags || '') }); })
        .catch(() => toast.error('Failed to load product'));
    }
  }, [id, isEdit]);

  const onDrop = useCallback(async (files) => {
    setUploading(true);
    const urls = [];
    for (const file of files) {
      try {
        const url = await uploadToCloudinary(file);
        urls.push(url);
      } catch { toast.error(`Failed: ${file.name}`); }
    }
    setForm(f => ({ ...f, images: [...f.images, ...urls] }));
    setUploading(false);
    if (urls.length) toast.success(`${urls.length} image(s) uploaded`);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': [] }, multiple: true });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const addVideoLink = () => {
    if (!videoUrl.trim()) { toast.error('Enter a video URL'); return; }
    setForm(f => ({ ...f, videoLinks: [...(f.videoLinks || []), videoUrl.trim()] }));
    setVideoUrl('');
    toast.success('Video link added');
  };

  const addVariant = () => setForm(f => ({ ...f, variants: [...f.variants, { id: Date.now().toString(), name: '', options: '', price: '', stock: '' }] }));
  const updateVariant = (idx, key, val) => setForm(f => ({ ...f, variants: f.variants.map((v, i) => i === idx ? { ...v, [key]: val } : v) }));
  const removeVariant = (idx) => setForm(f => ({ ...f, variants: f.variants.filter((_, i) => i !== idx) }));

  const handleSave = async () => {
    if (!form.name) { toast.error('Product name is required'); return; }
    if (!form.price) { toast.error('Price is required'); return; }
    setSaving(true);
    try {
      const data = {
        ...form,
        price: parseFloat(form.price),
        comparePrice: form.comparePrice ? parseFloat(form.comparePrice) : null,
        stock: parseInt(form.stock) || 0,
        gstRate: parseInt(form.gstRate) || 18,
        rating: parseFloat(form.rating) || 0,
        reviews: parseInt(form.reviews) || 0,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        videoLinks: form.videoLinks || [],
      };
      if (isEdit) await firestoreOps.update('products', id, data);
      else await firestoreOps.add('products', data);
      toast.success(isEdit ? 'Product updated!' : 'Product created!');
      navigate('/admin/products');
    } catch(e) { toast.error(e.message || 'Failed to save'); }
    setSaving(false);
  };

  const TABS = ['general', 'media', 'variants', 'seo', 'shipping'];

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/admin/products')} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"><ArrowLeft size={18}/></button>
        <h1 className="text-2xl font-bold flex-1">{isEdit ? 'Edit Product' : 'Add Product'}</h1>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 rounded-lg">
          <Save size={14}/> {saving ? 'Saving...' : 'Save Product'}
        </button>
      </div>

      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700">
        {TABS.map(t => (
          <button key={t} onClick={() => setActiveTab(t)} className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${activeTab === t ? 'border-b-2 border-gray-900 dark:border-amber-400 text-gray-900 dark:text-amber-400' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}>{t}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-5">
          {activeTab === 'general' && (
            <>
              <div className="card p-5 space-y-4">
                <h2 className="font-semibold">Basic Info</h2>
                <div><label className="text-sm font-medium mb-1 block">Name *</label><input className="input" placeholder="Product name" value={form.name} onChange={e => set('name', e.target.value)}/></div>
                <div><label className="text-sm font-medium mb-1 block">Description</label><textarea className="input min-h-[100px] resize-y" placeholder="Product description..." value={form.description} onChange={e => set('description', e.target.value)}/></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1 block">Category</label><select className="input" value={form.category} onChange={e => set('category', e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
                  <div><label className="text-sm font-medium mb-1 block">SKU</label><input className="input" placeholder="SKU-001" value={form.sku} onChange={e => set('sku', e.target.value)}/></div>
                </div>
                <div><label className="text-sm font-medium mb-1 block">Tags (comma separated)</label><input className="input" placeholder="wellness, couples" value={form.tags} onChange={e => set('tags', e.target.value)}/></div>
              </div>
              <div className="card p-5 space-y-4">
                <h2 className="font-semibold">Pricing & Stock</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1 block">Price ({sym}) *</label><input className="input" type="number" placeholder="0" value={form.price} onChange={e => set('price', e.target.value)}/></div>
                  <div><label className="text-sm font-medium mb-1 block">Compare Price ({sym})</label><input className="input" type="number" placeholder="0" value={form.comparePrice} onChange={e => set('comparePrice', e.target.value)}/></div>
                  <div><label className="text-sm font-medium mb-1 block">Stock Qty</label><input className="input" type="number" placeholder="0" value={form.stock} onChange={e => set('stock', e.target.value)}/></div>
                  <div><label className="text-sm font-medium mb-1 block">GST Rate (%)</label><select className="input" value={form.gstRate} onChange={e => set('gstRate', parseInt(e.target.value))}>{[0,5,12,18,28].map(r => <option key={r} value={r}>{r}%</option>)}</select></div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'media' && (
            <div className="card p-5 space-y-5">
              <h2 className="font-semibold">Images</h2>
              <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${isDragActive ? 'border-gray-900 bg-gray-50 dark:bg-gray-800' : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'}`}>
                <input {...getInputProps()}/>
                <Upload size={32} className="mx-auto mb-3 text-gray-400"/>
                <p className="text-sm font-medium">{isDragActive ? 'Drop here' : 'Drag & drop or click to upload'}</p>
                <p className="text-xs text-gray-400 mt-1">PNG, JPG, WebP — multiple allowed</p>
                {uploading && <p className="text-xs text-blue-500 mt-2 animate-pulse">Uploading...</p>}
              </div>
              {form.images.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {form.images.map((url, i) => (
                    <div key={i} className="relative group aspect-square">
                      <img src={url} alt="" className="w-full h-full object-cover rounded-xl"/>
                      <button onClick={() => set('images', form.images.filter((_, j) => j !== i))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <X size={10}/>
                      </button>
                      {i === 0 && <span className="absolute bottom-1 left-1 text-[10px] bg-black/60 text-white rounded px-1.5 py-0.5">Main</span>}
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
                <h3 className="font-semibold text-sm mb-3">Video Links (YouTube / Direct URL)</h3>
                <div className="flex gap-2 mb-3">
                  <input className="input flex-1 text-sm" placeholder="https://youtube.com/watch?v=... or direct .mp4 URL" value={videoUrl} onChange={e => setVideoUrl(e.target.value)}/>
                  <button onClick={addVideoLink} className="btn-primary text-xs py-2 px-3 rounded-lg flex items-center gap-1"><LinkIcon size={12}/> Add</button>
                </div>
                {(form.videoLinks || []).length > 0 && (
                  <div className="space-y-2">
                    {form.videoLinks.map((url, i) => (
                      <div key={i} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm">
                        <Play size={14} className="text-gray-400 flex-shrink-0"/>
                        <span className="flex-1 truncate text-xs text-gray-600 dark:text-gray-400">{url}</span>
                        <button onClick={() => set('videoLinks', form.videoLinks.filter((_, j) => j !== i))} className="text-red-400 hover:text-red-600"><X size={12}/></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'variants' && (
            <div className="card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Variants</h2>
                <button onClick={addVariant} className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"><Plus size={14}/> Add</button>
              </div>
              {form.variants.length === 0 ? <p className="text-sm text-gray-400 py-4 text-center">No variants. Add size, color, etc.</p> : (
                <div className="space-y-3">
                  {form.variants.map((v, i) => (
                    <div key={v.id} className="grid grid-cols-5 gap-2 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl items-end">
                      <div><label className="text-xs text-gray-400 mb-1 block">Type</label><input className="input text-sm" placeholder="Size" value={v.name} onChange={e => updateVariant(i, 'name', e.target.value)}/></div>
                      <div className="col-span-2"><label className="text-xs text-gray-400 mb-1 block">Options (comma sep.)</label><input className="input text-sm" placeholder="S, M, L, XL" value={v.options} onChange={e => updateVariant(i, 'options', e.target.value)}/></div>
                      <div><label className="text-xs text-gray-400 mb-1 block">Price ({sym})</label><input className="input text-sm" type="number" value={v.price} onChange={e => updateVariant(i, 'price', e.target.value)}/></div>
                      <button onClick={() => removeVariant(i)} className="p-2 text-red-400 hover:text-red-600 mb-0.5"><Trash2 size={14}/></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="card p-5 space-y-4">
              <h2 className="font-semibold">SEO</h2>
              <div><label className="text-sm font-medium mb-1 block">Meta Title</label><input className="input" value={form.metaTitle} onChange={e => set('metaTitle', e.target.value)}/></div>
              <div><label className="text-sm font-medium mb-1 block">Meta Description</label><textarea className="input" rows={3} value={form.metaDescription} onChange={e => set('metaDescription', e.target.value)}/></div>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="card p-5 space-y-4">
              <h2 className="font-semibold">Shipping</h2>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1 block">Weight (grams)</label><input className="input" type="number" placeholder="500" value={form.weight} onChange={e => set('weight', e.target.value)}/></div>
                <div><label className="text-sm font-medium mb-1 block">Dimensions (L×W×H cm)</label><input className="input" placeholder="10×8×5" value={form.dimensions} onChange={e => set('dimensions', e.target.value)}/></div>
              </div>
              <div><label className="text-sm font-medium mb-1 block">Class</label><select className="input" value={form.shippingClass} onChange={e => set('shippingClass', e.target.value)}><option value="standard">Standard</option><option value="express">Express</option><option value="fragile">Fragile</option></select></div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-5 space-y-3">
            <h2 className="font-semibold text-sm">Visibility & Label</h2>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Featured Product</span>
              <input type="checkbox" className="w-4 h-4 rounded accent-gray-900" checked={form.featured} onChange={e => set('featured', e.target.checked)}/>
            </label>
            <div><label className="text-sm font-medium mb-1 block">Label</label>
              <select className="input text-sm" value={form.label} onChange={e => set('label', e.target.value)}>
                {LABELS.map(l => <option key={l} value={l}>{l || 'None'}</option>)}
              </select>
            </div>
          </div>
          <div className="card p-5 space-y-3">
            <h2 className="font-semibold text-sm">Ratings</h2>
            <div><label className="text-sm mb-1 block">Rating (0-5)</label><input className="input text-sm" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={e => set('rating', e.target.value)}/></div>
            <div><label className="text-sm mb-1 block">Review Count</label><input className="input text-sm" type="number" value={form.reviews} onChange={e => set('reviews', e.target.value)}/></div>
          </div>
          {form.images[0] && (
            <div className="card p-3">
              <p className="text-xs text-gray-500 mb-2">Preview</p>
              <img src={form.images[0]} alt="preview" className="w-full aspect-square object-cover rounded-xl"/>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
