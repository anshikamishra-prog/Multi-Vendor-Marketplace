/**
 * pages/HomePage.jsx
 * Luxury Editorial Landing Page: high-contrast imagery, asymmetrical layouts, bold typography.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Shield, RotateCcw, Truck, Star } from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import api from '../utils/api';

const HERO_SLIDES = [
  { title: 'The Future\nof Tech', sub: 'Experience the A17 Pro Titanium evolution.', cta: 'Discover iPhone', link: '/products?category=electronics&q=Mobiles', img: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=1200' },
  { title: 'Luxury\nCollections', sub: 'Redefining elegance through handcrafted textures.', cta: 'Shop Fashion', link: '/products?category=fashion', img: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&q=80&w=1200' },
];

const CATEGORIES = [
  { label: 'Electronics',  slug: 'electronics',  img: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&q=80&w=800' },
  { label: 'Fashion',      slug: 'fashion',      img: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&q=80&w=800' },
  { label: 'Home & Kitchen', slug: 'home_kitchen', img: 'https://images.unsplash.com/photo-1556911220-e150213ff7ad?auto=format&fit=crop&q=80&w=800' },
  { label: 'Sports',       slug: 'sports',       img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&q=80&w=800' },
];

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals]           = useState([]);
  const [slide, setSlide]                       = useState(0);
  const [loading, setLoading]                   = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const [featRes, newRes] = await Promise.all([
          api.get('/products?featured=true&limit=8'),
          api.get('/products?sort=-createdAt&limit=8'),
        ]);
        setFeaturedProducts(featRes.data.products || []);
        setNewArrivals(newRes.data.products || []);
      } catch (e) { /* non-fatal */ } finally { setLoading(false); }
    };
    loadProducts();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 8000);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_SLIDES[slide];

  return (
    <main className="page-content" style={{ paddingTop: 0 }}>
      {/* ── Hero Editorial ───────────────────────────────────────────────────── */}
      <section style={{ height: '100vh', position: 'relative', overflow: 'hidden', background: '#000' }}>
        <img 
          key={slide}
          src={current.img} 
          alt={current.title}
          style={{ 
            position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', 
            opacity: 0.7, transition: 'opacity 1s ease-in-out', animation: 'fadeIn 2s' 
          }} 
        />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%', background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }}></div>
        
        <div className="container" style={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'flex-end', paddingBottom: '100px' }}>
          <div className="reveal" key={slide} style={{ maxWidth: 800 }}>
            <span style={{ 
              display: 'block', color: 'var(--accent)', fontFamily: 'var(--font-display)', 
              fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.4em', marginBottom: '24px' 
            }}>
              Curated Excellence
            </span>
            <h1 style={{ color: 'white', whiteSpace: 'pre-line', marginBottom: '32px' }}>
              {current.title}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.25rem', maxWidth: '500px', marginBottom: '48px', fontFamily: 'var(--font-body)' }}>
              {current.sub}
            </p>
            <div style={{ display: 'flex', gap: '20px' }}>
              <Link to={current.link}>
                <button className="btn btn-primary" style={{ padding: '20px 48px', fontSize: '1.1rem' }}>
                  {current.cta}
                </button>
              </Link>
            </div>
          </div>
        </div>
        
        {/* Slide Indicators */}
        <div style={{ position: 'absolute', right: '40px', top: '50%', transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {HERO_SLIDES.map((_, i) => (
            <div 
              key={i} 
              onClick={() => setSlide(i)}
              style={{ 
                width: 2, height: i === slide ? 40 : 20, background: i === slide ? 'var(--accent)' : 'rgba(255,255,255,0.3)', 
                transition: 'var(--transition)', cursor: 'pointer' 
              }} 
            />
          ))}
        </div>
      </section>

      {/* ── Category Editorial Grid ────────────────────────────────────────── */}
      <section style={{ padding: '120px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '64px' }}>
            <div className="reveal">
              <h2 style={{ fontSize: '3rem', marginBottom: '16px' }}>The Collections</h2>
              <p style={{ color: 'var(--gray-500)', fontSize: '1.1rem' }}>Sourced globally, delivered locally.</p>
            </div>
            <Link to="/products" className="reveal" style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 700, fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              All Products <ArrowRight size={20} />
            </Link>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '40px' }}>
            {CATEGORIES.map((cat, i) => (
              <Link key={cat.slug} to={`/products?category=${cat.slug}`} className="reveal" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="card" style={{ height: '400px', position: 'relative', overflow: 'hidden' }}>
                  <img src={cat.img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt={cat.label} />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)', display: 'flex', alignItems: 'flex-end', padding: '32px' }}>
                    <h3 style={{ color: 'white' }}>{cat.label}</h3>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Showcase ────────────────────────────────────────────── */}
      <section style={{ padding: '120px 0', background: 'var(--white)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '80px' }} className="reveal">
            <span style={{ color: 'var(--accent)', fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '0.2em' }}>EDITORIAL PICK</span>
            <h2 style={{ fontSize: '3.5rem', marginTop: '16px' }}>Featured Designs</h2>
          </div>
          
          {loading ? (
            <SkeletonGrid />
          ) : (
            <div className="grid product-grid reveal">
              {featuredProducts.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── Brand Promise ─────────────────────────────────────────────────── */}
      <section style={{ padding: '120px 0', borderTop: '1px solid var(--gray-100)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '80px' }}>
            <div className="reveal">
              <Truck size={32} strokeWidth={1.5} style={{ marginBottom: '24px', color: 'var(--accent)' }} />
              <h4 style={{ marginBottom: '16px' }}>Express Logistics</h4>
              <p style={{ color: 'var(--gray-500)' }}>Priority delivery network ensuring your acquisitions arrive with clinical precision.</p>
            </div>
            <div className="reveal" style={{ animationDelay: '0.2s' }}>
              <Shield size={32} strokeWidth={1.5} style={{ marginBottom: '24px', color: 'var(--accent)' }} />
              <h4 style={{ marginBottom: '16px' }}>Encrypted Checkout</h4>
              <p style={{ color: 'var(--gray-500)' }}>Military-grade encryption for every transaction through our integrated Stripe gateway.</p>
            </div>
            <div className="reveal" style={{ animationDelay: '0.4s' }}>
              <Star size={32} strokeWidth={1.5} style={{ marginBottom: '24px', color: 'var(--accent)' }} />
              <h4 style={{ marginBottom: '16px' }}>AI-Optimized Value</h4>
              <p style={{ color: 'var(--gray-500)' }}>Our proprietary engine ensures you receive the most competitive market valuations.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ──────────────────────────────────────────────────── */}
      <section style={{ padding: '120px 0' }}>
        <div className="container">
          <div style={{ 
            background: 'var(--primary)', padding: '100px 80px', borderRadius: 'var(--radius-lg)', 
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', overflow: 'hidden'
          }}>
            <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '400px', height: '400px', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '50%' }}></div>
            <div className="reveal" style={{ position: 'relative', zIndex: 1 }}>
              <h2 style={{ color: 'white', fontSize: '3rem', marginBottom: '16px' }}>Scale with Vaizai</h2>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.25rem' }}>Join the network of premium global vendors.</p>
            </div>
            <Link to="/vendor/register" className="reveal">
              <button className="btn btn-primary" style={{ background: 'white', color: 'black', padding: '24px 60px' }}>
                START SELLING
              </button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid product-grid">
      {Array(4).fill(0).map((_, i) => (
        <div key={i} className="card" style={{ height: '450px' }}>
          <div className="skeleton" style={{ height: '300px' }} />
          <div style={{ padding: '24px' }}>
            <div className="skeleton" style={{ height: '24px', width: '80%', marginBottom: '12px' }} />
            <div className="skeleton" style={{ height: '20px', width: '40%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

