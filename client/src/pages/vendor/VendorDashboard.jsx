/**
 * pages/vendor/VendorDashboard.jsx
 * Full analytics dashboard: revenue charts, top products, recent orders, quick actions.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import {
  Package, DollarSign, ShoppingBag, Star, Plus, TrendingUp, AlertCircle, ExternalLink, Settings,
} from 'lucide-react';
import api, { formatPrice } from '../../utils/api';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function VendorDashboard() {
  const [dash, setDash]     = useState(null);
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, vendorRes] = await Promise.all([
          api.get('/vendors/me/dashboard'),
          api.get('/vendors/me'),
        ]);
        setDash(dashRes.data.dashboard);
        setVendor(vendorRes.data.vendor);
      } catch { /* handle */ } finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <LoadingSkeleton />;

  const summary = dash?.summary || {};
  const chartData = (dash?.monthlyRevenue || []).map((m) => ({
    name    : MONTHS[m._id.month - 1],
    revenue : Math.round(m.revenue),
    earnings: Math.round(m.earnings),
    orders  : m.orders,
  }));

  const needsStripe = !vendor?.stripeOnboarded;

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 20, paddingBottom: 40 }}>

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 24, marginBottom: 4 }}>
              {vendor?.storeName || 'My Store'}
            </h1>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className={`badge badge-${vendor?.status === 'approved' ? 'success' : 'warning'}`} style={{ fontSize: 12 }}>
                {vendor?.status}
              </span>
              {vendor?.averageRating > 0 && (
                <span className="rating" style={{ fontSize: 12 }}>{vendor.averageRating} <span className="rating-star" /></span>
              )}
              {vendor?.storeSlug && (
                <Link to={`/vendor/${vendor.storeSlug}`} style={{ color: 'var(--primary)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}>
                  View Store <ExternalLink size={12} />
                </Link>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/vendor/products/new">
              <button className="btn btn-accent"><Plus size={16} /> Add Product</button>
            </Link>
            <Link to="/vendor/settings">
              <button className="btn btn-outline"><Settings size={16} /></button>
            </Link>
          </div>
        </div>

        {/* ── Stripe Warning ────────────────────────────────────────────────── */}
        {needsStripe && (
          <div style={{ background: '#fff8e1', border: '1.5px solid #ffd54f', borderRadius: 'var(--radius-md)', padding: '14px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
            <AlertCircle size={20} style={{ color: 'var(--warning)', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: 14 }}>Connect your bank account to receive payouts</strong>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>Complete Stripe onboarding to start receiving payments for your sales.</div>
            </div>
            <button
              onClick={async () => {
                try {
                  const { data } = await api.post('/payments/vendor/onboard');
                  window.location.href = data.url;
                } catch { alert('Failed to start Stripe onboarding.'); }
              }}
              className="btn btn-primary btn-sm"
            >
              Connect Stripe →
            </button>
          </div>
        )}

        {/* ── Summary Cards ─────────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 20 }}>
          {[
            { label: 'Total Revenue',    value: formatPrice(summary.totalRevenue || 0),  icon: <DollarSign size={22} />, color: 'var(--primary)', sub: `${summary.ordersLast30 || 0} orders this month` },
            { label: 'Net Earnings',     value: formatPrice(summary.totalEarnings || 0), icon: <TrendingUp size={22} />, color: 'var(--success)', sub: 'After platform commission' },
            { label: 'Total Orders',     value: (summary.totalOrders || 0).toLocaleString(), icon: <ShoppingBag size={22} />, color: 'var(--accent)', sub: `${summary.ordersLast7 || 0} in last 7 days` },
            { label: 'Active Products',  value: (summary.totalProducts || 0).toLocaleString(), icon: <Package size={22} />, color: '#9c27b0', sub: 'Listed on marketplace' },
            { label: 'Store Rating',     value: (summary.averageRating || 0).toFixed(1) + ' ★', icon: <Star size={22} />, color: '#f57c00', sub: `${summary.totalReviews || 0} total reviews` },
          ].map((card) => (
            <div key={card.label} style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px', boxShadow: 'var(--shadow-sm)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ color: card.color, background: `${card.color}18`, padding: 10, borderRadius: 'var(--radius-sm)' }}>{card.icon}</div>
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 24, color: 'var(--text-primary)' }}>{card.value}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-secondary)' }}>{card.label}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{card.sub}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
          {/* ── Revenue Chart ─────────────────────────────────────────────── */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px 24px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, marginBottom: 20 }}>
              Revenue vs Earnings (Last 6 Months)
            </div>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v, n) => [formatPrice(v), n === 'revenue' ? 'Revenue' : 'Earnings']} />
                  <Line type="monotone" dataKey="revenue"  stroke="var(--primary)" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="earnings" stroke="var(--success)" strokeWidth={2.5} dot={{ r: 4 }} strokeDasharray="5 3" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', flexDirection: 'column', gap: 8 }}>
                <TrendingUp size={40} style={{ opacity: 0.3 }} />
                <span style={{ fontSize: 13 }}>No sales data yet. Start selling to see your chart!</span>
              </div>
            )}
          </div>

          {/* ── Orders by Month (bar) ─────────────────────────────────────── */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px 24px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, marginBottom: 20 }}>Orders / Month</div>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="orders" fill="var(--accent)" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No data</div>
            )}
          </div>
        </div>

        {/* ── Top Products + Recent Orders ─────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>

          {/* Top Products */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px 24px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16 }}>Top Products</div>
              <Link to="/vendor/products" style={{ color: 'var(--primary)', fontSize: 13, fontWeight: 700 }}>View All</Link>
            </div>
            {(dash?.topProducts || []).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-muted)' }}>
                <Package size={36} style={{ opacity: 0.3, margin: '0 auto 10px' }} />
                <div style={{ fontSize: 13 }}>No products yet. <Link to="/vendor/products/new" style={{ color: 'var(--primary)', fontWeight: 700 }}>Add your first!</Link></div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {dash.topProducts.map((p, i) => (
                  <div key={p._id} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 18, color: 'var(--text-muted)', width: 24, textAlign: 'center' }}>#{i+1}</span>
                    <img src={p.images?.[0]?.url || 'https://via.placeholder.com/44'} alt={p.name} style={{ width: 44, height: 44, borderRadius: 'var(--radius-sm)', objectFit: 'contain', background: 'var(--bg-page)', padding: 4, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatPrice(p.basePrice)} • {p.totalSold} sold</div>
                    </div>
                    {p.averageRating > 0 && <span className="rating" style={{ fontSize: 11 }}>{p.averageRating} <span className="rating-star" /></span>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Orders */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px 24px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16 }}>Recent Orders</div>
              <Link to="/vendor/orders" style={{ color: 'var(--primary)', fontSize: 13, fontWeight: 700 }}>View All</Link>
            </div>
            {(dash?.recentOrders || []).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-muted)' }}>
                <ShoppingBag size={36} style={{ opacity: 0.3, margin: '0 auto 10px' }} />
                <div style={{ fontSize: 13 }}>No orders yet</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {dash.recentOrders.slice(0, 6).map((o) => (
                  <div key={o._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13 }}>{o.orderNumber}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{o.buyer?.name} • {new Date(o.createdAt).toLocaleDateString('en-IN')}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14 }}>{formatPrice(o.totalAmount)}</div>
                      <span className={`badge badge-${o.status === 'delivered' ? 'success' : o.status === 'cancelled' ? 'error' : 'primary'}`} style={{ fontSize: 10 }}>
                        {o.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function LoadingSkeleton() {
  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14, marginBottom: 20 }}>
          {Array(5).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 'var(--radius-md)' }} />)}
        </div>
        <div className="skeleton" style={{ height: 300, borderRadius: 'var(--radius-md)' }} />
      </div>
    </main>
  );
}
