import './App.css';
import MyNavbar from './components/MyNavbar';
import Home from './pages/Home';
import { Route, Routes } from 'react-router-dom';
import Products from './pages/Products';
import About from './pages/About';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Cart from './pages/Cart';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import AdminRoute from './components/AdminRoute';
import { useEffect, useState } from 'react'
import { api } from './api/client';
import { useAuth } from './context/AuthContext';

function App() {
  const { isLoggedIn, ready } = useAuth();

  const [cartCount, setCartCount] = useState(0);
  const [totalCost, setTotalCost] = useState(0);

  // Fetch cart data when user logs in
  useEffect(() => {
    if (isLoggedIn) {
      fetchCartData();
    } else {
      setCartCount(0);
      setTotalCost(0);
    }
  }, [isLoggedIn]);

  const fetchCartData = async () => {
    if (!isLoggedIn) return;

    try {
      const cartItems = await api('/api/cart');
      setCartCount(cartItems.reduce((sum, item) => sum + item.quantity, 0));
      setTotalCost(cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0));
    } catch (error) {
      console.error('Error fetching cart data:', error);
    }
  };

  function updateCartCount() {
    fetchCartData();
  }

  // Wait for the session check, so protected pages do not redirect too early
  if (!ready) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <MyNavbar isLoggedIn={isLoggedIn} cartCount={cartCount} totalCost={totalCost} />

      <Routes>
        <Route path="/" element={<Home isLoggedIn={isLoggedIn} updateCartCount={updateCartCount} />} />
        <Route path="/products" element={<Products isLoggedIn={isLoggedIn} updateCartCount={updateCartCount} />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/cart" element={<Cart isLoggedIn={isLoggedIn} updateCartCount={updateCartCount} />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={
          <AdminRoute>
            <Admin isLoggedIn={isLoggedIn} />
          </AdminRoute>
        } />
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
    </>
  );
}

export default App;
