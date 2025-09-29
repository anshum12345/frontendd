import React from 'react';

const Home = () => {
  const isLoggedIn = Boolean(localStorage.getItem('token'));

  return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center' }}>
        <h2 className="heading">Mini Financial Trading App</h2>
        <p className="message">Trade demo products, manage a virtual wallet, and track your portfolio.</p>
        {!isLoggedIn && <p className="message">Get started by creating an account and completing KYC.</p>}
      </div>
    </div>
  );
};

export default Home;


