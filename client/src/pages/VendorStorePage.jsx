/**
 * pages/VendorStorePage.jsx
 * Public-facing vendor store: banner, info, product grid.
 */

import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Package } from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import api from '../utils/api';

export default function VendorStorePage() {
  const { slug }  = useParams();
  const [data, setData]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/vendors/${slug}`)
      .then(({ data }) => setData(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return (
    <main className="page-content">
      <div className="skeleton" style={{ height: 200 }} />
      <div className="container" style={{ paddingTop: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: 12 }}>
          {Array(8).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 260, borderRadius: 'var(--radius-md)' }} />)}
        </div>
      </div>
    </main>
  );

  if (!data?.vendor) return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 60, textAlign: 'center' }}>
        <h2>Store not found.</h2>
        <Link to="/products" className="btn btn-primary" style={{ marginTop: 20, display: 'inline-flex' }}>Browse Products</Link>
      </div>
    </main>
  );

  const { vendor, products } = data;

  return (
    <main className="page-content">
      {/* Store banner */}
      <div style={{
        background: vendor.banner ? `url(${vendor.banner}) center/cover no-repeat` : 'linear-gradient(135deg, var(--primary) 0%, #1a5dc8 100%)',
        minHeight: 180, position: 'relative', display: 'flex', alignItems: 'flex-end',
      }}>
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)' }} />
        <div className="container" style={{ position: 'relative', zIndex: 1, paddingBottom: 20, paddingTop: 60, display: 'flex', alignItems: 'flex-end', gap: 20 }}>
          <div style={{ width: 80, height: 80, borderRadius: 'var(--radius-md)', background: 'white', flexShrink: 0, overflow: 'hidden', boxShadow: 'var(--shadow-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {vendor.logo ? <img src={vendor.logo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Package size={36} style={{ color: 'var(--primary)' }} />}
          </div>
          <div style={{ color: 'white' }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 26, marginBottom: 4, color: 'white' }}>{vendor.storeName}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', opacity: 0.9, fontSize: 13 }}>
              {vendor.averageRating > 0 && (
                <span className="rating" style={{ fontSize: 12 }}>{vendor.averageRating} <span className="rating-star" /></span>
              )}
              <span>{vendor.totalProducts || 0} Products</span>
              <span>{vendor.totalOrders || 0} Orders</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 24, paddingBottom: 40 }}>
        {vendor.description && (
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '16px 20px', marginBottom: 20, boxShadow: 'var(--shadow-sm)', fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            {vendor.description}
          </div>
        )}

        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 18, marginBottom: 16 }}>
          All Products ({products?.length || 0})
        </h2>

        {products?.length > 0 ? (
          <div className="product-grid">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        ) : (
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Package size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>No products listed yet</div>
          </div>
        )}
      </div>
    </main>
  );
}
