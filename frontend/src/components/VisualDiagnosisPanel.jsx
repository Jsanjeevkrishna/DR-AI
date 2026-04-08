import React, { useState } from 'react';
import './VisualDiagnosisPanel.css';

const VisualDiagnosisPanel = ({ imageSrc, diagnosisData, loading }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (loading) {
    return (
      <div className="diagnosis-panel loading-state">
        <div className="spinner"></div>
        <p className="glow-text text-primary mt-3">Synthesizing visual diagnosis...</p>
        <p className="text-muted text-small">Extracting features and generating medical model</p>
      </div>
    );
  }

  if (!diagnosisData) {
    return (
      <div className="diagnosis-panel empty-state">
        <p className="text-muted">Awaiting analysis data...</p>
      </div>
    );
  }

  const imageUrl = diagnosisData?.visualImageUrl;

  return (
    <div className="diagnosis-panel results-state animate-fade-in">
      <div className="visualization-container">

        {/* Medical image — click to open fullscreen */}
        <div
          className="generated-image-card glow-box"
          onClick={() => imageUrl && setLightboxOpen(true)}
          style={{ cursor: imageUrl ? 'zoom-in' : 'default', position: 'relative' }}
        >
          {imageUrl ? (
            <>
              <img
                src={imageUrl}
                className="w-full h-full object-cover"
                alt="AI Generated Diagnosis"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {/* "Click to expand" hint */}
              <div style={{
                position: 'absolute', bottom: 6, right: 8,
                background: 'rgba(0,0,0,0.6)', color: '#34d399',
                fontSize: '0.68rem', fontWeight: 600,
                padding: '2px 8px', borderRadius: 8,
                backdropFilter: 'blur(4px)',
                pointerEvents: 'none',
              }}>
                🔍 Click to expand
              </div>
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="heatmap-marker pulse-animation" style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '30px', height: '30px' }}></div>
              <p className="text-primary glow-text" style={{ position: 'absolute', bottom: '20px', fontWeight: 600 }}>
                AI Standardized Organ Model
              </p>
            </div>
          )}
        </div>

        <div className="analysis-sidebar">
          <h3>Observed Problems &amp; Meanings</h3>
          <ul className="feature-list" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            {diagnosisData.features?.map((f, i) => (
              <li key={i} className="feature-item animate-fade-in" style={{ animationDelay: `${0.1 * i}s`, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.8rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', fontWeight: '600', color: '#f8fafc' }}>
                  <span className="dot" style={{ background: '#ef4444', marginRight: '8px' }}></span>
                  {typeof f === 'string' ? f : f.name}
                </div>
                {f.meaning && (
                  <p className="text-muted" style={{ marginLeft: '16px', marginTop: '4px', fontSize: '0.85rem', lineHeight: '1.4' }}>
                    {f.meaning}
                  </p>
                )}
              </li>
            ))}
          </ul>
          <div className="conditions-section">
            <h3 className="section-title">Likely Conditions</h3>
            <div className="conditions-list">
              {diagnosisData?.conditions?.map((cond, index) => (
                <div key={index} className="condition-item">
                  <div className="condition-info">
                    <span className="condition-name">{cond.name}</span>
                    <span className="condition-prob text-primary">{Math.round(cond.probability * 100)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill pulse-animation" style={{ width: `${cond.probability * 100}%` }}></div>
                  </div>
                  {cond.explanation && (
                    <p className="text-muted mt-2" style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                      {cond.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Fullscreen Lightbox ── */}
      {lightboxOpen && imageUrl && (
        <div
          onClick={() => setLightboxOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.92)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'zoom-out',
            backdropFilter: 'blur(6px)',
            animation: 'fadeInLightbox 0.2s ease',
          }}
        >
          {/* Close button */}
          <button
            onClick={() => setLightboxOpen(false)}
            style={{
              position: 'absolute', top: 20, right: 24,
              background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.5)',
              color: '#ef4444', fontSize: '1.4rem', width: 40, height: 40,
              borderRadius: '50%', cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontWeight: 700,
              zIndex: 10000,
            }}
          >×</button>

          {/* Image */}
          <img
            src={imageUrl}
            alt="Medical Diagnosis Fullscreen"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '90vw', maxHeight: '88vh',
              objectFit: 'contain',
              borderRadius: 16,
              boxShadow: '0 0 60px rgba(16,185,129,0.3), 0 24px 64px rgba(0,0,0,0.8)',
              border: '1px solid rgba(16,185,129,0.3)',
            }}
          />

          {/* Caption */}
          <div style={{
            position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
            background: 'rgba(0,0,0,0.7)', color: '#34d399',
            padding: '6px 20px', borderRadius: 20,
            fontSize: '0.82rem', fontWeight: 600,
            border: '1px solid rgba(16,185,129,0.3)',
          }}>
            🩺 AI Medical Reference — Click anywhere to close
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInLightbox {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default VisualDiagnosisPanel;
