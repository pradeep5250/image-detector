import React from 'react';
import { Link } from 'react-router-dom';
import { Terminal, ScanEye, ShieldAlert, ArrowRight, Activity } from 'lucide-react';

const FEATURES = [
  {
    icon: Terminal,
    variant: 'cyan',
    title: 'Text Analysis',
    desc: 'Real-time NLP pipeline scans user-generated text for toxic content, hate speech, and policy violations.',
  },
  {
    icon: ScanEye,
    variant: 'green',
    title: 'Image Scanning',
    desc: 'Deep-learning vision models detect NSFW content, deepfakes, and AI-generated imagery with sub-second latency.',
  },
  {
    icon: ShieldAlert,
    variant: 'red',
    title: 'Threat Detection',
    desc: 'Adaptive WAF engine logs SQL injection, XSS, CSRF, brute-force, and path-traversal attacks in real time.',
  },
];

function Home() {
  return (
    <div style={{ animation: 'flicker-in 0.5s ease-out' }}>
      {/* Hero */}
      <section className="hero-section">
        <div className="hero-badge">
          <span className="hero-badge-dot" />
          System Online
        </div>

        <h1 className="hero-title">
          Content<br />
          <span className="accent">Moderation</span> System
        </h1>

        <p className="hero-desc">
          Enterprise-grade AI content moderation with real-time threat detection,
          deepfake analysis, and adversarial attack logging — all in one secure dashboard.
        </p>

        <div className="hero-actions">
          <Link to="/dashboard">
            <button className="cyber-btn cyber-btn-primary" style={{ padding: '12px 28px' }}>
              Open Dashboard
              <ArrowRight size={16} />
            </button>
          </Link>
          <Link to="/attack-logs">
            <button className="cyber-btn cyber-btn-outline" style={{ padding: '12px 28px' }}>
              <Activity size={16} />
              View Threat Logs
            </button>
          </Link>
        </div>

        {/* Live stats row */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 32,
          marginBottom: 12,
          padding: '18px 24px',
          background: 'var(--cyber-bg-card)',
          border: '1px solid var(--cyber-border)',
          borderRadius: 'var(--radius-lg)',
          backdropFilter: 'blur(8px)',
        }}>
          {[
            { value: '99.4%', label: 'Detection Accuracy' },
            { value: '<50ms', label: 'Avg. Latency' },
            { value: '24/7',  label: 'Monitoring' },
            { value: '6',     label: 'Active Threat Rules' },
          ].map(({ value, label }) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '1.25rem',
                fontWeight: 900,
                color: 'var(--cyber-cyan)',
              }}>{value}</div>
              <div className="label-xs" style={{ marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Grid */}
      <div className="feature-grid">
        {FEATURES.map(({ icon: Icon, variant, title, desc }) => (
          <div className="feature-card" key={title}>
            <div className={`feature-icon-wrap ${variant}`}>
              <Icon size={20} />
            </div>
            <div className="feature-title">{title}</div>
            <div className="feature-desc">{desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;
