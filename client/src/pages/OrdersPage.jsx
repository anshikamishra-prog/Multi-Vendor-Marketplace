/**
 * pages/OrdersPage.jsx
 * Buyer's complete order history with status badges and track links.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight, Search } from 'lucide-react';
import api, { formatPrice } from '../utils/api';

const STATUS_STYLE = {
  pending   : { bg: '#fff3e0', color: '#f57c00' },
  confirmed : { bg: 'var(--primary-light)', color: 'var(--primary)' },
  processing: { bg: '#e3f2fd', color: '#1565c0' },
  shipped   : { bg: '#e8eaf6', color: '#3949ab' },
  delivered : { bg: '#e8f5e9', color: 'var(--success)' },
  cancelled : { bg: '#ffebee', color: 'var(--error)' },
};

export default function OrdersPage() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');

  useEffect(() => {
    api.get('/orders/my')
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = orders.filter((o) =>
    !search || o.orderNumber?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 20, paddingBottom: 40, maxWidth: 860 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 22, marginBottom: 20 }}>My Orders</h1>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="form-input"
            placeholder="Search by order number…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 38, background: 'white' }}
          />
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 110, borderRadius: 'var(--radius-md)' }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '60px 20px', textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
            <Package size={56} style={{ color: 'var(--border)', margin: '0 auto 16px' }} />
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>No orders found</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>
              {orders.length === 0 ? "You haven't placed any orders yet." : 'No orders match your search.'}
            </p>
            {orders.length === 0 && (
              <Link to="/products">
                <button className="btn btn-primary" style={{ marginTop: 20 }}>Start Shopping</button>
              </Link>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map((order) => {
              const style = STATUS_STYLE[order.status] || STATUS_STYLE.pending;
              const firstItem = order.items?.[0];
              return (
                <Link key={order._id} to={`/account/orders/${order._id}`} style={{ textDecoration: 'none' }}>
                  <div style={{
                    background: 'white', borderRadius: 'var(--radius-md)', padding: '18px 20px',
                    boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-light)',
                    display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer',
                    transition: 'box-shadow 0.15s, transform 0.15s',
                  }}
                    onMouseEnter={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; e.currentTarget.style.transform = 'none'; }}
                  >
                    {/* Thumbnail */}
                    <div style={{ width: 64, height: 64, background: 'var(--bg-page)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {firstItem?.product?.images?.[0]?.url ? (
                        <img src={firstItem.product.images[0].url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 6 }} />
                      ) : (
                        <Package size={28} style={{ color: 'var(--border)' }} />
                      )}
                    </div>

                    {/* Details */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15 }}>{order.orderNumber}</span>
                        <span style={{ padding: '2px 10px', borderRadius: 'var(--radius-full)', fontSize: 11, fontWeight: 800, fontFamily: 'var(--font-display)', background: style.bg, color: style.color }}>
                          {order.status.toUpperCase()}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        {' · '}{order.items?.length} item{order.items?.length !== 1 ? 's' : ''}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {order.items?.slice(0, 2).map((i) => i.name || i.product?.name).join(', ')}
                        {order.items?.length > 2 ? ` +${order.items.length - 2} more` : ''}
                      </div>
                    </div>

                    {/* Amount */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 17 }}>{formatPrice(order.totalAmount)}</div>
                      <div style={{ fontSize: 12, color: order.paymentStatus === 'paid' ? 'var(--success)' : 'var(--warning)', fontWeight: 700, marginTop: 3 }}>
                        {order.paymentStatus}
                      </div>
                    </div>

                    <ChevronRight size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
