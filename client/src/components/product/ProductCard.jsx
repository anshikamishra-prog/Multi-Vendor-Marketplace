/**
 * components/product/ProductCard.jsx
 * Luxury, editorial product card: minimalist, high-contrast, refined typography.
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, ArrowUpRight } from 'lucide-react';
import { useCartStore } from '../../context/store';
import { formatPrice, calcDiscount } from '../../utils/api';

export default function ProductCard({ product }) {
  const addItem = useCartStore((s) => s.addItem);
  const [wishlisted, setWishlisted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const price    = product.salePrice || product.basePrice;
  const discount = calcDiscount(product.basePrice, product.salePrice);
  const image    = product.images?.[0]?.url || 'https://via.placeholder.com/600x600?text=No+Image';

  const handleAddToCart = (e) => {
    e.preventDefault();
    addItem(product, 1);
  };

  return (
    <Link
      to={`/product/${product.slug || product._id}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ textDecoration: 'none', color: 'inherit' }}
    >
      <div className="reveal" style={{ position: 'relative', overflow: 'hidden' }}>
        
        {/* Image Container */}
        <div style={{ 
          position: 'relative', 
          aspectRatio: '3/4', 
          background: 'var(--gray-50)', 
          overflow: 'hidden',
          borderRadius: 'var(--radius-sm)'
        }}>
          <img
            src={image}
            alt={product.name}
            style={{ 
              width: '100%', 
              height: '100%', 
              objectFit: 'cover', 
              transition: 'transform 1.2s var(--ease-out)',
              transform: isHovered ? 'scale(1.08)' : 'scale(1)'
            }}
          />
          
          {/* Overlay Actions */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.03)',
            opacity: isHovered ? 1 : 0,
            transition: 'var(--transition)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '20px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={(e) => { e.preventDefault(); setWishlisted((v) => !v); }}
                style={{
                  background: 'white', width: 44, height: 44, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: 'var(--shadow-md)', cursor: 'pointer'
                }}
              >
                <Heart size={18} fill={wishlisted ? 'var(--primary)' : 'none'} color={wishlisted ? 'var(--primary)' : 'black'} strokeWidth={1.5} />
              </button>
            </div>
            
            <button
              onClick={handleAddToCart}
              style={{
                background: 'var(--primary)', color: 'white', width: '100%', 
                padding: '16px', borderRadius: 'var(--radius-full)',
                fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.85rem',
                transform: isHovered ? 'translateY(0)' : 'translateY(20px)',
                opacity: isHovered ? 1 : 0,
                transition: 'all 0.4s var(--ease-out)',
                letterSpacing: '0.1em'
              }}
            >
              ADD TO COLLECTION
            </button>
          </div>
          
          {/* Discount Badge */}
          {discount > 0 && (
            <div style={{
              position: 'absolute', top: 20, left: 20,
              background: 'var(--white)', color: 'var(--primary)',
              padding: '6px 12px', borderRadius: 'var(--radius-full)',
              fontSize: '0.75rem', fontWeight: 700, fontFamily: 'var(--font-display)',
              boxShadow: 'var(--shadow-sm)'
            }}>
              -{discount}%
            </div>
          )}
        </div>

        {/* Info */}
        <div style={{ padding: '24px 0 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
            <h4 style={{ 
              fontSize: '1.1rem', fontWeight: 600, 
              fontFamily: 'var(--font-display)',
              textTransform: 'uppercase',
              letterSpacing: '0.02em',
              flex: 1,
              paddingRight: '20px'
            }}>
              {product.name}
            </h4>
            <span style={{ 
              fontFamily: 'var(--font-display)', 
              fontWeight: 700, 
              fontSize: '1.1rem',
              color: 'var(--accent)'
            }}>
              {formatPrice(price)}
            </span>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ 
              fontSize: '0.85rem', color: 'var(--gray-500)', 
              textTransform: 'uppercase', letterSpacing: '0.05em' 
            }}>
              {product.category?.replace(/_/g, ' ')}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Star size={12} fill="currentColor" />
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{product.averageRating || 'NEW'}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

function Star({ size, fill }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>;
}

