/**
 * pages/vendor/VendorSettingsPage.jsx
 * Vendor store settings: profile, Stripe Connect status, banking.
 */

import React, { useEffect, useState } from 'react';
import { Store, CreditCard, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function VendorSettingsPage() {
  const [vendor, setVendor]   = useState(null);
  const [form, setForm]       = useState({});
  const [saving, setSaving]   = useState(false);
  const [stripeStatus, setStripeStatus] = useState(null);

  useEffect(() => {
    Promise.all([api.get('/vendors/me'), api.get('/payments/vendor/status')])
      .then(([vRes, sRes]) => {
        setVendor(vRes.data.vendor);
        setForm({
          storeName  : vRes.data.vendor.storeName   || '',
          description: vRes.data.vendor.description || '',
          logo       : vRes.data.vendor.logo        || '',
          banner     : vRes.data.vendor.banner      || '',
        });
        setStripeStatus(sRes.data);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch('/vendors/me', form);
      setVendor(data.vendor);
      toast.success('Store settings saved!');
    } catch {
      toast.error('Failed to save settings.');
    } finally { setSaving(false); }
  };

  const handleStripeConnect = async () => {
    try {
      const { data } = await api.post('/payments/vendor/onboard');
      window.location.href = data.url;
    } catch {
      toast.error('Failed to start Stripe onboarding.');
    }
  };

  if (!vendor) return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 40, textAlign: 'center' }}>
        <div className="skeleton" style={{ height: 300, maxWidth: 600, margin: '0 auto', borderRadius: 'var(--radius-md)' }} />
      </div>
    </main>
  );

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 20, paddingBottom: 40, maxWidth: 720 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 22, marginBottom: 20 }}>Store Settings</h1>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Store Profile */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, paddingBottom: 14, borderBottom: '1px solid var(--border-light)' }}>
              <Store size={20} style={{ color: 'var(--primary)' }} />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16 }}>Store Profile</span>
            </div>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Store Name</label>
                <input className="form-input" value={form.storeName || ''} onChange={(e) => setForm((f) => ({ ...f, storeName: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Store Description</label>
                <textarea className="form-input" rows={3} value={form.description || ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Logo URL</label>
                  <input className="form-input" value={form.logo || ''} onChange={(e) => setForm((f) => ({ ...f, logo: e.target.value }))} placeholder="https://…" />
                </div>
                <div className="form-group">
                  <label className="form-label">Banner URL</label>
                  <input className="form-input" value={form.banner || ''} onChange={(e) => setForm((f) => ({ ...f, banner: e.target.value }))} placeholder="https://…" />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button type="submit" disabled={saving} className="btn btn-primary">
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Store URL: /vendor/{vendor.storeSlug}</span>
              </div>
            </form>
          </div>

          {/* Stripe Connect */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, paddingBottom: 14, borderBottom: '1px solid var(--border-light)' }}>
              <CreditCard size={20} style={{ color: 'var(--primary)' }} />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16 }}>Payments & Payouts</span>
            </div>

            {stripeStatus?.onboarded ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <CheckCircle size={28} style={{ color: 'var(--success)', flexShrink: 0 }} />
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, color: 'var(--success)', marginBottom: 4 }}>
                    Stripe Account Connected
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    You'll automatically receive payouts after each successful order. Transfers typically arrive in 2–5 business days.
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 16 }}>
                  <AlertCircle size={24} style={{ color: 'var(--warning)', flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Bank Account Not Connected</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                      Connect your bank account via Stripe to receive payouts for your sales. This takes about 5 minutes.
                    </div>
                  </div>
                </div>
                <button onClick={handleStripeConnect} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ExternalLink size={15} /> Connect with Stripe
                </button>
              </div>
            )}
          </div>

          {/* Account info (read-only) */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, marginBottom: 16 }}>Account Information</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[
                { label: 'GSTIN',         val: vendor.gstin        || '—' },
                { label: 'PAN',           val: vendor.pan          || '—' },
                { label: 'Business Type', val: vendor.businessType || '—' },
                { label: 'Status',        val: vendor.status },
                { label: 'Commission Rate', val: vendor.commissionRate ? `${vendor.commissionRate}%` : 'Platform Default' },
                { label: 'Stripe Account', val: vendor.stripeAccountId ? '●●●●●●' + vendor.stripeAccountId.slice(-4) : 'Not connected' },
              ].map((row) => (
                <div key={row.label}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>{row.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{row.val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
