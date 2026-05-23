import React, { useState } from 'react';
import { useAuth } from '../context/AppContext.jsx';
import { toast } from '../components/UI.jsx';
import { USERS } from '../data.js';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const res = login(email, password);
      setLoading(false);
      if (!res.success) toast.error(res.error);
    }, 600);
  };

  const quickLogin = (u) => { setEmail(u.email); setPassword(u.password); };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">UW</div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 20, fontWeight: 800 }}>UWOM</div>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>Universal Work Order Management</div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" required />
          </div>
          <div className="form-group" style={{ marginBottom: 24 }}>
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" required />
          </div>
          <button className="btn btn-primary w-full" style={{ width: '100%', justifyContent: 'center', padding: '11px' }} disabled={loading}>
            {loading ? '⏳ Signing in...' : '🔐 Sign In'}
          </button>
        </form>

        <div style={{ marginTop: 24, borderTop: '1px solid var(--border)', paddingTop: 20 }}>
          <p style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 12, textAlign: 'center' }}>QUICK LOGIN — DEMO ACCOUNTS</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 }}>
            {USERS.map(u => (
              <button key={u.id} className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start', fontSize: 11 }} onClick={() => quickLogin(u)}>
                <span style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{u.avatar}</span>
                {u.role}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
