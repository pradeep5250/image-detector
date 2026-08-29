import React, { useState, useRef, useEffect } from 'react';
import {
  Upload, ImageIcon, CheckCircle, XCircle, AlertTriangle,
  FileImage, ShieldOff, ShieldCheck, Eye, EyeOff, RefreshCw,
  Cpu, Scan, UserX, Download,
} from 'lucide-react';
import api from '../services/api';

/* ── Thresholds matching backend logic ─────────────────────────── */
const NSFW_THRESHOLD     = 0.7;   // imageModeration.js: shouldRemove → score >= 0.7
const DEEPFAKE_THRESHOLD = 0.5;   // deepfakeDetector.js: isDeepfake flag
const AIGEN_THRESHOLD    = 0.6;   // deepfakeDetector.js: isAiGenerated flag

/* ── Derive violations from API result ──────────────────────────── */
function getViolations(result) {
  const violations = [];

  const nsfw = result?.nsfw;
  if (nsfw && nsfw.label !== 'safe' && (nsfw.score ?? 0) >= NSFW_THRESHOLD) {
    const isGore = ['gore', 'violence', 'blood'].includes(nsfw.label);
    violations.push({
      id:     'nsfw',
      icon:   isGore ? AlertTriangle : UserX,
      type:   isGore ? 'Violence / Gore Content' : 'Explicit / NSFW Content',
      detail: `${isGore ? 'Violence' : 'Nudity'} confidence ${((nsfw.score ?? 0) * 100).toFixed(1)}% — label: "${nsfw.label}"`,
      score:  nsfw.score ?? 0,
    });
  }

  const deepfake = result?.deepfake;
  if (deepfake?.isDeepfake || (deepfake?.score ?? 0) >= DEEPFAKE_THRESHOLD) {
    violations.push({
      id:     'deepfake',
      icon:   EyeOff,
      type:   'Deepfake Detected',
      detail: `Synthetic media confidence ${((deepfake?.score ?? 0) * 100).toFixed(1)}%`,
      score:  deepfake?.score ?? 0,
    });
  }

  const aiGen = result?.aiGenerated;
  if (aiGen?.isAiGenerated || (aiGen?.score ?? 0) >= AIGEN_THRESHOLD) {
    violations.push({
      id:     'ai-generated',
      icon:   Cpu,
      type:   'AI Generated Image',
      detail: `AI synthesis confidence ${((aiGen?.score ?? 0) * 100).toFixed(1)}%`,
      score:  aiGen?.score ?? 0,
    });
  }

  return violations;
}

