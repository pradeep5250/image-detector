import React from 'react';
import { ShieldAlert, Wifi, Clock } from 'lucide-react';

const ATTACK_LOGS = [
  { id: 1, ip: '192.168.1.22',  type: 'SQL Injection',       severity: 'critical', payload: "' OR 1=1 --",                          time: '2026-03-06 14:23:01' },
  { id: 2, ip: '10.0.0.5',      type: 'XSS',                 severity: 'high',     payload: '<script>alert(document.cookie)</script>', time: '2026-03-06 13:47:22' },
  { id: 3, ip: '172.16.0.42',   type: 'CSRF',                severity: 'medium',   payload: 'token=FORGE_TOKEN&action=delete_user',    time: '2026-03-06 12:11:58' },
  { id: 4, ip: '203.0.113.18',  type: 'Brute Force',         severity: 'high',     payload: '127 failed login attempts',               time: '2026-03-06 11:34:15' },
  { id: 5, ip: '198.51.100.7',  type: 'Path Traversal',      severity: 'critical', payload: '../../../../etc/passwd',                  time: '2026-03-06 10:52:44' },
  { id: 6, ip: '192.0.2.99',    type: 'Command Injection',   severity: 'critical', payload: '; rm -rf / --no-preserve-root',           time: '2026-03-06 09:18:30' },
];

const SEVERITY_BADGE = {
  critical: 'badge-red',
  high:     'badge-orange',
  medium:   'badge-cyan',
  low:      'badge-green',
};

function AttackLogs() {
  const criticalCount = ATTACK_LOGS.filter(l => l.severity === 'critical').length;

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-icon red">
          <ShieldAlert size={22} />
        </div>
        <div className="page-header-text">
          <h2>Attack Logs</h2>
          <div className="page-header-sub">Real-time intrusion and adversarial attack telemetry</div>
        </div>
      </div>

      {/* Stat row */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="stat-card">
          <div className="stat-card-label">Total Events</div>
          <div className="stat-card-value">{ATTACK_LOGS.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Critical</div>
          <div className="stat-card-value red">{criticalCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Unique IPs</div>
          <div className="stat-card-value">{new Set(ATTACK_LOGS.map(l => l.ip)).size}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Last Event</div>
          <div className="stat-card-value" style={{ fontSize: '1rem', color: 'var(--cyber-text)' }}>
            {ATTACK_LOGS[0]?.time.split(' ')[1]}
          </div>
        </div>
      </div>

      {/* Terminal panel */}
      <div className="terminal-panel">
        {/* Terminal header */}
        <div className="terminal-panel-header">
          <div className="threat-indicator">
            <span className="threat-dot" />
            Threat Active — {criticalCount} critical event{criticalCount !== 1 ? 's' : ''} detected
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Wifi size={14} style={{ color: 'var(--cyber-text-dim)' }} />
            <span className="label-xs">Live feed</span>
          </div>
        </div>

        {/* Table */}
        <table className="cyber-table">
          <thead>
            <tr>
              <th>#</th>
              <th>IP Address</th>
              <th>Attack Type</th>
              <th>Severity</th>
              <th>Payload</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {ATTACK_LOGS.map((log) => (
              <tr key={log.id}>
                <td style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  color: 'var(--cyber-text-dim)',
                  width: 40,
                }}>
                  {String(log.id).padStart(3, '0')}
                </td>
                <td>
                  <span className="ip-mono">{log.ip}</span>
                </td>
                <td style={{ fontWeight: 600, color: 'var(--cyber-text-bright)' }}>
                  {log.type}
                </td>
                <td>
                  <span className={`badge ${SEVERITY_BADGE[log.severity] || 'badge-cyan'}`}>
                    <span className="badge-dot" />
                    {log.severity}
                  </span>
                </td>
                <td>
                  <code className="payload-code">{log.payload}</code>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={12} style={{ color: 'var(--cyber-text-dim)' }} />
                    <span style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.76rem',
                      color: 'var(--cyber-text-dim)',
                      whiteSpace: 'nowrap',
                    }}>
                      {log.time}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AttackLogs;
