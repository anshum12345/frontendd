import React, { useEffect, useState } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const SellButton = ({ productId, maxUnits }) => {
  const [units, setUnits] = useState(1);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const onSell = async () => {
    setBusy(true);
    setMsg('Processing sell...');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/transactions/sell/${productId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ units: Number(units) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Sell failed');
      setMsg('Sell successful');
      // Soft refresh: let parent page be reloaded manually
      setTimeout(() => window.location.reload(), 600);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <input type="number" min="1" max={maxUnits} value={units} onChange={(e) => setUnits(e.target.value)} style={{ width: 80 }} />
      <button className="btn btn-danger" disabled={busy || units < 1 || units > maxUnits} onClick={onSell}>Sell</button>
    </div>
  );
};

const Portfolio = () => {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPortfolio = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/portfolio`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to fetch portfolio');
        setPortfolio(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();
  }, []);

  if (loading) return <div className="container"><div className="card">Loading portfolio...</div></div>;
  if (error) return <div className="container"><div className="card message error">Error: {error}</div></div>;
  if (!portfolio) return <div className="container"><div className="card">No portfolio data.</div></div>;

  const summary = portfolio.summary || { totalInvested: 0, totalCurrentValue: 0, totalReturns: 0 };
  const holdings = portfolio.portfolios || portfolio.holdings || [];

  return (
    <div className="container">
      <div className="card">
      <h2 className="heading">Portfolio Dashboard</h2>
      <div className="center">
        <div>Total Invested: ₹{summary.totalInvested?.toFixed ? summary.totalInvested.toFixed(2) : summary.totalInvested}</div>
        <div>Current Value: ₹{summary.totalCurrentValue?.toFixed ? summary.totalCurrentValue.toFixed(2) : summary.totalCurrentValue}</div>
        <div>Returns: ₹{summary.totalReturns?.toFixed ? summary.totalReturns.toFixed(2) : summary.totalReturns}</div>
      </div>
      <h3 className="heading" style={{ marginTop: 24 }}>Holdings</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Units</th>
            <th>Invested</th>
            <th>Current Value</th>
            <th>Sell</th>
          </tr>
        </thead>
        <tbody>
          {holdings.map((p) => (
            <tr key={p.id || (p.product && (p.product._id || p.product.id))}>
              <td>{(p.product && p.product.name) || p.productName}</td>
              <td>{p.totalUnits || p.units}</td>
              <td>₹{(p.totalInvested || p.invested)?.toFixed ? (p.totalInvested || p.invested).toFixed(2) : (p.totalInvested || p.invested)}</td>
              <td>₹{(p.currentValue)?.toFixed ? p.currentValue.toFixed(2) : p.currentValue}</td>
              <td>
                <SellButton productId={(p.product && (p.product._id || p.product.id))} maxUnits={p.totalUnits || p.units} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
};

export default Portfolio;
