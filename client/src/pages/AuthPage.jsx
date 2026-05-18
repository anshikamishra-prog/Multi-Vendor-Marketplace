/**
 * pages/AuthPage.jsx
 * Combined Login / Register page with role selection (buyer vs vendor).
 */

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Store, ShoppingBag } from 'lucide-react';
import { useAuthStore } from '../context/store';

export default function AuthPage({ mode = 'login' }) {
  const navigate   = useNavigate();
  const location   = useLocation();
  const { login, register, loading } = useAuthStore();
  const redirect   = location.state?.from || '/';

  const [isLogin, setIsLogin] = useState(mode === 'login');
  const [showPwd, setShowPwd] = useState(false);
  const [role, setRole]       = useState('buyer');
  const [form, setForm]       = useState({ name: '', email: '', password: '' });
  const [error, setError]     = useState('');

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    let result;
    if (isLogin) {
      result = await login(form.email, form.password);
    } else {
      if (!form.name.trim()) { setError('Name is required'); return; }
      result = await register(form.name, form.email, form.password, role);
    }

    if (result.success) {
      navigate(role === 'vendor' ? '/vendor/dashboard' : redirect);
    } else {
      setError(result.error || 'Something went wrong. Please try again.');
    }
  };

  return (
    <main style={{ minHeight: '100vh', background: 'linear-gradient(135deg, var(--primary) 0%, #1a5dc8 50%, #172337 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', maxWidth: 900, width: '100%', borderRadius: 'var(--radius-xl)', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}>

        {/* Left panel */}
        <div style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.05) 100%)', backdropFilter: 'blur(20px)', padding: '48px 40px', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 32, marginBottom: 8 }}>vaizai</div>
            <div style={{ opacity: 0.8, fontSize: 14 }}>India's Smartest Multi-Vendor Marketplace</div>
          </div>
          <div>
            {[
              { emoji: '📈', title: 'AI-Powered Pricing',  desc: 'Get intelligent price suggestions for your products based on market data' },
              { emoji: '💳', title: 'Instant Payouts',      desc: 'Automated Stripe Connect payouts directly to your bank account' },
              { emoji: '📊', title: 'Live Analytics',       desc: 'Real-time sales dashboard with revenue charts and order tracking' },
            ].map((f) => (
              <div key={f.title} style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
                <div style={{ fontSize: 28, flexShrink: 0 }}>{f.emoji}</div>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, marginBottom: 3 }}>{f.title}</div>
                  <div style={{ fontSize: 13, opacity: 0.8, lineHeight: 1.5 }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, opacity: 0.6 }}>© 2024 Vaizai Solution · Vaizai Solution Internship Project</div>
        </div>

        {/* Right panel (form) */}
        <div style={{ background: 'white', padding: '48px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 26, marginBottom: 6 }}>
            {isLogin ? 'Welcome back!' : 'Create an account'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28 }}>
            {isLogin ? 'Sign in to continue to Vaizai' : 'Join thousands of buyers and sellers'}
          </p>

          {/* Role picker (register only) */}
          {!isLogin && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
              {[
                { value: 'buyer',  label: 'I want to Buy', icon: <ShoppingBag size={20} /> },
                { value: 'vendor', label: 'I want to Sell', icon: <Store size={20} /> },
              ].map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  style={{
                    padding: '14px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                    border: `2px solid ${role === r.value ? 'var(--primary)' : 'var(--border)'}`,
                    background: role === r.value ? 'var(--primary-light)' : 'transparent',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                    color: role === r.value ? 'var(--primary)' : 'var(--text-secondary)',
                    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13,
                    transition: 'all 0.15s',
                  }}
                >
                  {r.icon}
                  {r.label}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {!isLogin && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input name="name" className="form-input" value={form.name} onChange={handleChange} placeholder="Raj Kumar" autoComplete="name" />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input name="email" type="email" className="form-input" value={form.email} onChange={handleChange} placeholder="you@example.com" autoComplete="email" />
            </div>
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                Password
                {isLogin && <Link to="/forgot-password" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: 12 }}>Forgot?</Link>}
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  name="password"
                  type={showPwd ? 'text' : 'password'}
                  className="form-input"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 6 characters"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  style={{ paddingRight: 44 }}
                />
                <button type="button" onClick={() => setShowPwd((v) => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ background: '#ffebee', color: 'var(--error)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600 }}>
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', padding: 14, fontSize: 16, marginTop: 4 }}>
              {loading ? 'Please wait…' : isLogin ? 'Login' : `Create ${role === 'vendor' ? 'Seller' : 'Buyer'} Account`}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--text-muted)' }}>
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              onClick={() => { setIsLogin((v) => !v); setError(''); setForm({ name: '', email: '', password: '' }); }}
              style={{ color: 'var(--primary)', fontWeight: 800, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-display)', fontSize: 13 }}
            >
              {isLogin ? 'Sign Up' : 'Login'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
