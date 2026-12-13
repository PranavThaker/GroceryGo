import { useLayoutEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AdminRoute from './components/AdminRoute';
import AuthLayout from './components/AuthLayout';
import { useSiteEffects } from './components/Effects';
import Footer from './components/Footer';
import Header from './components/Header';
import LocationPicker from './components/LocationPicker';
import { useAuth } from './context/AuthContext';
import Admin from './pages/Admin';
import AdminProducts from './pages/AdminProducts';
import Cart from './pages/Cart';
import Home from './pages/Home';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import ProductDetail from './pages/ProductDetail';
import Products from './pages/Products';
import Shared from './pages/Shared';
import Profile from './pages/Profile';
import Signup from './pages/Signup';

function App() {
  const { ready, isAdmin } = useAuth();
  const { pathname } = useLocation();
  useSiteEffects();

  // Before the new page is painted, so it is never seen part way down
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);

  // Wait for the session check, so protected pages do not redirect too early
  if (!ready) return <div className="spinner" role="status" aria-label="Loading" />;

  // Login and Sign Up fill the screen; the admin pages have no footer. For an admin, Products is one of them.
  const bare = pathname === '/login' || pathname === '/signup';
  const admin = pathname.startsWith('/admin') || (isAdmin && pathname === '/products');

  return (
    <>
      {!bare && <Header />}
      {!bare && !admin && <LocationPicker />}

      {/* A new key for each page starts it fresh. Login and Sign Up share one, so their frame stays */}
      <div className="page-view" key={bare ? 'auth' : pathname}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={isAdmin ? <AdminProducts /> : <Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>
        <Route path="/cart" element={<Cart />} />
        <Route path="/share/:token" element={<Shared />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
        <Route path="/admin/products" element={<AdminRoute><Navigate to="/products" replace /></AdminRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </div>

      {!bare && !admin && <Footer />}
    </>
  );
}

export default App;
