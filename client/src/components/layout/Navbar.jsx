/**
 * components/layout/Navbar.jsx
 * Luxury, minimalist navbar: high-end typography, glassmorphism, refined search.
 * Fixed at top with backdrop-blur.
 */

import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Search, ChevronDown, Menu, X, Store, BarChart2, Package, LogOut } from 'lucide-react';
import { useAuthStore, useCartStore } from '../../context/store';

export default function Navbar() {
  const navigate  = useNavigate();
  const { user, logout } = useAuthStore();
  const cartItems = useCartStore((s) => s.items);
  const itemCount = cartItems.reduce((s, i) => s + i.quantity, 0);

  const [searchQuery, setSearchQuery]   = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/');
  };

  return (
    <nav style={{
      position  : 'fixed',
      top       : 0,
      left      : 0,
      right     : 0,
      zIndex    : 1000,
      background: isScrolled ? 'var(--glass-bg)' : 'transparent',
      backdropFilter: isScrolled ? 'var(--glass-blur)' : 'none',
      borderBottom: isScrolled ? '1px solid var(--gray-100)' : '1px solid transparent',
      transition: 'var(--transition)',
      height    : 'var(--nav-height)',
      display   : 'flex',
      alignItems: 'center',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>

        {/* ── Logo ────────────────────────────────────────────────────────── */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ 
            fontFamily: 'var(--font-display)', 
            fontWeight: 700, 
            fontSize: '1.75rem', 
            color: 'var(--primary)', 
            letterSpacing: '-0.04em',
            textTransform: 'uppercase'
          }}>
            Vaizai
          </span>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', marginTop: 8 }}></div>
        </Link>

        {/* ── Search Bar ──────────────────────────────────────────────────── */}
        <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: 460, margin: '0 40px', position: 'relative' }}>
          <input
            type        = "text"
            value       = {searchQuery}
            onChange    = {(e) => setSearchQuery(e.target.value)}
            placeholder = "Search collections..."
            className   = "form-input"
            style={{
              width        : '100%',
              padding      : '12px 20px 12px 48px',
              borderRadius : 'var(--radius-full)',
              background   : 'var(--gray-50)',
              border       : '1px solid var(--gray-100)',
              fontSize     : '0.9rem',
            }}
          />
          <Search size={18} style={{ position: 'absolute', left: 18, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
        </form>

        {/* ── Nav Actions ────────────────────────────────────────── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>

          {/* Categories Link */}
          <Link to="/products" style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Shop
          </Link>

          {/* User menu */}
          <div ref={userMenuRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setShowUserMenu((v) => !v)}
              style={{
                display       : 'flex',
                alignItems    : 'center',
                gap           : 8,
                color         : 'var(--primary)',
                fontFamily    : 'var(--font-display)',
                fontWeight    : 600,
                fontSize      : '0.9rem',
                textTransform : 'uppercase',
                letterSpacing : '0.05em'
              }}
            >
              <User size={20} strokeWidth={1.5} />
              <span className="desktop-only">{user ? user.name.split(' ')[0] : 'Account'}</span>
            </button>

            {showUserMenu && (
              <div style={{
                position    : 'absolute',
                top         : 'calc(100% + 20px)',
                right       : 0,
                background  : 'var(--white)',
                borderRadius: 'var(--radius-md)',
                boxShadow   : 'var(--shadow-lg)',
                border      : '1px solid var(--gray-100)',
                minWidth    : 240,
                overflow    : 'hidden',
                animation   : 'reveal 0.4s var(--ease-out)',
                zIndex      : 100,
              }}>
                {user ? (
                  <div style={{ padding: '8px' }}>
                    <div style={{ padding: '16px', borderBottom: '1px solid var(--gray-50)', marginBottom: '8px' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem' }}>{user.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>{user.role.toUpperCase()}</div>
                    </div>
                    <NavMenuItem to="/account/orders" icon={<Package size={16} strokeWidth={1.5}/>} label="Orders" />
                    {user.role === 'vendor' && (
                      <NavMenuItem to="/vendor/dashboard" icon={<BarChart2 size={16} strokeWidth={1.5}/>} label="Dashboard" />
                    )}
                    <NavMenuItem to="/account/profile" icon={<User size={16} strokeWidth={1.5}/>} label="Profile" />
                    <button
                      onClick={handleLogout}
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 12, 
                        padding: '12px 16px', 
                        width: '100%', 
                        color: '#FF4D4D', 
                        fontWeight: 600, 
                        fontSize: '0.9rem',
                        fontFamily: 'var(--font-display)',
                        marginTop: '8px',
                        borderTop: '1px solid var(--gray-50)'
                      }}
                    >
                      <LogOut size={16} strokeWidth={1.5} /> LOGOUT
                    </button>
                  </div>
                ) : (
                  <div style={{ padding: '24px' }}>
                    <h4 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Welcome to Vaizai</h4>
                    <Link to="/login" onClick={() => setShowUserMenu(false)}>
                      <button className="btn btn-primary" style={{ width: '100%', marginBottom: '12px' }}>SIGN IN</button>
                    </Link>
                    <Link to="/register" onClick={() => setShowUserMenu(false)}>
                      <button className="btn btn-outline" style={{ width: '100%' }}>CREATE ACCOUNT</button>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cart */}
          <Link to="/cart" style={{ position: 'relative', display: 'flex', alignItems: 'center', color: 'var(--primary)' }}>
            <ShoppingCart size={22} strokeWidth={1.5} />
            {itemCount > 0 && (
              <span style={{
                position    : 'absolute',
                top         : -8,
                right       : -10,
                background  : 'var(--accent)',
                color       : 'white',
                borderRadius: '50%',
                width       : 18,
                height      : 18,
                fontSize    : '0.65rem',
                fontWeight  : 700,
                display     : 'flex',
                alignItems  : 'center',
                justifyContent: 'center',
                boxShadow   : '0 2px 8px var(--accent-glow)'
              }}>
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}

function NavMenuItem({ to, icon, label }) {
  return (
    <Link
      to={to}
      style={{
        display     : 'flex',
        alignItems  : 'center',
        gap         : 12,
        padding     : '12px 16px',
        fontSize    : '0.9rem',
        fontWeight  : 500,
        color       : 'var(--gray-700)',
        borderRadius: 'var(--radius-sm)',
        transition  : 'var(--transition)',
      }}
      className="nav-menu-item"
      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--gray-50)'; e.currentTarget.style.color = 'var(--primary)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--gray-700)'; }}
    >
      {icon}
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>{label}</span>
    </Link>
  );
}

