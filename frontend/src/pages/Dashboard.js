import React, { useState } from 'react';
import { LayoutDashboard, Terminal, ScanEye } from 'lucide-react';
import PostForm from '../components/PostForm';
import ImageUpload from '../components/ImageUpload';

const TABS = [
  { id: 'text',  label: 'Text Analysis',  icon: Terminal },
  { id: 'image', label: 'Image Scan',     icon: ScanEye },
];

function Dashboard() {
  const [activeTab, setActiveTab] = useState('text');

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-header-icon">
          <LayoutDashboard size={22} />
        </div>
        <div className="page-header-text">
          <h2>User Dashboard</h2>
          <div className="page-header-sub">Submit content for AI-powered moderation analysis</div>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="tab-group">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`tab-btn${activeTab === id ? ' active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Panel */}
      <div className="cyber-card">
        {activeTab === 'text' && (
          <>
            <div className="cyber-card-header">
              <Terminal size={16} style={{ color: 'var(--cyber-cyan)' }} />
              <span className="cyber-card-title">Text Moderation Engine</span>
              <span className="badge badge-green" style={{ marginLeft: 'auto' }}>
                <span className="badge-dot" />
                Active
              </span>
            </div>
            <PostForm />
          </>
        )}

        {activeTab === 'image' && (
          <>
            <div className="cyber-card-header">
              <ScanEye size={16} style={{ color: 'var(--cyber-cyan)' }} />
              <span className="cyber-card-title">Image Analysis Engine</span>
              <span className="badge badge-green" style={{ marginLeft: 'auto' }}>
                <span className="badge-dot" />
                Active
              </span>
            </div>
            <ImageUpload />
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
