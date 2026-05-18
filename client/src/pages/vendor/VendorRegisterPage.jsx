/**
 * pages/vendor/VendorRegisterPage.jsx
 * Onboarding form for new vendors: store name, description, business type, GSTIN.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, CheckCircle } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const BUSINESS_TYPES = [
  { value: 'individual',      label: 'Individual' },
  { value: 'sole_proprietor', label: 'Sole Proprietor' },
  { value: 'partnership',     label: 'Partnership' },
  { value: 'private_limited', label: 'Private Limited' },
  { value: 'llp',             label: 'LLP' },
];

export default function VendorRegisterPage() {
  const navigate = useNavigate();
  const [form, setForm]     = useState({ storeName: '', description: '', businessType: 'individual', gstin: '', pan: '' });
  const [saving, setSaving] = useState(false);
  const [done, setDone]     = useState(false);
  const [error, setError]   = useState('');
  const [existing, setExisting] = useState(false);

  useEffect(() => {
    api.get('/vendors/me')
      .then(() => setExisting(true))
      .catch(() => {});
  }, []);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.storeName.trim()) { setError('Store name is required'); return; }
    setSaving(true);
    setError('');
    try {
      await api.post('/vendors/register', form);
      setDone(true);
      toast.success('Vendor profile created! Pending approval.');
      setTimeout(() => navigate('/vendor/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    } finally { setSaving(false); }
  };

  if (existing) return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 60, textAlign: 'center', maxWidth: 480 }}>
        <Store size={56} style={{ color: 'var(--primary)', margin: '0 auto 16px' }} />
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 900 }}>You already have a vendor account!</h2>
        <button onClick={() => navigate('/vendor/dashboard')} className="btn btn-primary" style={{ marginTop: 20 }}>Go to Dashboard</button>
      </div>
    </main>
  );

  if (done) return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 80, textAlign: 'center', maxWidth: 480 }}>
        <CheckCircle size={64} style={{ color: 'var(--success)', margin: '0 auto 16px' }} />
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 24, marginBottom: 10 }}>Application Submitted!</h2>
        <p style={{ color: 'var(--text-muted)' }}>Your vendor account is under review. You'll be approved within 24 hours. Redirecting to dashboard…</p>
      </div>
    </main>
  );

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Store size={28} style={{ color: 'var(--primary)' }} />
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 28, marginBottom: 8 }}>Open Your Store on Vaizai</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>Start selling to millions of customers with AI-powered pricing and automated payouts.</p>
          </div>

          {/* Benefits */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 32 }}>
            {['📈 AI Pricing', '💳 Stripe Payouts', '📊 Analytics'].map((b) => (
              <div key={b} style={{ background: 'var(--primary-light)', borderRadius: 'var(--radius-md)', padding: '14px 16px', textAlign: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--primary)' }}>{b}</div>
            ))}
          </div>

          {/* Form */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '28px 32px', boxShadow: 'var(--shadow-sm)' }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="form-group">
                <label className="form-label">Store Name *</label>
                <input name="storeName" className="form-input" value={form.storeName} onChange={handleChange} placeholder="e.g. Raj Electronics" />
              </div>
              <div className="form-group">
                <label className="form-label">Store Description</label>
                <textarea name="description" className="form-input" value={form.description} onChange={handleChange} rows={3} placeholder="Tell customers what you sell…" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Business Type</label>
                  <select name="businessType" className="form-input" value={form.businessType} onChange={handleChange}>
                    {BUSINESS_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">GSTIN (optional)</label>
                  <input name="gstin" className="form-input" value={form.gstin} onChange={handleChange} placeholder="27AAAAA0000A1Z5" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">PAN Number (optional)</label>
                <input name="pan" className="form-input" value={form.pan} onChange={handleChange} placeholder="AAAAA0000A" />
              </div>

              {error && (
                <div style={{ background: '#ffebee', color: 'var(--error)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontSize: 13 }}>{error}</div>
              )}

              <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '14px', fontSize: 16, marginTop: 8 }}>
                {saving ? 'Submitting…' : 'Register My Store →'}
              </button>
              <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
                By registering, you agree to our Seller Terms & Conditions. Your account will be reviewed within 24 hours.
              </p>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
