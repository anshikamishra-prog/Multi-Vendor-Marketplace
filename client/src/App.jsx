/**
 * App.jsx
 * Root component — routing tree, layout wrapper, protected routes.
 */

import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from './context/store';
import api from './utils/api';

// Layout
import Navbar   from './components/layout/Navbar';
import Footer   from './components/layout/Footer';
import CartDrawer from './components/cart/CartDrawer';

// Public pages
import HomePage            from './pages/HomePage';
import ProductListingPage  from './pages/ProductListingPage';
import ProductDetailPage   from './pages/ProductDetailPage';
import AuthPage            from './pages/AuthPage';
import VendorStorePage     from './pages/VendorStorePage';

// Buyer pages
import CartPage            from './pages/CartPage';
import CheckoutPage        from './pages/CheckoutPage';
import OrdersPage          from './pages/OrdersPage';
import OrderDetailPage     from './pages/OrderDetailPage';
import AccountPage         from './pages/AccountPage';

// Vendor pages
import VendorRegisterPage  from './pages/vendor/VendorRegisterPage';
import VendorDashboard     from './pages/vendor/VendorDashboard';
import VendorProductsPage  from './pages/vendor/VendorProductsPage';
import VendorProductForm   from './pages/vendor/VendorProductForm';
import VendorOrdersPage    from './pages/vendor/VendorOrdersPage';
import VendorSettingsPage  from './pages/vendor/VendorSettingsPage';
import StripeCompletePage  from './pages/vendor/StripeCompletePage';

// ── Protected Route ───────────────────────────────────────────────────────────
function ProtectedRoute({ children, roles }) {
  const { user, token } = useAuthStore();
  const location        = useLocation();

  if (!token || !user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const { token, setUser } = useAuthStore();
  const [cartOpen, setCartOpen] = useState(false);
  const location = useLocation();

  // Re-hydrate user on refresh
  useEffect(() => {
    if (token) {
      api.get('/auth/me')
        .then(({ data }) => setUser(data.user))
        .catch(() => {}); // token expired — store.logout() triggered by 401 interceptor
    }
  }, []);

  // Close cart on route change
  useEffect(() => { setCartOpen(false); }, [location.pathname]);

  // Pages with no navbar/footer (auth, vendor stripe)
  const barePages = ['/login', '/register'];
  const isBare    = barePages.includes(location.pathname);

  return (
    <>
      {!isBare && <Navbar onCartOpen={() => setCartOpen(true)} />}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

      <Routes>
        {/* ── Public ─────────────────────────────────────────────────────── */}
        <Route path="/"               element={<HomePage />} />
        <Route path="/products"       element={<ProductListingPage />} />
        <Route path="/product/:idOrSlug" element={<ProductDetailPage />} />
        <Route path="/vendor/:slug"   element={<VendorStorePage />} />
        <Route path="/login"          element={<AuthPage mode="login"    />} />
        <Route path="/register"       element={<AuthPage mode="register" />} />
        <Route path="/cart"           element={<CartPage />} />

        {/* ── Buyer (auth required) ──────────────────────────────────────── */}
        <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/account/orders"       element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        <Route path="/account/orders/:id"   element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
        <Route path="/account/profile"      element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />

        {/* ── Vendor ─────────────────────────────────────────────────────── */}
        <Route path="/vendor/register"      element={<ProtectedRoute roles={['vendor','admin']}><VendorRegisterPage /></ProtectedRoute>} />
        <Route path="/vendor/dashboard"     element={<ProtectedRoute roles={['vendor','admin']}><VendorDashboard /></ProtectedRoute>} />
        <Route path="/vendor/products"      element={<ProtectedRoute roles={['vendor','admin']}><VendorProductsPage /></ProtectedRoute>} />
        <Route path="/vendor/products/new"  element={<ProtectedRoute roles={['vendor','admin']}><VendorProductForm /></ProtectedRoute>} />
        <Route path="/vendor/products/:id/edit" element={<ProtectedRoute roles={['vendor','admin']}><VendorProductForm /></ProtectedRoute>} />
        <Route path="/vendor/orders"        element={<ProtectedRoute roles={['vendor','admin']}><VendorOrdersPage /></ProtectedRoute>} />
        <Route path="/vendor/settings"      element={<ProtectedRoute roles={['vendor','admin']}><VendorSettingsPage /></ProtectedRoute>} />
        <Route path="/vendor/stripe/complete" element={<ProtectedRoute roles={['vendor','admin']}><StripeCompletePage /></ProtectedRoute>} />

        {/* ── Fallback ───────────────────────────────────────────────────── */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {!isBare && <Footer />}
    </>
  );
}

function NotFound() {
  return (
    <main className="page-content">
      <div className="container" style={{ paddingTop: 80, textAlign: 'center' }}>
        <div style={{ fontSize: 80, marginBottom: 16 }}>404</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, marginBottom: 12 }}>Page Not Found</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 28 }}>The page you're looking for doesn't exist.</p>
        <a href="/" className="btn btn-primary" style={{ display: 'inline-flex' }}>Go Home</a>
      </div>
    </main>
  );
}
