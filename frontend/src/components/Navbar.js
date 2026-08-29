import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, LayoutDashboard, ShieldAlert, Settings, Home } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/',            label: 'Home',        icon: Home },
  { to: '/dashboard',   label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/admin',       label: 'Admin',       icon: Settings },
  { to: '/attack-logs', label: 'Attack Logs', icon: ShieldAlert },
];

function Navbar() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) setUser(JSON.parse(stored));
    } catch (_) {}
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <nav className="navbar">
      {/* Brand */}
      <Link to="/" className="nav-brand">
        <Shield size={20} className="nav-brand-icon" />
        CYBER TARGERYN
      </Link>

      {/* Nav Links */}
      <div className="nav-links">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={`nav-link${isActive(to) ? ' active' : ''}`}
          >
            <Icon size={14} />
            {label}
          </Link>
        ))}
      </div>

      {/* Right side */}
      <div className="nav-right">
        {user ? (
          <>
            <div className="nav-user-chip">
              <span className="nav-status-dot" />
              <span>{user.email || user.username || user.id}</span>
            </div>
            <button className="nav-btn nav-btn-danger" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">
              <button className="nav-btn">Login</button>
            </Link>
            <Link to="/register">
              <button className="nav-btn nav-btn-register" style={{
                background: 'linear-gradient(135deg, var(--cyber-cyan), var(--cyber-green))',
                color: '#061018',
                border: 'none',
                fontWeight: 700,
              }}>
                Register
              </button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
