/**
 * pages/vendor/VendorProductForm.jsx
 * Create or edit a product listing. Includes the Smart Pricing Widget integration.
 */

import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Sparkles } from 'lucide-react';
import AIPricingWidget from '../../components/ai/AIPricingWidget';
import api from '../../utils/api';

const CATEGORIES = [
  'electronics','smartphones','laptops','fashion','clothing','footwear',
  'beauty','health','home_kitchen','furniture','books','toys','sports',
  'automotive','grocery','jewellery',
];

const INITIAL_FORM = {
  name: '', shortDesc: '', description: '', category: '',
  brand: '', basePrice: '', salePrice: '', costPrice: '', stock: '',
  sku: '', tags: '', status: 'draft',
};

export default function VendorProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit   = !!id;

  const [form, setForm]       = useState(INITIAL_FORM);
  const [errors, setErrors]   = useState({});
  const [saving, setSaving]   = useState(false);
  const [showAI, setShowAI]   = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (isEdit) {
      api.get(`/products/${id}`).then(({ data }) => {
        const p = data.product;
        setForm({
          name       : p.name        || '',
          shortDesc  : p.shortDesc   || '',
          description: p.description || '',
          category   : p.category    || '',
          brand      : p.brand       || '',
          basePrice  : p.basePrice   || '',
          salePrice  : p.salePrice   || '',
          costPrice  : '',
          stock      : p.stock       || '',
          sku        : p.sku         || '',
          tags       : (p.tags || []).join(', '),
          status     : p.status      || 'draft',
        });
      }).catch(() => navigate('/vendor/products'));
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => { const n = { ...e }; delete n[name]; return n; });
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim())        e.name        = 'Product name is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.category)           e.category    = 'Category is required';
    if (!form.basePrice || form.basePrice <= 0) e.basePrice = 'Valid price is required';
    if (!form.stock || form.stock < 0)          e.stock     = 'Valid stock count is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    try {
      const payload = {
        ...form,
        basePrice : parseFloat(form.basePrice),
        salePrice : form.salePrice ? parseFloat(form.salePrice) : undefined,
        costPrice : form.costPrice ? parseFloat(form.costPrice) : undefined,
        stock     : parseInt(form.stock),
        tags      : form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      };

      if (isEdit) {
        await api.patch(`/products/${id}`, payload);
        setSuccess('Product updated successfully!');
      } else {
        await api.post('/products', payload);
        setSuccess('Product created! Redirecting…');
        setTimeout(() => navigate('/vendor/products'), 1500);
      }
    } catch (err) {
      setErrors({ general: err.response?.data?.error || 'Failed to save product.' });
    } finally {
      setSaving(false);
    }
  };

  const applyAIPrice = (price) => {
    setForm((f) => ({ ...f, basePrice: String(price) }));
    setShowAI(false);
  };

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 20, paddingBottom: 40, maxWidth: 900 }}>
        {/* Back */}
        <button onClick={() => navigate('/vendor/products')} style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--primary)', fontWeight: 700, fontSize: 14, marginBottom: 16, background: 'none', border: 'none', cursor: 'pointer' }}>
          <ArrowLeft size={16} /> Back to Products
        </button>

        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 22, marginBottom: 20 }}>
          {isEdit ? 'Edit Product' : 'Add New Product'}
        </h1>

        {errors.general && (
          <div style={{ background: '#ffebee', color: 'var(--error)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', marginBottom: 16, fontSize: 14 }}>
            {errors.general}
          </div>
        )}
        {success && (
          <div style={{ background: '#e8f5e9', color: 'var(--success)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', marginBottom: 16, fontSize: 14, fontWeight: 700 }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'start' }}>
            {/* Main fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              <FormCard title="Basic Information">
                <div className="form-group">
                  <label className="form-label">Product Name *</label>
                  <input name="name" className={`form-input${errors.name ? ' error' : ''}`} value={form.name} onChange={handleChange} placeholder="e.g. Premium Wireless Earbuds" />
                  {errors.name && <span style={{ color: 'var(--error)', fontSize: 12 }}>{errors.name}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Short Description</label>
                  <input name="shortDesc" className="form-input" value={form.shortDesc} onChange={handleChange} placeholder="One-liner tagline (shown on cards)" maxLength={300} />
                </div>
                <div className="form-group">
                  <label className="form-label">Full Description *</label>
                  <textarea name="description" className={`form-input${errors.description ? ' error' : ''}`} value={form.description} onChange={handleChange} rows={5} placeholder="Describe your product in detail…" style={{ resize: 'vertical' }} />
                  {errors.description && <span style={{ color: 'var(--error)', fontSize: 12 }}>{errors.description}</span>}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select name="category" className={`form-input${errors.category ? ' error' : ''}`} value={form.category} onChange={handleChange}>
                      <option value="">Select category</option>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c.replace(/_/g,' ').replace(/\b\w/g,l=>l.toUpperCase())}</option>
                      ))}
                    </select>
                    {errors.category && <span style={{ color: 'var(--error)', fontSize: 12 }}>{errors.category}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Brand</label>
                    <input name="brand" className="form-input" value={form.brand} onChange={handleChange} placeholder="e.g. Sony, Samsung" />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Tags (comma-separated)</label>
                  <input name="tags" className="form-input" value={form.tags} onChange={handleChange} placeholder="wireless, earbuds, bluetooth, noise-cancelling" />
                </div>
              </FormCard>

              <FormCard title="Pricing & Inventory">
                {/* Smart Pricing toggle */}
                <button
                  type="button"
                  onClick={() => setShowAI((v) => !v)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px',
                    background: 'var(--primary-light)', border: '1.5px dashed var(--primary)',
                    borderRadius: 'var(--radius-sm)', color: 'var(--primary)', fontWeight: 700,
                    fontSize: 13, cursor: 'pointer', marginBottom: 16, width: '100%', justifyContent: 'center',
                  }}
                >
                  <Sparkles size={16} /> {showAI ? 'Hide' : 'Use'} AI Price Suggester
                </button>

                {showAI && (
                  <div style={{ marginBottom: 20 }}>
                    <AIPricingWidget category={form.category || 'default'} onApply={applyAIPrice} />
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Selling Price (₹) *</label>
                    <input name="basePrice" type="number" className={`form-input${errors.basePrice ? ' error' : ''}`} value={form.basePrice} onChange={handleChange} placeholder="999" min="1" />
                    {errors.basePrice && <span style={{ color: 'var(--error)', fontSize: 12 }}>{errors.basePrice}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sale Price (₹)</label>
                    <input name="salePrice" type="number" className="form-input" value={form.salePrice} onChange={handleChange} placeholder="799 (optional)" min="1" />
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>If set, this is shown as the current price</span>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Your Cost Price (₹)</label>
                    <input name="costPrice" type="number" className="form-input" value={form.costPrice} onChange={handleChange} placeholder="For AI pricing" min="1" />
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Private – used only by AI engine</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Stock Quantity *</label>
                    <input name="stock" type="number" className={`form-input${errors.stock ? ' error' : ''}`} value={form.stock} onChange={handleChange} placeholder="100" min="0" />
                    {errors.stock && <span style={{ color: 'var(--error)', fontSize: 12 }}>{errors.stock}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">SKU</label>
                    <input name="sku" className="form-input" value={form.sku} onChange={handleChange} placeholder="PROD-001" />
                  </div>
                </div>
              </FormCard>
            </div>

            {/* Sidebar */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <FormCard title="Status">
                <div className="form-group">
                  <label className="form-label">Listing Status</label>
                  <select name="status" className="form-input" value={form.status} onChange={handleChange}>
                    <option value="draft">Draft (not visible)</option>
                    <option value="active">Active (live on marketplace)</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ width: '100%', marginTop: 8 }}>
                  <Save size={16} />
                  {saving ? 'Saving…' : isEdit ? 'Update Product' : 'Publish Product'}
                </button>
              </FormCard>

              {/* Commission preview */}
              {form.basePrice && form.category && (
                <CommissionPreview price={parseFloat(form.basePrice)} category={form.category} />
              )}
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}

function FormCard({ title, children }) {
  return (
    <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px 24px', boxShadow: 'var(--shadow-sm)' }}>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid var(--border-light)' }}>
        {title}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>
    </div>
  );
}

