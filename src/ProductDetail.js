import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const dummyChartData = [
  { name: 'Day 1', price: 100 },
  { name: 'Day 2', price: 102 },
  { name: 'Day 3', price: 101 },
  { name: 'Day 4', price: 105 },
  { name: 'Day 5', price: 104 },
];

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [units, setUnits] = useState(1);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [inWatchlist, setInWatchlist] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/products/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to fetch product');
        setProduct(data.product || data);
      } catch (err) {
        setMessage(err.message);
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
        const data = await res.json();
        if (res.ok) {
          setInWatchlist((data.watchlist || data).some(w => w.productId === id || w._id === id));
        }
      } catch {}
    };
    fetchProduct();
    fetchWatchlist();
  }, [id]);

  const handleBuy = async (e) => {
    e.preventDefault();
    setMessage('Processing purchase...');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/transactions/buy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId: id, units: Number(units) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Purchase failed');
      setMessage('Purchase successful!');
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleAddWatchlist = async () => {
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
        body: JSON.stringify({ productId: id })
      });
      if (!res.ok) throw new Error('Failed to add to watchlist');
      setInWatchlist(true);
      setMessage('Added to watchlist!');
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (loading) return <div className="container"><div className="card">Loading product...</div></div>;
  if (!product) return <div className="container"><div className="card">{message || 'Product not found.'}</div></div>;

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 720, margin: '0 auto' }}>
      <h2 className="heading">{product.name}</h2>
      <div>Category: {product.category}</div>
      <div>Price per unit: ₹{product.pricePerUnit}</div>
      <div>Key Metric: {product.keyMetric}</div>
      <div style={{ margin: '1rem 0', width: '100%', height: 250 }}>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={dummyChartData}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="price" stroke="#8884d8" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <form onSubmit={handleBuy} style={{ marginTop: 24 }}>
        <label>Units to Buy</label>
        <input className="mt-2" type="number" min="1" value={units} onChange={e => setUnits(e.target.value)} required />
        <button className="btn btn-primary mt-3" type="submit">Buy</button>
      </form>
      <button
        onClick={handleAddWatchlist}
        disabled={inWatchlist}
        className={`btn mt-3 ${inWatchlist ? 'btn-secondary' : 'btn-primary'}`}
      >
        {inWatchlist ? 'Added to Watchlist' : 'Add to Watchlist'}
      </button>
      {message && <p className="message mt-2">{message}</p>}
      </div>
    </div>
  );
};

export default ProductDetail;
