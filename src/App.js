import React, { useMemo, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import Signup from './Signup';
import Login from './Login';
import Products from './Products';
import Portfolio from './Portfolio';
import Watchlist from './Watchlist';
import ProductDetail from './ProductDetail';
import Home from './Home';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  useEffect(() => {
    const onStorage = () => setToken(localStorage.getItem('token'));
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  const isLoggedIn = useMemo(() => Boolean(token), [token]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    window.location.href = '/';
  };
  return (
    <Router>
      <div className="App">
        <header className="App-header">
          <h1>Mini Financial Trading App</h1>
          <nav>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              {!isLoggedIn && <li><Link to="/signup">Sign Up</Link></li>}
              {!isLoggedIn && <li><Link to="/login">Login</Link></li>}
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/portfolio">Portfolio</Link></li>
              <li><Link to="/watchlist">Watchlist</Link></li>
              {isLoggedIn && <li><button className="btn btn-secondary" onClick={handleLogout}>Logout</button></li>}
            </ul>
          </nav>
        </header>
        <main style={{ marginTop: '2rem' }}>
          <Routes>
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/" element={<Home />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
