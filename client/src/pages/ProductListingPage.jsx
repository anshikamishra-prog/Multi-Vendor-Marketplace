/**
 * pages/ProductListingPage.jsx
 * Search results with sidebar faceted filters (category, price range, rating, brand).
 */

import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, ChevronDown, ChevronUp, X, Star } from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import api from '../utils/api';

const SORT_OPTIONS = [
  { label: 'Relevance',       value: 'relevance' },
  { label: 'Price: Low → High', value: 'basePrice' },
  { label: 'Price: High → Low', value: '-basePrice' },
  { label: 'Newest First',    value: '-createdAt' },
  { label: 'Best Rating',     value: '-averageRating' },
  { label: 'Most Sold',       value: '-totalSold' },
];

const PRICE_RANGES = [
  { label: 'Under ₹500',         min: 0,     max: 499 },
  { label: '₹500 – ₹1,000',     min: 500,   max: 999 },
  { label: '₹1,000 – ₹5,000',   min: 1000,  max: 4999 },
  { label: '₹5,000 – ₹20,000',  min: 5000,  max: 19999 },
  { label: 'Above ₹20,000',      min: 20000, max: undefined },
];

const CATEGORY_OPTIONS = [
  { label: 'Electronics', value: 'electronics' },
  { label: 'Fashion', value: 'fashion' },
  { label: 'Home & Kitchen', value: 'home_kitchen' },
  { label: 'Beauty', value: 'beauty' },
  { label: 'Sports', value: 'sports' },
];

