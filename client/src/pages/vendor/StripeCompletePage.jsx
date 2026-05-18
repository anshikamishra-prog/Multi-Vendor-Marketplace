/**
 * pages/vendor/StripeCompletePage.jsx
 * Landing page after Stripe Connect onboarding completes.
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, AlertCircle } from 'lucide-react';
import api from '../../utils/api';

export default function StripeCompletePage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('checking'); // checking | success | pending

  useEffect(() => {
    api.get('/payments/vendor/status')
      .then(({ data }) => setStatus(data.onboarded ? 'success' : 'pending'))
      .catch(() => setStatus('pending'));
  }, []);

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 80, paddingBottom: 80, textAlign: 'center', maxWidth: 480 }}>
        {status === 'checking' ? (
          <div>
            <div style={{ fontSize: 40, marginBottom: 16 }}>⏳</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 900 }}>Verifying your Stripe account…</h2>
          </div>
        ) : status === 'success' ? (
          <>
            <CheckCircle size={64} style={{ color: 'var(--success)', margin: '0 auto 20px' }} />
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 26, marginBottom: 10 }}>You're all set!</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 28, fontSize: 15 }}>
              Your Stripe account is connected. You'll automatically receive payouts after each sale.
            </p>
            <button onClick={() => navigate('/vendor/dashboard')} className="btn btn-primary" style={{ padding: '13px 32px', fontSize: 15 }}>
              Go to Dashboard →
            </button>
          </>
        ) : (
          <>
            <AlertCircle size={64} style={{ color: 'var(--warning)', margin: '0 auto 20px' }} />
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 24, marginBottom: 10 }}>Almost there!</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 28, fontSize: 15 }}>
              Your Stripe account is being reviewed. Complete any remaining steps in your Stripe dashboard.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button onClick={() => navigate('/vendor/settings')} className="btn btn-outline">Settings</button>
              <button onClick={() => navigate('/vendor/dashboard')} className="btn btn-primary">Dashboard</button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
