import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, XCircle, CheckCircle, UserPlus } from 'lucide-react';
import api from '../services/api';

function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState(null);
  const [success, setSuccess]   = useState(false);
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);
    try {
      await api.post('/auth/register', { username, email, password });
      setSuccess(true);
      setUsername('');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Icon */}
        <div className="auth-icon-wrap" style={{
          background: 'var(--cyber-green-dim)',
          borderColor: 'rgba(0,255,153,0.25)',
          color: 'var(--cyber-green)',
          filter: 'drop-shadow(0 0 14px rgba(0,255,153,0.25))',
        }}>
          <ShieldCheck size={26} />
        </div>

        <div className="auth-title">Create Account</div>
        <div className="auth-subtitle">// Register a new CYBER TARGERYN operator</div>

        <form onSubmit={handleSubmit} className="auth-form-inner">
          {error && (
            <div className="cyber-error">
              <XCircle size={15} />
              {error}
            </div>
          )}

          {success && (
            <div className="cyber-success">
              <CheckCircle size={15} />
              Registration successful — you can now&nbsp;
              <Link to="/login" style={{ color: 'var(--cyber-cyan)', fontWeight: 600 }}>log in</Link>.
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              type="text"
              className="cyber-input"
              placeholder="operator_handle"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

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
                Registering…
              </>
            ) : (
              <>
                <UserPlus size={15} />
                Create Account
              </>
            )}
          </button>
        </form>

        <div className="auth-footer-link">
          Already have an account?&nbsp;
          <Link to="/login">Login</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
