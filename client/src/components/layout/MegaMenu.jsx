/**
 * components/layout/MegaMenu.jsx
 * Full-width dropdown mega menu with category columns and featured banners.
 */

import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const MENU_DATA = [
  {
    label: 'Electronics',
    slug: 'electronics',
    sub: ['Mobiles', 'Laptops', 'Tablets', 'Cameras', 'Audio', 'TVs', 'Accessories'],
  },
  {
    label: 'Fashion',
    slug: 'fashion',
    sub: ["Men's Clothing", "Women's Clothing", 'Footwear', 'Watches', 'Jewellery', 'Bags'],
  },
  {
    label: 'Home & Kitchen',
    slug: 'home_kitchen',
    sub: ['Furniture', 'Bedding', 'Kitchen Appliances', 'Decor', 'Lighting', 'Storage'],
  },
  {
    label: 'Beauty',
    slug: 'beauty',
    sub: ['Skin Care', 'Hair Care', 'Makeup', 'Fragrances', 'Personal Care'],
  },
  {
    label: 'Sports',
    slug: 'sports',
    sub: ['Exercise', 'Outdoor', 'Team Sports', 'Water Sports', 'Cycling'],
  },
];

export default function MegaMenu({ onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      style={{
        position: 'fixed',
        top: 'var(--nav-height)',
        left: 0,
        right: 0,
        background: 'white',
        boxShadow: 'var(--shadow-lg)',
        zIndex: 999,
        animation: 'fadeInUp 0.15s ease',
        borderTop: '2px solid var(--primary)',
      }}
    >
      <div className="container" style={{ display: 'flex', gap: 0, padding: '24px 16px' }}>
        {MENU_DATA.map((cat) => (
          <div key={cat.slug} style={{ flex: 1, padding: '0 16px', borderRight: '1px solid var(--border-light)' }}>
            <Link
              to={`/products?category=${cat.slug}`}
              onClick={onClose}
              style={{
                display: 'block',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 13,
                color: 'var(--primary)',
                marginBottom: 12,
                textTransform: 'uppercase',
                letterSpacing: 0.5,
              }}
            >
              {cat.label}
            </Link>
            {cat.sub.map((sub) => (
              <Link
                key={sub}
                to={`/products?category=${cat.slug}&q=${encodeURIComponent(sub)}`}
                onClick={onClose}
                style={{
                  display: 'block',
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                  padding: '4px 0',
                  fontWeight: 500,
                  transition: 'color 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
              >
                {sub}
              </Link>
            ))}
          </div>
        ))}

        {/* Featured Banner */}
        <div
          style={{
            width: 200,
            background: 'linear-gradient(135deg, var(--primary) 0%, #1a5dc8 100%)',
            borderRadius: 'var(--radius-md)',
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            color: 'white',
            marginLeft: 16,
            flexShrink: 0,
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.8, marginBottom: 4, textTransform: 'uppercase' }}>
              Today's Deal
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 20, lineHeight: 1.2 }}>
              Up to 70% OFF
            </div>
            <div style={{ fontSize: 12, opacity: 0.8, marginTop: 6 }}>On top electronics & fashion</div>
          </div>
          <Link
            to="/products?featured=true"
            onClick={onClose}
            style={{
              background: 'var(--accent)',
              color: 'white',
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              fontWeight: 700,
              fontSize: 12,
              display: 'inline-block',
              textAlign: 'center',
            }}
          >
            Shop Now →
          </Link>
        </div>
      </div>
    </div>
  );
}
