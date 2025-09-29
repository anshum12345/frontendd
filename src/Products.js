import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/products`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to fetch products');
        setProducts(data.products || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    const fetchWatchlist = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await fetch(`${API_URL}/watchlist`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401 || res.status === 403) {
          setMessage('Session expired. Please log in again.');
          localStorage.removeItem('token');
          setTimeout(() => {
            window.location.href = '/login';
          }, 1500);
          return;
        }
        const data = await res.json();
        if (res.ok) setWatchlist(data.watchlist || data);
      } catch {}
    };
    fetchProducts();
    fetchWatchlist();
  }, []);

  const handleAddWatchlist = async (productId) => {
    setMessage('Adding to watchlist...');
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Login required');
      const res = await fetch(`${API_URL}/watchlist`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add to watchlist');
      // Optimistically reflect addition. Backend returns watchlistItem with populated product,
      // but for simplicity we add a minimal entry to drive button state.
      setWatchlist([...watchlist, { productId }]);
      setMessage(data.message || 'Added to watchlist!');
    } catch (err) {
      setMessage(err.message);
    }
  };

  const isInWatchlist = (productId) => watchlist.some((w) => {
    const watchProductId = w.productId || (w.product && (w.product._id || w.product.id));
    return watchProductId === productId;
  });

  if (loading) return <div className="container"><div className="card">Loading products...</div></div>;
  if (error) return <div className="container"><div className="card message error">Error: {error}</div></div>;

  return (
    <div className="container">
      <div className="card">
      <h2 className="heading">Investment Products</h2>
      {message && <div className="message success">{message}</div>}
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price/Unit</th>
            <th>Key Metric</th>
            <th>Details</th>
            <th>Watchlist</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p._id || p.id}>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td>₹{p.pricePerUnit}</td>
              <td>{p.keyMetric}</td>
              <td><Link to={`/products/${p._id || p.id}`}>View</Link></td>
              <td>
                <button
                  onClick={() => handleAddWatchlist(p._id || p.id)}
                  disabled={isInWatchlist(p._id || p.id)}
                  className={`btn ${isInWatchlist(p._id || p.id) ? 'btn-secondary' : 'btn-primary'}`}
                >
                  {isInWatchlist(p._id || p.id) ? 'Added' : 'Add to Watchlist'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
};

export default Products;
