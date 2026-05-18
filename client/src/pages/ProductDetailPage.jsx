/**
 * pages/ProductDetailPage.jsx
 * Full product page: image gallery, variant selector, add to cart, reviews.
 */

import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Zap, Heart, Star, Truck, Shield, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCartStore } from '../context/store';
import api, { formatPrice, calcDiscount } from '../utils/api';

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const [product, setProduct]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty]           = useState(1);
  const [addedFlash, setAddedFlash] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${idOrSlug}`);
        setProduct(data.product);
      } catch { /* 404 */ } finally { setLoading(false); }
    };
    load();
    window.scrollTo(0, 0);
  }, [idOrSlug]);

  if (loading) return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div className="skeleton" style={{ aspectRatio: '1/1', borderRadius: 'var(--radius-md)' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[300, 180, 80, 120, 60].map((w, i) => <div key={i} className="skeleton" style={{ height: 18, width: w }} />)}
          </div>
        </div>
      </div>
    </main>
  );

  if (!product) return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 60, textAlign: 'center' }}>
        <div style={{ fontSize: 64 }}>😕</div>
        <h2>Product not found</h2>
        <Link to="/products" className="btn btn-primary" style={{ marginTop: 20, display: 'inline-flex' }}>Browse Products</Link>
      </div>
    </main>
  );

  const price    = product.salePrice || product.basePrice;
  const discount = calcDiscount(product.basePrice, product.salePrice);
  const images   = product.images?.length ? product.images : [{ url: 'https://via.placeholder.com/500', alt: product.name }];

  const handleAddToCart = () => {
    addItem(product, qty);
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1500);
  };

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 16, paddingBottom: 40 }}>
        {/* Breadcrumb */}
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14, display: 'flex', gap: 6, alignItems: 'center' }}>
          <Link to="/" style={{ color: 'var(--primary)' }}>Home</Link> /
          <Link to="/products" style={{ color: 'var(--primary)' }}>Products</Link> /
          {product.category && <Link to={`/products?category=${product.category}`} style={{ color: 'var(--primary)' }}>{product.category.replace(/_/g, ' ')}</Link>} /
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{product.name}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '420px 1fr', gap: 24, alignItems: 'start' }}>
          {/* ── Image Gallery ─────────────────────────────────────────────── */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden', position: 'sticky', top: 'calc(var(--nav-height) + 16px)' }}>
            <div style={{ position: 'relative', background: 'var(--bg-page)', aspectRatio: '1/1', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
              {discount > 0 && (
                <div style={{ position: 'absolute', top: 12, left: 12, background: 'var(--success)', color: 'white', padding: '3px 10px', borderRadius: 4, fontSize: 12, fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                  {discount}% OFF
                </div>
              )}
              <img src={images[activeImg]?.url} alt={images[activeImg]?.alt || product.name} style={{ maxHeight: 340, objectFit: 'contain' }} />
              {images.length > 1 && (
                <>
                  <button onClick={() => setActiveImg((v) => (v - 1 + images.length) % images.length)} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', background: 'white', border: '1px solid var(--border)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}>
                    <ChevronLeft size={16} />
                  </button>
                  <button onClick={() => setActiveImg((v) => (v + 1) % images.length)} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'white', border: '1px solid var(--border)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}>
                    <ChevronRight size={16} />
                  </button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: 8, padding: '12px 16px', overflowX: 'auto', borderTop: '1px solid var(--border-light)' }}>
                {images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)} style={{ width: 56, height: 56, borderRadius: 'var(--radius-sm)', border: `2px solid ${i === activeImg ? 'var(--primary)' : 'var(--border)'}`, overflow: 'hidden', cursor: 'pointer', background: 'var(--bg-page)', flexShrink: 0, padding: 2 }}>
                    <img src={img.url} alt={img.alt} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Product Info ──────────────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px 24px', boxShadow: 'var(--shadow-sm)' }}>
              <h1 style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.35, marginBottom: 10 }}>{product.name}</h1>

              {/* Rating */}
              {product.averageRating > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <span className="rating">{product.averageRating} <span className="rating-star" /></span>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{product.totalReviews} reviews</span>
                  {product.totalSold > 0 && <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>• {product.totalSold.toLocaleString()} sold</span>}
                </div>
              )}

              <hr style={{ border: 'none', borderTop: '1px solid var(--border-light)', margin: '14px 0' }} />

              {/* Price block */}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 30, color: 'var(--text-primary)' }}>{formatPrice(price)}</span>
                {discount > 0 && (
                  <>
                    <span style={{ fontSize: 18, color: 'var(--text-muted)', textDecoration: 'line-through' }}>{formatPrice(product.basePrice)}</span>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, color: 'var(--success)' }}>{discount}% off</span>
                  </>
                )}
              </div>
              <div style={{ fontSize: 13, color: 'var(--success)', fontWeight: 700 }}>Inclusive of all taxes</div>

              <hr style={{ border: 'none', borderTop: '1px solid var(--border-light)', margin: '14px 0' }} />

              {/* Quantity */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>Quantity:</span>
                <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                  <button onClick={() => setQty((v) => Math.max(1, v - 1))} style={{ width: 36, height: 36, border: 'none', background: 'var(--bg-page)', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                  <span style={{ width: 44, textAlign: 'center', fontWeight: 700, fontSize: 16 }}>{qty}</span>
                  <button onClick={() => setQty((v) => Math.min(product.stock, v + 1))} style={{ width: 36, height: 36, border: 'none', background: 'var(--bg-page)', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                </div>
                <span style={{ fontSize: 13, color: product.stock < 10 ? 'var(--warning)' : 'var(--text-muted)' }}>
                  {product.stock < 10 ? `Only ${product.stock} left!` : `In Stock (${product.stock})`}
                </span>
              </div>

              {/* CTAs */}
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className="btn btn-primary"
                  style={{ flex: 1, padding: '13px', fontSize: 15, background: addedFlash ? 'var(--success)' : 'var(--primary)', transition: 'background 0.3s' }}
                >
                  <ShoppingCart size={18} />
                  {addedFlash ? '✓ Added to Cart' : 'Add to Cart'}
                </button>
                <button className="btn btn-accent" style={{ flex: 1, padding: '13px', fontSize: 15 }}>
                  <Zap size={18} /> Buy Now
                </button>
              </div>
            </div>

            {/* Delivery info */}
            <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '16px 24px', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, marginBottom: 14 }}>Delivery & Returns</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { icon: <Truck size={16} />, text: 'Free delivery on orders above ₹499', sub: 'Estimated 2–5 business days' },
                  { icon: <Shield size={16} />, text: '1-Year Manufacturer Warranty', sub: 'For eligible products' },
                ].map((r, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <div style={{ color: 'var(--primary)', marginTop: 2 }}>{r.icon}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{r.text}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Vendor */}
            {product.vendor && (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '16px 24px', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Sold by</div>
                <Link to={`/vendor/${product.vendor.storeSlug}`} style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--primary)' }}>
                  {product.vendor.storeName}
                </Link>
                {product.vendor.averageRating > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <span className="rating" style={{ fontSize: 11 }}>{product.vendor.averageRating} <span className="rating-star" /></span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Seller rating</span>
                  </div>
                )}
              </div>
            )}

            {/* Description */}
            <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px 24px', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, marginBottom: 12 }}>Product Description</div>
              <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-line' }}>{product.description}</div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        {product.reviews?.length > 0 && (
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '24px', marginTop: 20, boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, marginBottom: 16 }}>
              Ratings & Reviews ({product.totalReviews})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {product.reviews.slice(0, 8).map((r) => (
                <div key={r._id} style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <span className="rating" style={{ fontSize: 12 }}>{r.rating} <span className="rating-star" /></span>
                    {r.title && <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>{r.title}</span>}
                  </div>
                  {r.comment && <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{r.comment}</p>}
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                    {r.user?.name} • {new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric', day: 'numeric' })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
