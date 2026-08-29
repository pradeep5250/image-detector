import React, { useEffect, useState } from 'react';
import { Settings, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import api from '../services/api';

function getActionBadge(action) {
  if (!action) return <span className="badge badge-cyan">—</span>;
  const a = action.toLowerCase();
  if (a === 'flagged' || a === 'blocked' || a === 'rejected')
    return <span className="badge badge-red"><span className="badge-dot" />{action}</span>;
  if (a === 'allowed' || a === 'approved' || a === 'passed')
    return <span className="badge badge-green"><span className="badge-dot" />{action}</span>;
  return <span className="badge badge-cyan"><span className="badge-dot" />{action}</span>;
}

function AdminPanel() {
  const [logs, setLogs]       = useState([]);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        let data;
        try {
          ({ data } = await api.get('/admin/logs'));
        } catch (_) {
          ({ data } = await api.get('/moderation/logs'));
        }
        setLogs(Array.isArray(data) ? data : (data?.logs || []));
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load moderation logs.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const total   = logs.length;
  const flagged = logs.filter(l => {
    const a = (l.moderationAction || '').toLowerCase();
    return a === 'flagged' || a === 'blocked' || a === 'rejected';
  }).length;
  const allowed = logs.filter(l => {
    const a = (l.moderationAction || '').toLowerCase();
    return a === 'allowed' || a === 'approved' || a === 'passed';
  }).length;

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-icon">
          <Settings size={22} />
        </div>
        <div className="page-header-text">
          <h2>Admin Panel</h2>
          <div className="page-header-sub">Moderation activity and content review logs</div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-card-label">Total Logs</div>
          <div className="stat-card-value">{loading ? '—' : total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Flagged</div>
          <div className="stat-card-value red">
            <AlertTriangle size={18} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
            {loading ? '—' : flagged}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Allowed</div>
          <div className="stat-card-value green">
            <CheckCircle size={18} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
            {loading ? '—' : allowed}
          </div>
        </div>
      </div>

      {/* Log Table */}
      {loading ? (
        <div className="cyber-loading">
          <span className="cyber-spinner" />
          Loading moderation logs…
        </div>
      ) : error ? (
        <div className="cyber-error">
          <AlertTriangle size={15} />
          {error}
        </div>
      ) : logs.length === 0 ? (
        <div className="cyber-card" style={{ textAlign: 'center', padding: 40 }}>
          <Clock size={32} style={{ color: 'var(--cyber-text-dim)', marginBottom: 12 }} />
          <div className="label-xs">No moderation logs found</div>
        </div>
      ) : (
        <div className="cyber-table-wrap">
          <table className="cyber-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Type</th>
                <th>Content</th>
                <th>Action</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--cyber-cyan)' }}>
                    {log.userId?.email || log.userId?.username || log.userId || 'N/A'}
                  </td>
                  <td>
                    <span className="badge badge-cyan">{log.contentType || '—'}</span>
                  </td>
                  <td style={{
                    maxWidth: 260,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.80rem',
                    color: 'var(--cyber-text-dim)',
                  }}>
                    {log.content || log.originalContent || '—'}
                  </td>
                  <td>
                    {getActionBadge(
                      log.moderationAction ||
                      (log.detectionResult?.isNude || log.detectionResult?.isDeepfake ? 'flagged' : 'allowed')
                    )}
                  </td>
                  <td style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.78rem',
                    color: 'var(--cyber-text-dim)',
                    whiteSpace: 'nowrap',
                  }}>
                    {log.createdAt ? new Date(log.createdAt).toLocaleString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