function CommissionPreview({ price, category }) {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    api.post('/pricing/suggest', { category, costPrice: price * 0.5 })
      .then(({ data }) => {
        // Compute commission estimate from category intel
        const RATES = { electronics:8, smartphones:6, laptops:5, fashion:15, clothing:15, footwear:12, beauty:18, health:10, home_kitchen:12, books:8, default:12 };
        const rate = RATES[category] || RATES.default;
        setPreview({ rate, platform: (price * rate / 100).toFixed(2), vendor: (price * (100-rate) / 100).toFixed(2) });
      }).catch(() => {});
  }, [price, category]);

  if (!preview) return null;

  return (
    <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '16px 20px', boxShadow: 'var(--shadow-sm)' }}>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, marginBottom: 12 }}>Commission Preview</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[
          { label: 'Selling Price',       value: `₹${price}`, bold: false },
          { label: `Platform Fee (${preview.rate}%)`, value: `-₹${preview.platform}`, color: 'var(--error)' },
          { label: 'Your Earnings',       value: `₹${preview.vendor}`, bold: true, color: 'var(--success)' },
        ].map((r) => (
          <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
            <span style={{ color: 'var(--text-secondary)' }}>{r.label}</span>
            <span style={{ fontWeight: r.bold ? 800 : 600, color: r.color || 'var(--text-primary)', fontFamily: r.bold ? 'var(--font-display)' : 'inherit' }}>
              {r.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
