/**
 * components/layout/Footer.jsx
 */

import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ background: '#172337', color: 'rgba(255,255,255,0.75)', marginTop: 48 }}>
      {/* Top strip */}
      <div style={{ background: '#232f3e', padding: '16px 0' }}>
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: 32, justifyContent: 'space-between' }}>
          {FOOTER_LINKS.map((col) => (
            <div key={col.title}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 12, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
                {col.title}
              </div>
              {col.links.map((l) => (
                <Link
                  key={l.label}
                  to={l.to}
                  style={{ display: 'block', fontSize: 13, color: 'rgba(255,255,255,0.75)', marginBottom: 8, fontWeight: 500 }}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '16px 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 18, color: 'white' }}>vaizai</span>
          <span style={{ fontSize: 12 }}>© 2024 Vaizai Solution. All rights reserved.</span>
          <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
            <Link to="/privacy" style={{ color: 'inherit' }}>Privacy Policy</Link>
            <Link to="/terms"   style={{ color: 'inherit' }}>Terms of Use</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

const FOOTER_LINKS = [
  {
    title: 'About',
    links: [
      { label: 'About Us',    to: '/about' },
      { label: 'Careers',     to: '/careers' },
      { label: 'Press',       to: '/press' },
      { label: 'Contact Us',  to: '/contact' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Payments',       to: '/help/payments' },
      { label: 'Shipping',       to: '/help/shipping' },
      { label: 'Returns',        to: '/help/returns' },
      { label: 'FAQ',            to: '/help/faq' },
    ],
  },
  {
    title: 'Sell',
    links: [
      { label: 'Sell on Vaizai', to: '/vendor/register' },
      { label: 'Seller Hub',     to: '/vendor/dashboard' },
      { label: 'Seller Policy',  to: '/seller-policy' },
    ],
  },
  {
    title: 'Policy',
    links: [
      { label: 'Return Policy',  to: '/return-policy' },
      { label: 'Terms of Use',   to: '/terms' },
      { label: 'Privacy Policy', to: '/privacy' },
    ],
  },
];
