/**
 * pages/CartPage.jsx
 * Full-page cart with item management, price summary, and checkout CTA.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingCart, Tag, ArrowRight, Shield } from 'lucide-react';
import { useCartStore, useAuthStore } from '../context/store';
import { formatPrice, calcDiscount } from '../utils/api';

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const subtotal    = items.reduce((s, i) => s + (i.product.salePrice || i.product.basePrice) * i.quantity, 0);
  const savedAmount = items.reduce((s, i) => {
    const disc = i.product.salePrice ? (i.product.basePrice - i.product.salePrice) * i.quantity : 0;
    return s + disc;
  }, 0);
  const shippingFee = subtotal >= 499 ? 0 : 49;
  const total       = subtotal + shippingFee;

  if (items.length === 0) {
    return (
      <main className="page-content">
        <div className="container" style={{ paddingTop: 60, paddingBottom: 60, textAlign: 'center', maxWidth: 480, margin: '0 auto' }}>
          <div style={{ fontSize: 80, marginBottom: 16 }}>🛒</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 24, marginBottom: 10 }}>Your cart is empty!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 28, fontSize: 15 }}>Looks like you haven't added anything yet. Explore thousands of products.</p>
          <Link to="/products">
            <button className="btn btn-primary" style={{ fontSize: 15, padding: '13px 32px' }}>
              Start Shopping →
            </button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 16, paddingBottom: 40 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 22, marginBottom: 16 }}>
          My Cart ({items.reduce((s, i) => s + i.quantity, 0)} items)
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'flex-start' }}>
          {/* ── Cart Items ──────────────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Delivery badge */}
            {shippingFee === 0 ? (
              <div style={{ background: '#e8f5e9', border: '1px solid #a5d6a7', borderRadius: 'var(--radius-sm)', padding: '10px 16px', fontSize: 13, color: 'var(--success)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                🎉 Your order qualifies for FREE delivery!
              </div>
            ) : (
              <div style={{ background: 'var(--primary-light)', border: '1px solid rgba(40,116,240,0.25)', borderRadius: 'var(--radius-sm)', padding: '10px 16px', fontSize: 13, color: 'var(--primary)', fontWeight: 600 }}>
                Add {formatPrice(499 - subtotal)} more for FREE delivery
              </div>
            )}

            {items.map((item, idx) => {
              const price    = item.product.salePrice || item.product.basePrice;
              const discount = calcDiscount(item.product.basePrice, item.product.salePrice);
              return (
                <div
                  key={`${item.product._id}-${idx}`}
                  style={{
                    background: 'white', borderRadius: 'var(--radius-md)', padding: '20px',
                    boxShadow: 'var(--shadow-sm)', display: 'flex', gap: 20,
                    border: '1px solid var(--border-light)',
                  }}
                >
                  {/* Image */}
                  <Link to={`/product/${item.product.slug || item.product._id}`}>
                    <div style={{ width: 120, height: 120, background: 'var(--bg-page)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
                      <img
                        src={item.product.images?.[0]?.url || 'https://via.placeholder.com/120'}
                        alt={item.product.name}
                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', padding: 8 }}
                      />
                    </div>
                  </Link>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link to={`/product/${item.product.slug || item.product._id}`} style={{ textDecoration: 'none' }}>
                      <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                        {item.product.name}
                      </div>
                    </Link>
                    {item.product.brand && (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>Brand: {item.product.brand}</div>
                    )}
                    {item.variant && (
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
                        {Object.entries(item.variant).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                      </div>
                    )}

                    {/* Price */}
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 12 }}>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 20 }}>{formatPrice(price)}</span>
                      {discount > 0 && (
                        <>
                          <span style={{ fontSize: 14, color: 'var(--text-muted)', textDecoration: 'line-through' }}>{formatPrice(item.product.basePrice)}</span>
                          <span style={{ fontSize: 13, color: 'var(--success)', fontWeight: 700 }}>{discount}% off</span>
                        </>
                      )}
                    </div>

                    {/* Controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                        <button
                          onClick={() => updateQuantity(item.product._id, item.quantity - 1, item.variant)}
                          style={{ width: 36, height: 36, border: 'none', background: 'var(--bg-page)', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}
                        >
                          <Minus size={14} />
                        </button>
                        <span style={{ width: 44, textAlign: 'center', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16 }}>{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product._id, item.quantity + 1, item.variant)}
                          style={{ width: 36, height: 36, border: 'none', background: 'var(--bg-page)', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.product._id, item.variant)}
                        style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--error)', fontSize: 13, fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', padding: '6px 10px', borderRadius: 'var(--radius-sm)' }}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>

                  {/* Line total */}
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 18 }}>
                      {formatPrice(price * item.quantity)}
                    </div>
                    {item.quantity > 1 && (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {formatPrice(price)} × {item.quantity}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Clear cart */}
            <div style={{ textAlign: 'right' }}>
              <button
                onClick={() => { if (window.confirm('Remove all items from cart?')) clearCart(); }}
                style={{ fontSize: 13, color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
              >
                Clear cart
              </button>
            </div>
          </div>

          {/* ── Price Summary ────────────────────────────────────────────── */}
          <div style={{ position: 'sticky', top: 'calc(var(--nav-height) + 16px)', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-light)' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid var(--border-light)' }}>
                Price Details
              </div>

              {[
                { label: `Price (${items.reduce((s, i) => s + i.quantity, 0)} items)`, val: formatPrice(subtotal) },
                { label: 'Discount',         val: savedAmount > 0 ? `-${formatPrice(savedAmount)}` : '—', color: savedAmount > 0 ? 'var(--success)' : undefined },
                { label: 'Delivery Charges', val: shippingFee === 0 ? 'FREE' : formatPrice(shippingFee), color: 'var(--success)' },
              ].map((row) => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 12 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
                  <span style={{ fontWeight: 600, color: row.color }}>{row.val}</span>
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 18, paddingTop: 12, borderTop: '1px solid var(--border)', marginTop: 4 }}>
                <span>Total Amount</span>
                <span>{formatPrice(total)}</span>
              </div>

              {savedAmount > 0 && (
                <div style={{ background: '#e8f5e9', color: 'var(--success)', fontWeight: 700, fontSize: 13, textAlign: 'center', padding: '8px', borderRadius: 'var(--radius-sm)', marginTop: 12 }}>
                  🎉 You save {formatPrice(savedAmount)} on this order!
                </div>
              )}

              <button
                onClick={() => user ? navigate('/checkout') : navigate('/login', { state: { from: '/checkout' } })}
                className="btn btn-accent"
                style={{ width: '100%', marginTop: 16, padding: 13, fontSize: 16 }}
              >
                Proceed to Checkout <ArrowRight size={18} />
              </button>
            </div>

            {/* Trust badge */}
            <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '14px 16px', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Shield size={18} style={{ color: 'var(--success)', flexShrink: 0 }} />
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                <strong>Safe & Secure Payments.</strong> Powered by Stripe. All major cards, UPI & net banking accepted.
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
