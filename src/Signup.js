import React, { useState } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Signup = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    panNumber: '',
    idImage: null
  });
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'idImage') {
      setForm({ ...form, idImage: files[0] });
      setPreview(URL.createObjectURL(files[0]));
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('Submitting...');
    // PAN format validation
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!panRegex.test(form.panNumber)) {
      setMessage('Invalid PAN number format. Example: ABCDE1234F');
      return;
    }
    try {
      // 1. Register user (without image)
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          panNumber: form.panNumber
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      localStorage.setItem('token', data.token);
      // 2. Upload KYC image if present
      if (form.idImage) {
        const formData = new FormData();
        formData.append('idImage', form.idImage);
        // Simulate upload: send to /uploads and then PATCH /auth/kyc with path
        // For demo, just send the image to /api/auth/kyc
        const kycRes = await fetch(`${API_URL}/auth/kyc`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${data.token}` },
          body: formData
        });
        const kycData = await kycRes.json();
        if (!kycRes.ok) throw new Error(kycData.message || 'KYC failed');
      }
      setMessage('Registration & KYC successful! You can now log in.');
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
        <h2 className="heading">Sign Up & KYC</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>PAN Number</label>
            <input type="text" name="panNumber" value={form.panNumber} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>ID Image</label>
            <input type="file" name="idImage" accept="image/*" onChange={handleChange} required />
            {preview && <img className="preview mt-2" src={preview} alt="Preview" />}
          </div>
          <button className="btn btn-primary mt-3" type="submit">Sign Up</button>
        </form>
        {message && <p className="message mt-2">{message}</p>}
      </div>
    </div>
  );
};

export default Signup;
