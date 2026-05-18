/**
 * components/cart/CartDrawer.jsx
 * Side-panel cart with item list, quantity controls, and checkout CTA.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../../context/store';
import { formatPrice } from '../../utils/api';

export default function CartDrawer({ open, onClose }) {
  const { items, updateQuantity, removeItem } = useCartStore();
  const subtotal = items.reduce((s, i) => s + (i.product.salePrice || i.product.basePrice) * i.quantity, 0);
  const shipping = subtotal >= 499 ? 0 : 49;

  return (
    <>
      {/* Overlay */}
      {open && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
            zIndex: 1100, animation: 'fadeIn 0.2s ease',
          }}
        />
      )}

      {/* Drawer */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, width: 400, maxWidth: '100vw',
        background: 'white', zIndex: 1101, display: 'flex', flexDirection: 'column',
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.3s cubic-bezier(0.4,0,0.2,1)',
        boxShadow: 'var(--shadow-lg)',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px', borderBottom: '1px solid var(--border)',
          background: 'var(--primary)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'white' }}>
            <ShoppingBag size={20} />
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18 }}>
              My Cart ({items.reduce((s, i) => s + i.quantity, 0)})
            </span>
          </div>
          <button onClick={onClose} style={{ color: 'white', background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px' }}>
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
              <ShoppingBag size={56} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>Your cart is empty</div>
              <div style={{ fontSize: 13 }}>Add items to get started</div>
              <button onClick={onClose} className="btn btn-primary" style={{ marginTop: 20 }}>Continue Shopping</button>
            </div>
          ) : (
            items.map((item, idx) => {
              const price = item.product.salePrice || item.product.basePrice;
              return (
                <div
                  key={`${item.product._id}-${idx}`}
                  style={{ display: 'flex', gap: 12, padding: '16px 0', borderBottom: '1px solid var(--border-light)' }}
                >
                  <img
                    src={item.product.images?.[0]?.url || 'https://via.placeholder.com/70'}
                    alt={item.product.name}
                    style={{ width: 70, height: 70, objectFit: 'contain', borderRadius: 'var(--radius-sm)', background: 'var(--bg-page)', padding: 4, flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.35, marginBottom: 4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {item.product.name}
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, color: 'var(--text-primary)', marginBottom: 8 }}>
                      {formatPrice(price * item.quantity)}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {/* Qty controls */}
                      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                        <button
                          onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                          style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'var(--bg-page)', border: 'none' }}
                        >
                          <Minus size={12} />
                        </button>
                        <span style={{ width: 32, textAlign: 'center', fontWeight: 700, fontSize: 13 }}>{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                          style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'var(--bg-page)', border: 'none' }}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.product._id)}
                        style={{ color: 'var(--error)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Summary + CTA */}
        {items.length > 0 && (
          <div style={{ padding: 20, borderTop: '1px solid var(--border)', background: 'var(--bg-page)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
              <span style={{ fontWeight: 600 }}>{formatPrice(subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Shipping</span>
              <span style={{ color: shipping === 0 ? 'var(--success)' : 'inherit', fontWeight: 600 }}>
                {shipping === 0 ? 'FREE' : formatPrice(shipping)}
              </span>
            </div>
            {shipping > 0 && (
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
                Add {formatPrice(499 - subtotal)} more for free shipping
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17, padding: '10px 0', borderTop: '1px solid var(--border)' }}>
              <span>Total</span>
              <span>{formatPrice(subtotal + shipping)}</span>
            </div>
            <Link to="/checkout" onClick={onClose}>
              <button className="btn btn-accent" style={{ width: '100%', fontSize: 15, padding: '13px' }}>
                Place Order →
              </button>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
