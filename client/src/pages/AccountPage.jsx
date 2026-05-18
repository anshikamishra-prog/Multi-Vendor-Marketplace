/**
 * pages/AccountPage.jsx
 * Buyer profile: name, phone, avatar update.
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, ShoppingBag, Save, Heart } from 'lucide-react';
import { useAuthStore } from '../context/store';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function AccountPage() {
  const { user, setUser } = useAuthStore();
  const [form, setForm]   = useState({ name: user?.name || '', phone: user?.phone || '', avatar: user?.avatar || '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch('/auth/me', form);
      setUser(data.user);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 20, paddingBottom: 40, maxWidth: 860 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 22, marginBottom: 20 }}>My Account</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20 }}>
          {/* Sidebar nav */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden', alignSelf: 'flex-start' }}>
            <div style={{ background: 'var(--primary)', padding: '20px 16px', color: 'white' }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
                {user?.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : <User size={24} />}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15 }}>{user?.name}</div>
              <div style={{ fontSize: 12, opacity: 0.8, marginTop: 2 }}>{user?.email}</div>
            </div>
            {[
              { icon: <User size={15} />, label: 'My Profile', to: '/account/profile', active: true },
              { icon: <ShoppingBag size={15} />, label: 'My Orders', to: '/account/orders' },
              { icon: <Heart size={15} />, label: 'Wishlist', to: '/account/wishlist' },
            ].map((item) => (
              <Link
                key={item.label}
                to={item.to}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '13px 16px',
                  fontSize: 13, fontWeight: 700, color: item.active ? 'var(--primary)' : 'var(--text-primary)',
                  background: item.active ? 'var(--primary-light)' : 'transparent',
                  borderLeft: item.active ? '3px solid var(--primary)' : '3px solid transparent',
                  transition: 'all 0.15s',
                }}
              >
                {item.icon} {item.label}
              </Link>
            ))}
          </div>

          {/* Profile form */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, marginBottom: 24 }}>Personal Information</div>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 480 }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Your full name" />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-input" value={user?.email} disabled style={{ background: 'var(--bg-page)', color: 'var(--text-muted)' }} />
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Email cannot be changed</span>
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input className="form-input" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" />
              </div>
              <div className="form-group">
                <label className="form-label">Avatar URL</label>
                <input className="form-input" value={form.avatar} onChange={(e) => setForm((f) => ({ ...f, avatar: e.target.value }))} placeholder="https://..." />
              </div>
              <button type="submit" disabled={saving} className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '11px 28px' }}>
                <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