export default function ProductListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts]   = useState([]);
  const [total, setTotal]         = useState(0);
  const [pages, setPages]         = useState(1);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [showFilters, setShowFilters] = useState(true);

  const q          = searchParams.get('q')        || '';
  const category   = searchParams.get('category') || '';
  const sort       = searchParams.get('sort')     || '-createdAt';
  const page       = parseInt(searchParams.get('page') || '1');
  const minPrice   = searchParams.get('minPrice') || '';
  const maxPrice   = searchParams.get('maxPrice') || '';
  const minRating  = searchParams.get('minRating') || '';
  const featured   = searchParams.get('featured') || '';

  const updateParam = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    p.set('page', '1');
    setSearchParams(p);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ page, limit: 24 });
        if (q)        params.set('q',        q);
        if (category) params.set('category', category);
        if (sort && sort !== 'relevance') params.set('sort', sort);
        if (minPrice) params.set('minPrice', minPrice);
        if (maxPrice) params.set('maxPrice', maxPrice);
        if (minRating) params.set('minRating', minRating);
        if (featured)  params.set('featured',  featured);

        const { data } = await api.get(`/products?${params}`);
        setProducts(data.products || []);
        setTotal(data.total || 0);
        setPages(data.pages || 1);
      } catch (e) {
        console.error('Fetch error:', e);
        setError('Failed to connect to the server. Please ensure the backend is running.');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [searchParams]);

  const clearAllFilters = () => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    setSearchParams(p);
  };

  const hasFilters = category || minPrice || maxPrice || minRating || featured;

  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 16, paddingBottom: 40 }}>

        {/* ── Results header ─────────────────────────────────────────────── */}
        <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '14px 20px', marginBottom: 12, boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16 }}>
              {q ? `Results for "${q}"` : category ? category.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'All Products'}
            </span>
            {!loading && !error && <span style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 10 }}>{total.toLocaleString()} products found</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={() => setShowFilters((v) => !v)}
              className="btn btn-outline btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px' }}
            >
              <SlidersHorizontal size={14} />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              style={{ border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 10px', fontSize: 13, fontFamily: 'var(--font-display)', fontWeight: 600, cursor: 'pointer' }}
            >
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          {/* ── Sidebar Filters ─────────────────────────────────────────── */}
          {showFilters && (
            <aside style={{ width: 230, flexShrink: 0, background: 'white', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden', position: 'sticky', top: 'calc(var(--nav-height) + 16px)' }}>
              <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14 }}>Filters</span>
                {hasFilters && (
                  <button onClick={clearAllFilters} style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer' }}>
                    Clear All
                  </button>
                )}
              </div>

              {/* Category */}
              <FilterSection title="Categories">
                {CATEGORY_OPTIONS.map((cat) => (
                  <label key={cat.value} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="category"
                      checked={category === cat.value}
                      onChange={() => updateParam('category', cat.value)}
                      style={{ accentColor: 'var(--accent)' }}
                    />
                    <span style={{ fontSize: 13, fontWeight: category === cat.value ? 700 : 400 }}>{cat.label}</span>
                  </label>
                ))}
              </FilterSection>

              {/* Collections */}
              <FilterSection title="Collections">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={featured === 'true'}
                    onChange={(e) => updateParam('featured', e.target.checked ? 'true' : '')}
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  <span style={{ fontSize: 13, fontWeight: featured === 'true' ? 700 : 400 }}>Featured Only</span>
                </label>
              </FilterSection>

              {/* Price Range */}
              <FilterSection title="Price Range">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="priceRange"
                    checked={!minPrice && !maxPrice}
                    onChange={() => {
                      const p = new URLSearchParams(searchParams);
                      p.delete('minPrice');
                      p.delete('maxPrice');
                      setSearchParams(p);
                    }}
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  <span style={{ fontSize: 13, fontWeight: !minPrice && !maxPrice ? 700 : 400 }}>All Prices</span>
                </label>
                {PRICE_RANGES.map((r) => {
                  const active = minPrice === String(r.min) && (r.max !== undefined ? maxPrice === String(r.max) : !maxPrice);
                  return (
                    <label key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="priceRange"
                        checked={active}
                        onChange={() => {
                          const p = new URLSearchParams(searchParams);
                          p.set('minPrice', r.min);
                          if (r.max !== undefined) p.set('maxPrice', r.max); else p.delete('maxPrice');
                          p.set('page', '1');
                          setSearchParams(p);
                        }}
                        style={{ accentColor: 'var(--accent)' }}
                      />
                      <span style={{ fontSize: 13, fontWeight: active ? 700 : 400 }}>{r.label}</span>
                    </label>
                  );
                })}
              </FilterSection>

              {/* Rating */}
              <FilterSection title="Customer Ratings">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="rating"
                    checked={!minRating}
                    onChange={() => updateParam('minRating', '')}
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  <span style={{ fontSize: 13, fontWeight: !minRating ? 700 : 400 }}>All Ratings</span>
                </label>
                {[4, 3, 2].map((r) => (
                  <label key={r} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="rating"
                      checked={minRating === String(r)}
                      onChange={() => updateParam('minRating', String(r))}
                      style={{ accentColor: 'var(--accent)' }}
                    />
                    <span style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 4, fontWeight: minRating === String(r) ? 700 : 400 }}>
                      {r} <Star size={12} fill="currentColor" /> & above
                    </span>
                  </label>
                ))}
              </FilterSection>
            </aside>
          )}

          {/* ── Product Grid ─────────────────────────────────────────────── */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Active filter tags */}
            {hasFilters && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                {category  && <FilterTag label={category.replace(/_/g,' ')} onRemove={() => updateParam('category', '')} />}
                {minPrice  && <FilterTag label={`₹${minPrice}+`}  onRemove={() => { updateParam('minPrice', ''); updateParam('maxPrice', ''); }} />}
                {minRating && <FilterTag label={`${minRating}★+`} onRemove={() => updateParam('minRating', '')} />}
                {featured  && <FilterTag label="Featured"         onRemove={() => updateParam('featured', '')} />}
              </div>
            )}

            {loading ? (
              <div className="grid product-grid">
                {Array(12).fill(0).map((_, i) => (
                  <div key={i} className="card">
                    <div className="skeleton" style={{ aspectRatio: '3/4' }} />
                    <div style={{ padding: 20 }}>
                      <div className="skeleton" style={{ height: 20, marginBottom: 12 }} />
                      <div className="skeleton" style={{ height: 20, width: '60%' }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '60px 20px', textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>⚠️</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, marginBottom: 8 }}>Connection Error</div>
                <div style={{ color: 'var(--text-muted)', marginBottom: 20 }}>{error}</div>
                <button onClick={() => window.location.reload()} className="btn btn-primary">Retry Connection</button>
              </div>
            ) : products.length === 0 ? (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '60px 20px', textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>🔍</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, marginBottom: 8 }}>No products found</div>
                <div style={{ color: 'var(--text-muted)', marginBottom: 20 }}>Try different keywords or remove some filters</div>
                <button onClick={clearAllFilters} className="btn btn-primary">Clear All Filters</button>
              </div>
            ) : (
              <>
                <div className="grid product-grid">
                  {products.map((p) => <ProductCard key={p._id} product={p} />)}
                </div>

                {/* Pagination */}
                {pages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 40 }}>
                    {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        onClick={() => updateParam('page', String(p))}
                        style={{
                          width: 44, height: 44, borderRadius: 'var(--radius-sm)',
                          border: '1.5px solid',
                          borderColor: p === page ? 'var(--accent)' : 'var(--gray-200)',
                          background: p === page ? 'var(--accent)' : 'white',
                          color: p === page ? 'white' : 'var(--primary)',
                          fontWeight: 700, cursor: 'pointer', fontSize: 14,
                          transition: 'var(--transition)'
                        }}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function FilterSection({ title, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ borderBottom: '1px solid var(--border-light)' }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13 }}
      >
        {title}
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {open && <div style={{ padding: '4px 16px 14px' }}>{children}</div>}
    </div>
  );
}

function FilterTag({ label, onRemove }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: 'var(--radius-full)', fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-display)', border: '1px solid rgba(40,116,240,0.25)' }}>
      {label}
      <button onClick={onRemove} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', display: 'flex', alignItems: 'center', padding: 0 }}>
        <X size={12} />
      </button>
    </div>
  );
}
