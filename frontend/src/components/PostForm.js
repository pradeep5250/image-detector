import React, { useState } from 'react';
import { Send, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import api from '../services/api';

function getActionBadge(action) {
  if (!action) return null;
  const a = action.toLowerCase();
  if (a === 'blocked' || a === 'rejected' || a === 'flagged')
    return <span className="badge badge-red"><span className="badge-dot" />{action}</span>;
  if (a === 'allowed' || a === 'approved' || a === 'passed')
    return <span className="badge badge-green"><span className="badge-dot" />{action}</span>;
  return <span className="badge badge-orange"><span className="badge-dot" />{action}</span>;
}

function PostForm() {
  const [content, setContent]   = useState('');
  const [result, setResult]     = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.post('/moderation/text-check', { text: content });
      setResult(data);
      if (data?.text) setContent(data.text);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to submit content for analysis.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="post-form">
      <div className="form-group">
        <label className="form-label">Content Input</label>
        <textarea
          className="cyber-textarea"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Paste or type content to scan for toxicity, hate speech, or policy violations..."
          rows={5}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          type="submit"
          className="cyber-btn cyber-btn-primary"
          disabled={loading || !content.trim()}
        >
          {loading ? (
            <>
              <span className="cyber-spinner" />
              Analyzing…
            </>
          ) : (
            <>
              <Send size={15} />
              Submit for Analysis
            </>
          )}
        </button>

        {result && (
          <span className="label-xs">
            Scan complete
          </span>
        )}
      </div>

      {error && (
        <div className="cyber-error">
          <XCircle size={15} />
          {error}
        </div>
      )}

      {result && (
        <div className="result-panel">
          <div className="result-action-row">
            {result.action?.toLowerCase() === 'allowed' || result.action?.toLowerCase() === 'approved'
              ? <CheckCircle size={16} style={{ color: 'var(--cyber-green)' }} />
              : <AlertTriangle size={16} style={{ color: 'var(--cyber-red)' }} />
            }
            <span className="label-xs">Moderation Result</span>
            {getActionBadge(result.action)}
          </div>

          {result.text && (
            <div>
              <div className="label-xs" style={{ marginBottom: 6 }}>Filtered Output</div>
              <div className="result-text-box">{result.text}</div>
            </div>
          )}
        </div>
      )}
    </form>
  );
}

export default PostForm;
