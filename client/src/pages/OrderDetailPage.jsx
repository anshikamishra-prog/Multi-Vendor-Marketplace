/**
 * pages/OrderDetailPage.jsx
 * Full order detail: items, shipping, payment, per-item status tracking.
 */

import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package, Truck, CheckCircle, Clock, XCircle, MapPin } from 'lucide-react';
import api, { formatPrice } from '../utils/api';

const STATUS_ICONS = {
  pending   : <Clock size={16} />,
  confirmed : <Package size={16} />,
  shipped   : <Truck size={16} />,
  delivered : <CheckCircle size={16} />,
  cancelled : <XCircle size={16} />,
};

const STATUS_COLOR = {
  pending   : 'var(--warning)',
  confirmed : 'var(--primary)',
  processing: 'var(--primary)',
  shipped   : '#5c6bc0',
  delivered : 'var(--success)',
  cancelled : 'var(--error)',
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 20 }}>
        <div className="skeleton" style={{ height: 400, borderRadius: 'var(--radius-md)' }} />
      </div>
    </main>
  );

  if (!order) return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 60, textAlign: 'center' }}>
        <h2>Order not found.</h2>
        <Link to="/account/orders" className="btn btn-primary" style={{ marginTop: 20, display: 'inline-flex' }}>Back to Orders</Link>
      </div>
    </main>
  );

  const addr = order.shippingAddress;

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 16, paddingBottom: 40, maxWidth: 860 }}>
        <Link to="/account/orders" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--primary)', fontWeight: 700, fontSize: 14, marginBottom: 16 }}>
          <ArrowLeft size={16} /> Back to Orders
        </Link>

        {/* Header */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px 24px', boxShadow: 'var(--shadow-sm)', marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 20, marginBottom: 4 }}>
              {order.orderNumber}
            </h1>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 22, fontFamily: 'var(--font-display)', fontWeight: 900 }}>{formatPrice(order.totalAmount)}</div>
            <div style={{ fontSize: 12, color: order.paymentStatus === 'paid' ? 'var(--success)' : 'var(--warning)', fontWeight: 700, marginTop: 2 }}>
              Payment: {order.paymentStatus}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>
          {/* Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {order.items?.map((item) => {
              const statusColor = STATUS_COLOR[item.status] || 'var(--text-muted)';
              return (
                <div key={item._id} style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '18px 20px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', gap: 14, marginBottom: 14 }}>
                    <div style={{ width: 80, height: 80, background: 'var(--bg-page)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {item.image ? (
                        <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 8 }} />
                      ) : <Package size={28} style={{ color: 'var(--border)' }} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4, lineHeight: 1.4 }}>{item.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>Qty: {item.quantity} × {formatPrice(item.unitPrice)}</div>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16 }}>{formatPrice(item.totalPrice)}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: statusColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12, background: `${statusColor}18`, padding: '4px 10px', borderRadius: 'var(--radius-full)' }}>
                        {STATUS_ICONS[item.status]}
                        {item.status?.toUpperCase()}
                      </div>
                    </div>
                  </div>
                  {/* Tracking */}
                  {item.trackingNumber && (
                    <div style={{ background: 'var(--bg-page)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', fontSize: 13 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Tracking: </span>
                      {item.trackingUrl ? (
                        <a href={item.trackingUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: 700 }}>{item.trackingNumber}</a>
                      ) : (
                        <span style={{ fontWeight: 700 }}>{item.trackingNumber}</span>
                      )}
                    </div>
                  )}
                  {/* Sold by */}
                  {item.vendor?.storeName && (
                    <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                      Sold by: <Link to={`/vendor/${item.vendor.storeSlug}`} style={{ color: 'var(--primary)', fontWeight: 700 }}>{item.vendor.storeName}</Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Shipping address */}
            {addr && (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '16px 20px', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, marginBottom: 12 }}>
                  <MapPin size={16} style={{ color: 'var(--primary)' }} /> Delivery Address
                </div>
                <div style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{addr.name}</div>
                  {addr.phone && <div>{addr.phone}</div>}
                  <div>{addr.street}</div>
                  <div>{addr.city}, {addr.state} — {addr.pincode}</div>
                  <div>{addr.country}</div>
                </div>
              </div>
            )}

            {/* Price breakdown */}
            <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '16px 20px', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, marginBottom: 14 }}>Price Summary</div>
              {[
                { label: 'Subtotal',        val: formatPrice(order.subtotal) },
                { label: 'Shipping',        val: order.shippingCharge === 0 ? 'FREE' : formatPrice(order.shippingCharge), color: 'var(--success)' },
                { label: 'Discount',        val: order.discount > 0 ? `-${formatPrice(order.discount)}` : '—', color: 'var(--success)' },
              ].map((r) => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8, color: 'var(--text-secondary)' }}>
                  <span>{r.label}</span>
                  <span style={{ fontWeight: 600, color: r.color }}>{r.val}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 17, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                <span>Total</span>
                <span>{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
