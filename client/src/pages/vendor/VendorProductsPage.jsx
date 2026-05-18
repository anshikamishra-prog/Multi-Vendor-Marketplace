/**
 * pages/vendor/VendorProductsPage.jsx
 * Full product management table: list, search, status toggle, edit, delete.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, Eye, EyeOff, Search, Package, BarChart2 } from 'lucide-react';
import api, { formatPrice } from '../../utils/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  active  : { bg: '#e8f5e9', color: 'var(--success)' },
  draft   : { bg: '#f5f5f5', color: '#757575' },
  archived: { bg: '#fafafa', color: '#bdbdbd' },
  out_of_stock: { bg: '#fff3e0', color: 'var(--warning)' },
};

export default function VendorProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState('all');
  const [deleting, setDeleting] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/products?limit=100&sort=-createdAt')
      .then(({ data }) => setProducts(data.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = products.filter((p) => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || p.status === filter;
    return matchSearch && matchFilter;
  });

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await api.delete(`/products/${id}`);
      setProducts((p) => p.filter((pr) => pr._id !== id));
      toast.success('Product deleted.');
    } catch {
      toast.error('Failed to delete product.');
    } finally { setDeleting(null); }
  };

  const handleToggleStatus = async (product) => {
    const newStatus = product.status === 'active' ? 'draft' : 'active';
    try {
      await api.patch(`/products/${product._id}`, { status: newStatus });
      setProducts((prev) => prev.map((p) => p._id === product._id ? { ...p, status: newStatus } : p));
      toast.success(`Product ${newStatus === 'active' ? 'published' : 'unpublished'}.`);
    } catch {
      toast.error('Failed to update status.');
    }
  };

  const stats = {
    total   : products.length,
    active  : products.filter((p) => p.status === 'active').length,
    draft   : products.filter((p) => p.status === 'draft').length,
    lowStock: products.filter((p) => p.stock < 5).length,
  };

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 20, paddingBottom: 40 }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 22 }}>My Products</h1>
          <Link to="/vendor/products/new">
            <button className="btn btn-accent"><Plus size={16} /> Add New Product</button>
          </Link>
        </div>

        {/* Stat pills */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Total',     val: stats.total,   color: 'var(--primary)' },
            { label: 'Active',    val: stats.active,  color: 'var(--success)' },
            { label: 'Drafts',    val: stats.draft,   color: '#757575' },
            { label: 'Low Stock', val: stats.lowStock, color: 'var(--warning)' },
          ].map((s) => (
            <div key={s.label} style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '14px 18px', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 24, color: s.color }}>{s.val}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Search + filter bar */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '14px 18px', boxShadow: 'var(--shadow-sm)', marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="form-input" placeholder="Search products or SKU…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 32 }} />
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {['all', 'active', 'draft', 'archived'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-display)',
                  border: '1.5px solid', cursor: 'pointer',
                  borderColor: filter === f ? 'var(--primary)' : 'var(--border)',
                  background: filter === f ? 'var(--primary)' : 'transparent',
                  color: filter === f ? 'white' : 'var(--text-secondary)',
                }}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>Loading products…</div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center' }}>
              <Package size={48} style={{ color: 'var(--border)', margin: '0 auto 16px' }} />
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 8 }}>
                {products.length === 0 ? 'No products yet' : 'No products match your search'}
              </div>
              {products.length === 0 && (
                <Link to="/vendor/products/new">
                  <button className="btn btn-primary" style={{ marginTop: 12 }}>Add Your First Product</button>
                </Link>
              )}
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-page)', borderBottom: '1px solid var(--border)' }}>
                    {['Product', 'SKU', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map((h) => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p, i) => {
                    const sc = STATUS_COLORS[p.status] || STATUS_COLORS.draft;
                    return (
                      <tr key={p._id} style={{ borderBottom: '1px solid var(--border-light)', background: i % 2 === 0 ? 'white' : 'rgba(0,0,0,0.01)' }}>
                        {/* Product */}
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ width: 44, height: 44, background: 'var(--bg-page)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              {p.images?.[0]?.url ? <img src={p.images[0].url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 4 }} /> : <Package size={20} style={{ color: 'var(--border)' }} />}
                            </div>
                            <div style={{ maxWidth: 220 }}>
                              <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                              {p.brand && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.brand}</div>}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{p.sku || '—'}</td>
                        <td style={{ padding: '12px 16px', fontSize: 13 }}>{p.category?.replace(/_/g,' ') || '—'}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14 }}>{formatPrice(p.salePrice || p.basePrice)}</div>
                          {p.salePrice && <div style={{ fontSize: 11, textDecoration: 'line-through', color: 'var(--text-muted)' }}>{formatPrice(p.basePrice)}</div>}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ fontSize: 14, fontWeight: 700, color: p.stock < 5 ? 'var(--error)' : p.stock < 20 ? 'var(--warning)' : 'var(--text-primary)' }}>
                            {p.stock}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: 11, fontWeight: 800, fontFamily: 'var(--font-display)', background: sc.bg, color: sc.color }}>
                            {p.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <Link to={`/product/${p.slug || p._id}`} title="Preview">
                              <button style={{ width: 30, height: 30, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                <BarChart2 size={14} />
                              </button>
                            </Link>
                            <button
                              onClick={() => handleToggleStatus(p)}
                              title={p.status === 'active' ? 'Unpublish' : 'Publish'}
                              style={{ width: 30, height: 30, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.status === 'active' ? 'var(--warning)' : 'var(--success)' }}
                            >
                              {p.status === 'active' ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                            <Link to={`/vendor/products/${p._id}/edit`} title="Edit">
                              <button style={{ width: 30, height: 30, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                                <Edit2 size={14} />
                              </button>
                            </Link>
                            <button
                              onClick={() => handleDelete(p._id, p.name)}
                              disabled={deleting === p._id}
                              style={{ width: 30, height: 30, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--error)' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
