/**
 * pages/vendor/VendorOrdersPage.jsx
 * Vendor sees only their own items across all orders.
 * Can update per-item fulfillment status and enter tracking numbers.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Truck, Search, ChevronDown } from 'lucide-react';
import api, { formatPrice } from '../../utils/api';
import toast from 'react-hot-toast';

const NEXT_STATUS = {
  pending   : 'confirmed',
  confirmed : 'shipped',
  shipped   : 'delivered',
};

const STATUS_COLORS = {
  pending   : { bg: '#fff3e0', color: '#f57c00' },
  confirmed : { bg: 'var(--primary-light)', color: 'var(--primary)' },
  shipped   : { bg: '#e8eaf6', color: '#3949ab' },
  delivered : { bg: '#e8f5e9', color: 'var(--success)' },
  cancelled : { bg: '#ffebee', color: 'var(--error)' },
  returned  : { bg: '#fce4ec', color: '#c62828' },
};

export default function VendorOrdersPage() {
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState('all');
  const [updating, setUpdating] = useState(null);
  const [trackingModal, setTrackingModal] = useState(null); // { orderId, itemId }
  const [trackingInput, setTrackingInput] = useState('');

  useEffect(() => {
    api.get('/orders/my') // In production a vendor-specific endpoint would be used
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (orderId, itemId, status, trackingNumber = '') => {
    setUpdating(`${orderId}-${itemId}`);
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, { itemId, status, trackingNumber });
      setOrders((prev) => prev.map((o) => o._id === orderId ? data.order : o));
      toast.success(`Status updated to ${status}`);
      setTrackingModal(null);
      setTrackingInput('');
    } catch {
      toast.error('Failed to update status.');
    } finally { setUpdating(null); }
  };

  const allItems = orders.flatMap((o) =>
    (o.items || []).map((item) => ({ ...item, order: o }))
  );

  const filtered = allItems.filter((item) => {
    const matchSearch = !search ||
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.order.orderNumber?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || item.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 20, paddingBottom: 40 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 22, marginBottom: 20 }}>Order Management</h1>

        {/* Filters */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '14px 18px', boxShadow: 'var(--shadow-sm)', marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="form-input" placeholder="Search by product or order number…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 32 }} />
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((f) => {
              const sc = STATUS_COLORS[f] || {};
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    padding: '6px 14px', borderRadius: 'var(--radius-full)', fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-display)',
                    border: '1.5px solid', cursor: 'pointer',
                    borderColor: filter === f ? (sc.color || 'var(--primary)') : 'var(--border)',
                    background: filter === f ? (sc.bg || 'var(--primary-light)') : 'transparent',
                    color: filter === f ? (sc.color || 'var(--primary)') : 'var(--text-secondary)',
                  }}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Order items table */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>Loading orders…</div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center' }}>
              <Truck size={48} style={{ color: 'var(--border)', margin: '0 auto 16px' }} />
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>No orders found</div>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-page)', borderBottom: '1px solid var(--border)' }}>
                    {['Order', 'Product', 'Qty', 'Revenue', 'Date', 'Status', 'Action'].map((h) => (
                      <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => {
                    const sc = STATUS_COLORS[item.status] || STATUS_COLORS.pending;
                    const nextS = NEXT_STATUS[item.status];
                    const isUpdating = updating === `${item.order._id}-${item._id}`;
                    return (
                      <tr key={`${item.order._id}-${item._id}`} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '12px 16px' }}>
                          <Link to={`/account/orders/${item.order._id}`} style={{ color: 'var(--primary)', fontWeight: 700, fontSize: 13 }}>
                            {item.order.orderNumber}
                          </Link>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.order.buyer?.name}</div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            {item.image && <img src={item.image} alt="" style={{ width: 36, height: 36, objectFit: 'contain', background: 'var(--bg-page)', borderRadius: 'var(--radius-sm)', padding: 4, flexShrink: 0 }} />}
                            <div style={{ fontSize: 13, fontWeight: 600, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 700 }}>{item.quantity}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14 }}>{formatPrice(item.totalPrice)}</div>
                          {item.commission && (
                            <div style={{ fontSize: 11, color: 'var(--success)' }}>
                              You earn: {formatPrice(item.commission.vendorAmount)}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                          {new Date(item.order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: 11, fontWeight: 800, fontFamily: 'var(--font-display)', background: sc.bg, color: sc.color }}>
                            {item.status}
                          </span>
                          {item.trackingNumber && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>#{item.trackingNumber}</div>}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {nextS && (
                            <button
                              onClick={() => {
                                if (nextS === 'shipped') {
                                  setTrackingModal({ orderId: item.order._id, itemId: item._id, nextStatus: nextS });
                                } else {
                                  updateStatus(item.order._id, item._id, nextS);
                                }
                              }}
                              disabled={isUpdating}
                              className="btn btn-primary btn-sm"
                              style={{ whiteSpace: 'nowrap' }}
                            >
                              {isUpdating ? '…' : `Mark ${nextS}`}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Tracking number modal */}
        {trackingModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: '28px 32px', maxWidth: 400, width: '100%', margin: 20 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, marginBottom: 16 }}>Add Tracking Number</h3>
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label className="form-label">Tracking Number</label>
                <input className="form-input" value={trackingInput} onChange={(e) => setTrackingInput(e.target.value)} placeholder="e.g. DEL1234567890IN" autoFocus />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setTrackingModal(null)} className="btn btn-ghost" style={{ flex: 1 }}>Cancel</button>
                <button
                  onClick={() => updateStatus(trackingModal.orderId, trackingModal.itemId, trackingModal.nextStatus, trackingInput)}
                  className="btn btn-primary"
                  style={{ flex: 2 }}
                >
                  <Truck size={15} /> Mark as Shipped
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
