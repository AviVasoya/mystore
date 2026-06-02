import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProducts, firestoreOps } from '../../hooks/useFirestore';
import { isFirebaseConfigured } from '../../firebase/config';
import { useStore } from '../../contexts/StoreContext';
import { Plus, Search, Edit, Trash2, Eye, Star, Package, Filter, Upload, Download } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProductList() {
  const { config } = useStore();
  const sym = config.currencySymbol || '₹';
  const { data: products, loading } = useProducts();
  
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const categories = ['all', ...new Set(products.map(p => p.category).filter(Boolean))];

  const filtered = products.filter(p => {
    const matchSearch = p.name?.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'all' || p.category === categoryFilter;
    const matchStatus = statusFilter === 'all' ||
      (statusFilter === 'instock' && p.stock > 0) ||
      (statusFilter === 'outofstock' && p.stock <= 0) ||
      (statusFilter === 'lowstock' && p.stock > 0 && p.stock < 10);
    return matchSearch && matchCat && matchStatus;
  });

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      if (isFirebaseConfigured()) await firestoreOps.delete('products', id);
      toast.success('Product deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const stockBadge = (stock) => {
    if (stock <= 0) return <span className="badge bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Out of Stock</span>;
    if (stock < 10) return <span className="badge bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">Low Stock ({stock})</span>;
    return <span className="badge bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">In Stock ({stock})</span>;
  };

  return (
    <div className="space-y-5 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Products</h1>
          <p className="text-sm text-gray-500">{filtered.length} products found</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800">
            <Download size={14} /> Export
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-800">
            <Upload size={14} /> Import
          </button>
          <button
            onClick={() => navigate('/admin/products/new')}
            className="btn-primary flex items-center gap-2 rounded-lg"
          >
            <Plus size={14} /> Add Product
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input pl-9"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select className="input sm:w-40" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
            {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
          </select>
          <select className="input sm:w-40" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="instock">In Stock</option>
            <option value="lowstock">Low Stock</option>
            <option value="outofstock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-xs text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-5 py-3"><input type="checkbox" className="rounded" /></th>
                <th className="text-left px-5 py-3">Product</th>
                <th className="text-left px-5 py-3">Category</th>
                <th className="text-left px-5 py-3">Price</th>
                <th className="text-left px-5 py-3">Stock</th>
                <th className="text-left px-5 py-3">Rating</th>
                <th className="text-left px-5 py-3">Featured</th>
                <th className="text-left px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="table-row">
                  <td className="px-5 py-3"><input type="checkbox" className="rounded" /></td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.images?.[0]} alt={p.name} className="w-12 h-12 rounded-lg object-cover bg-gray-100" />
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{p.name}</div>
                        <div className="text-xs text-gray-400">#{p.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-sm text-gray-600 dark:text-gray-400">{p.category}</td>
                  <td className="px-5 py-3">
                    <div className="text-sm font-semibold">{sym}{p.price}</div>
                    {p.comparePrice && <div className="text-xs text-gray-400 line-through">{sym}{p.comparePrice}</div>}
                  </td>
                  <td className="px-5 py-3">{stockBadge(p.stock)}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1 text-sm">
                      <Star size={12} className="text-amber-400 fill-amber-400" />
                      {p.rating} <span className="text-gray-400">({p.reviews})</span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`badge ${p.featured ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-gray-100 text-gray-500'}`}>
                      {p.featured ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => navigate(`/admin/products/${p.id}`)} className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-16 text-center text-gray-400">
              <Package size={40} className="mx-auto mb-3 opacity-30" />
              <p>No products found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
