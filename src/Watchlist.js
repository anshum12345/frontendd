import React, { useEffect, useState } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Watchlist = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchWatchlist = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/watchlist`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch watchlist');
      setWatchlist(data.watchlist || data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWatchlist();
    // eslint-disable-next-line
  }, []);

  const handleRemove = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/watchlist/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Failed to remove from watchlist');
      // Remove locally, handling both shapes: { product: {...} } and { productId }
      setWatchlist(watchlist.filter((item) => {
        const product = item.product || item;
        const pid = product._id || product.id || item.productId;
        return pid !== productId;
      }));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="container"><div className="card">Loading watchlist...</div></div>;
  if (error) return <div className="container"><div className="card message error">Error: {error}</div></div>;

  return (
    <div className="container">
      <div className="card">
      <h2 className="heading">Watchlist</h2>
      {watchlist.length === 0 ? (
        <div className="message">No products in watchlist.</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Remove</th>
            </tr>
          </thead>
          <tbody>
            {watchlist.map((item) => {
              const product = item.product || item;
              const productId = product._id || product.id || item.productId;
              const key = item._id || `${productId}-${product.name || product.symbol || 'item'}`;
              return (
                <tr key={key}>
                  <td>{product.name || item.productName}</td>
                  <td>{product.category}</td>
                  <td>₹{product.pricePerUnit}</td>
                  <td>
                    <button className="btn btn-danger" onClick={() => handleRemove(productId)}>Remove</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      </div>
    </div>
  );
};

export default Watchlist;
