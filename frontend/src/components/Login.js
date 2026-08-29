import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LockKeyhole, XCircle, LogIn } from 'lucide-react';
import api from '../services/api';

function Login() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState(null);
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const resp = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', resp.data.token);
      localStorage.setItem('user', JSON.stringify(resp.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Icon */}
        <div className="auth-icon-wrap">
          <LockKeyhole size={26} />
        </div>

        <div className="auth-title">Secure Login</div>
        <div className="auth-subtitle">// Authenticate to access CYBER TARGERYN</div>

        <form onSubmit={handleSubmit} className="auth-form-inner">
          {error && (
            <div className="cyber-error">
              <XCircle size={15} />
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="cyber-input"
              placeholder="operator@nexus.io"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="cyber-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="cyber-btn cyber-btn-primary"
            disabled={loading}
            style={{ width: '100%', marginTop: 4 }}
          >
            {loading ? (
              <>
                <span className="cyber-spinner" />
                Authenticating…
              </>
            ) : (
              <>
                <LogIn size={15} />
                Login
              </>
            )}
          </button>
        </form>

        <div className="auth-footer-link">
          No account?&nbsp;
          <Link to="/register">Create one</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