/* ── Score breakdown card ───────────────────────────────────────── */
function ScoreCard({ label, score, status, isFlagged, classes }) {
  const pct = Math.min(Math.max((score ?? 0) * 100, 0), 100);
  return (
    <div className={`result-card ${isFlagged ? 'flagged' : 'clean'}`}>
      <div className="result-card-label">{label}</div>
      <div className={`result-card-score ${isFlagged ? 'danger' : 'safe'}`}>
        {pct.toFixed(1)}%
      </div>
      <div className="score-bar">
        <div
          className="score-bar-fill"
          style={{ width: `${pct}%`, background: isFlagged ? 'var(--cyber-red)' : 'var(--cyber-green)' }}
        />
      </div>
      <div className="result-card-status">
        {isFlagged
          ? <span style={{ color: 'var(--cyber-red)' }}>{status || 'Detected'}</span>
          : <span style={{ color: 'var(--cyber-green)' }}>{status || 'Clean'}</span>
        }
      </div>
      {Array.isArray(classes) && classes.length > 0 && (
        <div className="nsfw-classes-list">
          {classes.map((c) => (
            <div key={c.label} className="nsfw-class-row">
              <span>{c.label}</span>
              <span>{(Math.min(Math.max(c.score ?? 0, 0), 1) * 100).toFixed(1)}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Main component ─────────────────────────────────────────────── */
function ImageUpload() {
  const [file, setFile]           = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult]       = useState(null);
  const [violations, setViolations] = useState([]);
  const [isRemoved, setIsRemoved] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [dragOver, setDragOver]   = useState(false);
  const [showScores, setShowScores] = useState(false);
  const inputRef = useRef(null);

  /* Revoke old object URL on change */
  useEffect(() => {
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
  }, [previewUrl]);

  const handleFile = (f) => {
    if (!f || !f.type.startsWith('image/')) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setResult(null);
    setViolations([]);
    setIsRemoved(false);
    setError('');
    setShowScores(false);
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setViolations([]);
    setIsRemoved(false);
    setError('');
    setShowScores(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setError('Please select an image file.');
    setLoading(true);
    setError('');
    setResult(null);
    setViolations([]);
    setIsRemoved(false);
    try {
      const form = new FormData();
      form.append('image', file);
      const { data } = await api.post('/moderation/image-check', form);
      const detectedViolations = getViolations(data?.result);
      setResult(data);
      setViolations(detectedViolations);
      setIsRemoved(data.action === 'removed');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to analyse image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const jsonString = JSON.stringify(result, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `moderation-report-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const nsfwResult     = result?.result?.nsfw;
  const deepfakeResult = result?.result?.deepfake;
  const aiGenResult    = result?.result?.aiGenerated;
  const isApproved     = result && !isRemoved;

  return (
    <form onSubmit={handleSubmit} className="image-form">

      {/* ── Drop zone (hidden once image selected) ─────────────── */}
      {!previewUrl && (
        <div
          className={`drop-zone${dragOver ? ' drag-over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => handleFile(e.target.files[0])}
          />
          <div className="drop-zone-icon"><ImageIcon size={36} /></div>
          <div className="drop-zone-text">
            <strong>Click to browse</strong> or drag &amp; drop image here
          </div>
          <div className="drop-zone-text" style={{ marginTop: 6, fontSize: '0.76rem' }}>
            PNG, JPG, WEBP — max 10 MB
          </div>
        </div>
      )}

      {/* ── Image preview with blurred/blocked overlay ─────────── */}
      {previewUrl && (
        <div className="img-preview-wrap">
          <img
            src={previewUrl}
            alt="Preview"
            className={`img-preview${isRemoved ? ' blurred' : ''}`}
          />
          {isRemoved && (
            <div className="img-preview-overlay">
              <ShieldOff size={36} style={{ color: 'var(--cyber-red)', filter: 'drop-shadow(0 0 12px var(--cyber-red))' }} />
              <div className="img-preview-overlay-text">Content Removed</div>
              <div className="img-preview-overlay-sub">{violations.length} violation{violations.length !== 1 ? 's' : ''} detected</div>
            </div>
          )}
          {isApproved && (
            <div style={{
              position: 'absolute',
              top: 10, right: 10,
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '4px 10px',
              background: 'rgba(0,255,153,0.15)',
              border: '1px solid rgba(0,255,153,0.35)',
              borderRadius: 'var(--radius-sm)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.68rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              color: 'var(--cyber-green)',
            }}>
              <Eye size={11} /> APPROVED
            </div>
          )}
        </div>
      )}

      {/* ── File info + controls row ────────────────────────────── */}
      {file && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div className="file-selected-row" style={{ flex: 1, minWidth: 0 }}>
            <FileImage size={15} />
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {file.name}
            </span>
            <span style={{ color: 'var(--cyber-text-dim)', flexShrink: 0 }}>
              {(file.size / 1024).toFixed(0)} KB
            </span>
          </div>
          <button
            type="button"
            className="cyber-btn cyber-btn-ghost"
            onClick={handleReset}
            style={{ padding: '8px 14px', fontSize: '0.80rem', flexShrink: 0 }}
          >
            <RefreshCw size={13} />
            Change
          </button>
        </div>
      )}

      {/* ── Scan button ─────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          type="submit"
          className="cyber-btn cyber-btn-primary"
          disabled={loading || !file}
        >
          {loading ? (
            <><span className="cyber-spinner" /> Scanning…</>
          ) : (
            <><Scan size={15} /> Run Content Analysis</>
          )}
        </button>
      </div>

      {/* ── Error ───────────────────────────────────────────────── */}
      {error && (
        <div className="cyber-error">
          <XCircle size={15} /> {error}
        </div>
      )}

      {/* ── BLOCKED / REMOVAL BANNER ────────────────────────────── */}
      {isRemoved && violations.length > 0 && (
        <div className="removal-banner">
          <div className="removal-banner-header">
            <div className="removal-banner-icon">
              <ShieldOff size={22} />
            </div>
            <div>
              <div className="removal-banner-title">Image Blocked &amp; Removed</div>
              <div className="removal-banner-sub">
                {violations.length} policy violation{violations.length !== 1 ? 's' : ''} detected — content has been automatically removed
              </div>
            </div>
            <span className="badge badge-red" style={{ marginLeft: 'auto' }}>
              <span className="badge-dot" /> BLOCKED
            </span>
          </div>

          <div className="removal-banner-body">
            {violations.map(({ id, icon: Icon, type, detail }) => (
              <div key={id} className="violation-item">
                <div className="violation-item-icon">
                  <Icon size={16} />
                </div>
                <div>
                  <div className="violation-item-type">{type}</div>
                  <div className="violation-item-detail">{detail}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="removal-banner-footer">
            <AlertTriangle size={12} />
            This image violates our content policy and has been permanently blocked from posting
          </div>
        </div>
      )}

      {/* ── APPROVED BANNER ─────────────────────────────────────── */}
      {isApproved && (
        <div className="approval-banner">
          <div className="approval-banner-icon">
            <ShieldCheck size={22} />
          </div>
          <div>
            <div className="approval-banner-title">Image Approved</div>
            <div className="approval-banner-sub">
              No violations detected — image passed all safety checks and is cleared for posting
            </div>
          </div>
          <span className="badge badge-green" style={{ marginLeft: 'auto' }}>
            <span className="badge-dot" /> CLEARED
          </span>
        </div>
      )}

      {/* ── Detailed score breakdown (toggle) ───────────────────── */}
      {result && result.result && (
        <>
          <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
            <button
              type="button"
              className="cyber-btn cyber-btn-ghost"
              onClick={() => setShowScores(s => !s)}
              style={{ width: 'fit-content', fontSize: '0.78rem', padding: '6px 14px' }}
            >
              <Scan size={13} />
              {showScores ? 'Hide' : 'Show'} Detailed Scan Report
            </button>

            <button
              type="button"
              className="cyber-btn cyber-btn-ghost"
              onClick={handleDownloadReport}
              style={{ width: 'fit-content', fontSize: '0.78rem', padding: '6px 14px' }}
            >
              <Download size={13} />
              Download JSON
            </button>
          </div>

          {showScores && (
            <div className="result-grid">
              {nsfwResult && (() => {
                const nLabels = ['nude', 'sexual', 'adult'];
                const gLabels = ['gore', 'violence', 'blood'];

                const nClasses = nsfwResult.classes?.filter(c => nLabels.includes(c.label)) || [];
                const nMax = nClasses.reduce((p, c) => (c.score > p.score ? c : p), { score: 0, label: 'safe' });
                const nScore = nMax.score;
                const nFlagged = nScore >= NSFW_THRESHOLD;

                const gClasses = nsfwResult.classes?.filter(c => gLabels.includes(c.label)) || [];
                const gMax = gClasses.reduce((p, c) => (c.score > p.score ? c : p), { score: 0, label: 'safe' });
                const gScore = gMax.score;
                const gFlagged = gScore >= NSFW_THRESHOLD;

                return (
                  <>
                    <ScoreCard
                      label="NSFW / Nudity"
                      score={nScore}
                      isFlagged={nFlagged}
                      status={nFlagged ? nMax.label : 'Safe'}
                      classes={nClasses}
                    />
                    <ScoreCard
                      label="Violence / Gore"
                      score={gScore}
                      isFlagged={gFlagged}
                      status={gFlagged ? gMax.label : 'Safe'}
                      classes={gClasses}
                    />
                  </>
                );
              })()}
              {deepfakeResult && (
                <ScoreCard
                  label="Deepfake"
                  score={deepfakeResult.score}
                  isFlagged={!!deepfakeResult.isDeepfake || (deepfakeResult.score ?? 0) >= DEEPFAKE_THRESHOLD}
                  status={deepfakeResult.isDeepfake ? 'Suspected' : 'Authentic'}
                />
              )}
              {aiGenResult && (
                <ScoreCard
                  label="AI Generated"
                  score={aiGenResult.score}
                  isFlagged={!!aiGenResult.isAiGenerated || (aiGenResult.score ?? 0) >= AIGEN_THRESHOLD}
                  status={aiGenResult.isAiGenerated ? 'Detected' : 'Real Image'}
                />
              )}
            </div>
          )}
        </>
      )}
    </form>
  );
}

export default ImageUpload;
