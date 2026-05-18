/**
 * pages/CheckoutPage.jsx
 * Multi-step checkout: address → payment (Stripe) → confirmation.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore, useAuthStore } from '../context/store';
import api, { formatPrice } from '../utils/api';
import { CheckCircle, Loader } from 'lucide-react';

const STEPS = ['Cart Review', 'Delivery Address', 'Payment', 'Confirmation'];

export default function CheckoutPage() {
  const { items, clearCart } = useCartStore();
  const { user }             = useAuthStore();
  const navigate             = useNavigate();

  const [step, setStep]       = useState(0);
  const [address, setAddress] = useState({ name: user?.name || '', phone: '', street: '', city: '', state: '', pincode: '', country: 'India' });
  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [orderNum, setOrderNum] = useState('');
  const [error, setError]     = useState('');

  const subtotal     = items.reduce((s, i) => s + (i.product.salePrice || i.product.basePrice) * i.quantity, 0);
  const shippingFee  = subtotal >= 499 ? 0 : 49;
  const total        = subtotal + shippingFee;

  if (items.length === 0 && step !== 3) {
    navigate('/cart');
    return null;
  }

  const handlePlaceOrder = async () => {
    setPlacing(true);
    setError('');
    try {
      // 1. Create order in DB
      const orderItems = items.map((i) => ({
        product  : i.product._id,
        quantity : i.quantity,
        variant  : i.variant,
      }));

      const { data } = await api.post('/orders', {
        items          : orderItems,
        shippingAddress: address,
        paymentMethod  : 'stripe',
      });

      const createdOrderId = data.order._id;
      setOrderId(createdOrderId);
      setOrderNum(data.order.orderNumber);

      // 2. For this demo, we show success directly (Stripe requires hosted page integration)
      //    In production: call /api/payments/create-checkout and use Stripe.js to confirm
      clearCart();
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 24, paddingBottom: 40, maxWidth: 900 }}>
        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 28 }}>
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14,
                  background: i <= step ? 'var(--primary)' : 'var(--border)',
                  color: i <= step ? 'white' : 'var(--text-muted)',
                  transition: 'all 0.3s',
                }}>
                  {i < step ? '✓' : i + 1}
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: i === step ? 'var(--primary)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>{s}</div>
              </div>
              {i < STEPS.length - 1 && (
                <div style={{ flex: 1, height: 2, background: i < step ? 'var(--primary)' : 'var(--border)', margin: '0 8px', marginBottom: 20, transition: 'background 0.3s' }} />
              )}
            </React.Fragment>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'start' }}>
          <div>
            {/* Step 0: Cart Review */}
            {step === 0 && (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px 24px', boxShadow: 'var(--shadow-sm)' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, marginBottom: 16 }}>Review Cart</h2>
                {items.map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--border-light)' }}>
                    <img src={item.product.images?.[0]?.url || 'https://via.placeholder.com/60'} alt={item.product.name} style={{ width: 60, height: 60, objectFit: 'contain', background: 'var(--bg-page)', borderRadius: 'var(--radius-sm)', padding: 4 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{item.product.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Qty: {item.quantity}</div>
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15 }}>
                      {formatPrice((item.product.salePrice || item.product.basePrice) * item.quantity)}
                    </div>
                  </div>
                ))}
                <button onClick={() => setStep(1)} className="btn btn-primary" style={{ width: '100%', marginTop: 16 }}>
                  Proceed to Delivery →
                </button>
              </div>
            )}

            {/* Step 1: Address */}
            {step === 1 && (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px 24px', boxShadow: 'var(--shadow-sm)' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, marginBottom: 16 }}>Delivery Address</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input className="form-input" value={address.name} onChange={(e) => setAddress((a) => ({ ...a, name: e.target.value }))} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number *</label>
                      <input className="form-input" value={address.phone} onChange={(e) => setAddress((a) => ({ ...a, phone: e.target.value }))} placeholder="10-digit mobile" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Street Address *</label>
                    <input className="form-input" value={address.street} onChange={(e) => setAddress((a) => ({ ...a, street: e.target.value }))} placeholder="House no., building, street, area" />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label">City *</label>
                      <input className="form-input" value={address.city} onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">State *</label>
                      <input className="form-input" value={address.state} onChange={(e) => setAddress((a) => ({ ...a, state: e.target.value }))} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Pincode *</label>
                      <input className="form-input" value={address.pincode} onChange={(e) => setAddress((a) => ({ ...a, pincode: e.target.value }))} placeholder="400001" />
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                  <button onClick={() => setStep(0)} className="btn btn-ghost" style={{ flex: 1 }}>← Back</button>
                  <button
                    onClick={() => {
                      if (!address.name || !address.street || !address.city || !address.pincode) {
                        setError('Please fill all required address fields.'); return;
                      }
                      setError(''); setStep(2);
                    }}
                    className="btn btn-primary"
                    style={{ flex: 2 }}
                  >
                    Continue to Payment →
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px 24px', boxShadow: 'var(--shadow-sm)' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, marginBottom: 16 }}>Payment</h2>

                <div style={{ background: 'var(--primary-light)', border: '1px solid rgba(40,116,240,0.2)', borderRadius: 'var(--radius-sm)', padding: '14px 18px', marginBottom: 20, fontSize: 13, color: 'var(--primary)' }}>
                  🔒 Payments are processed securely via Stripe. Your card details are never stored on our servers.
                </div>

                {/* Stripe Element placeholder — in production, replace with actual @stripe/react-stripe-js */}
                <div style={{ border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '14px 16px', marginBottom: 16, background: 'var(--bg-page)' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>Card Information</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--text-muted)' }}>
                    [Stripe Card Element renders here]<br />
                    <span style={{ fontSize: 11 }}>Use test card: 4242 4242 4242 4242 / Any future date / Any CVC</span>
                  </div>
                </div>

                {error && (
                  <div style={{ background: '#ffebee', color: 'var(--error)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontSize: 13, marginBottom: 14 }}>
                    {error}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={() => setStep(1)} className="btn btn-ghost" style={{ flex: 1 }}>← Back</button>
                  <button onClick={handlePlaceOrder} disabled={placing} className="btn btn-accent" style={{ flex: 2, fontSize: 16 }}>
                    {placing ? <><Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Processing…</> : `Pay ${formatPrice(total)} →`}
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '40px 32px', boxShadow: 'var(--shadow-sm)', textAlign: 'center' }}>
                <CheckCircle size={64} style={{ color: 'var(--success)', margin: '0 auto 20px' }} />
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 24, marginBottom: 8 }}>Order Placed!</h2>
                <div style={{ color: 'var(--text-muted)', marginBottom: 6 }}>Thank you for shopping with Vaizai</div>
                {orderNum && <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, color: 'var(--primary)', marginBottom: 20 }}>Order #{orderNum}</div>}
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 28 }}>
                  You'll receive a confirmation email shortly. Your order will be delivered within 2–5 business days.
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                  <button onClick={() => navigate('/account/orders')} className="btn btn-primary">Track Orders</button>
                  <button onClick={() => navigate('/')} className="btn btn-outline">Continue Shopping</button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          {step < 3 && (
            <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px', boxShadow: 'var(--shadow-sm)', position: 'sticky', top: 'calc(var(--nav-height) + 16px)' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid var(--border-light)' }}>
                Order Summary
              </div>
              {items.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
                  <span style={{ color: 'var(--text-secondary)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.product.name} × {item.quantity}
                  </span>
                  <span style={{ fontWeight: 600 }}>{formatPrice((item.product.salePrice || item.product.basePrice) * item.quantity)}</span>
                </div>
              ))}
              <div style={{ borderTop: '1px solid var(--border-light)', marginTop: 12, paddingTop: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                  <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 10 }}>
                  <span>Shipping</span>
                  <span style={{ color: shippingFee === 0 ? 'var(--success)' : 'inherit', fontWeight: 600 }}>
                    {shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 18 }}>
                  <span>Total</span><span>{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
