import React, { useState } from 'react';
import './index.css';
import './App.css';
import HumanBodyMap from './components/HumanBodyMap';
import DrAIChatbot from './components/DrAIChatbot';
import VisualDiagnosisPanel from './components/VisualDiagnosisPanel';
import IntakeForm from './components/IntakeForm';

function App() {
  const [sessionData, setSessionData]       = useState(null);
  const [selectedBodyPart, setSelectedBodyPart] = useState(null);
  const [step, setStep]                     = useState(0);
  const [imageSrc, setImageSrc]             = useState(null);
  const [diagnosisData, setDiagnosisData]   = useState(null);
  const [loading, setLoading]               = useState(false);
  const [isChatOpen, setIsChatOpen]         = useState(false);

  const handleIntakeSubmit = async (data) => {
    setSessionData(data);
    setImageSrc(data.imageUrl);
    setLoading(true);
    setStep(1);

    try {
      const response = await fetch('http://localhost:5000/api/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bodyPart: null, gender: data.gender, complaint: data.complaintText })
      });
      const resData = await response.json();
      setDiagnosisData({
        features: resData.features,
        conditions: resData.conditions,
        visualImageUrl: resData.visualImageUrl
      });
      setStep(2);
    } catch (err) {
      console.error(err);
      setDiagnosisData({ features: ['Error'], conditions: [] });
    } finally {
      setLoading(false);
    }
  };

  const handleBodyPartSelect = async (partId) => {
    if (step < 2) return;
    setSelectedBodyPart(partId);
    setLoading(true);
    setStep(3);

    try {
      const response = await fetch('http://localhost:5000/api/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bodyPart: partId, gender: sessionData?.gender || 'male' })
      });
      const resData = await response.json();
      setDiagnosisData({
        features: resData.features,
        conditions: resData.conditions,
        visualImageUrl: resData.visualImageUrl
      });
      setStep(4);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMultiDiagnosis = (data) => {
    setMultiDiagnosis(data);
    // Inject into diagnosisData so left panel shows the combined result
    setDiagnosisData(prev => ({
      ...prev,
      features: [{ name: 'Combined Analysis', meaning: data.explanation }],
      conditions: [{ name: data.condition, probability: data.probability, explanation: data.explanation }],
    }));
  };

  const currentGender = sessionData?.gender || 'male';

  return (
    <div className="app-container">

      {step === 0 && <IntakeForm onSubmit={handleIntakeSubmit} />}

      {/* ── Header ── */}
      <header className="glass-panel header animate-fade-in">
        <div className="header-flex">
          <div>
            <h1>Dr. AI <span className="glow-text text-primary">Healthcare Assistant</span></h1>
            <p className="subtitle text-muted">Advanced Visual Diagnostics & Analysis</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {sessionData && (
              <div className="status-badge glow-box">
                Patient: {sessionData.name} ({sessionData.age}, {sessionData.gender.toUpperCase()})
              </div>
            )}
            <button
              className="chat-toggle-btn btn btn-primary"
              onClick={() => setIsChatOpen(!isChatOpen)}
            >
              {isChatOpen ? '✕ Close Chat' : '💬 Consult Dr. AI'}
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Layout ── */}
      {/* Left: text findings  |  Right: 3D model + image (unified) */}
      <main className="main-layout dashboard-overhaul">

        {/* LEFT — Diagnosis findings text */}
        <section className="diagnosis-sidebar glass-panel animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="panel-header" style={{ marginBottom: '1rem' }}>
            <h2>Diagnostic Findings</h2>
            {selectedBodyPart && (
              <span style={{
                fontSize:'0.78rem', color:'var(--primary-color)',
                background:'rgba(16,185,129,0.12)', padding:'2px 10px',
                borderRadius:12, marginLeft:8, fontWeight:600
              }}>
                📍 {selectedBodyPart.replace('_', ' ').toUpperCase()}
              </span>
            )}
          </div>
          <div className="diagnosis-content" style={{ overflowY: 'auto', flex: 1 }}>
            <VisualDiagnosisPanel
              imageSrc={imageSrc}
              diagnosisData={diagnosisData}
              loading={loading}
            />
          </div>
        </section>

        {/* RIGHT — 3D model + medical image in ONE unified panel */}
        <section className="model-workspace animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="body-map-panel glass-panel" style={{ height: '100%', padding: 0, overflow: 'hidden' }}>
            <HumanBodyMap
              gender={currentGender}
              onBodyPartSelect={handleBodyPartSelect}
              onMultiDiagnosis={handleMultiDiagnosis}
              diagnosisName={diagnosisData?.conditions?.[0]?.name}
              diagnosisImageUrl={diagnosisData?.visualImageUrl}
            />
          </div>
        </section>

      </main>

      {/* ── Floating DeepSeek Chat Modal ── */}
      {isChatOpen && (
        <div className="chat-modal animate-fade-in">
          <div className="chat-modal-header">
            <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <span style={{ fontSize:'1.2rem' }}>🤖</span>
              <h3>Dr. AI — Medical Consultant</h3>
            </div>
            <button className="close-btn" onClick={() => setIsChatOpen(false)}>×</button>
          </div>
          <div className="chat-modal-body">
            <DrAIChatbot patientContext={sessionData} />
          </div>
        </div>
      )}

      <style>{`
        .dashboard-overhaul {
          grid-template-columns: 480px 1fr !important;
        }

        .diagnosis-sidebar {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          height: 100%;
          overflow: hidden;
        }

        .model-workspace {
          height: 100%;
          position: relative;
        }

        .btn-primary {
          background: var(--primary-color);
          color: #000;
          font-weight: 700;
          border-radius: 24px;
          padding: 0.55rem 1.4rem;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 0 14px var(--primary-glow);
        }
        .btn-primary:hover {
          background: var(--secondary-color);
          box-shadow: 0 0 22px var(--primary-glow);
          transform: translateY(-1px);
        }

        .chat-modal {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          width: 420px;
          height: 580px;
          background: var(--bg-dark);
          border: 1px solid rgba(16,185,129,0.3);
          border-radius: 18px;
          box-shadow: 0 12px 48px rgba(0,0,0,0.6), 0 0 24px rgba(16,185,129,0.15);
          z-index: 2000;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .chat-modal-header {
          background: rgba(16,185,129,0.08);
          padding: 1rem 1.2rem;
          border-bottom: 1px solid rgba(16,185,129,0.15);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .chat-modal-header h3 {
          font-size: 1rem;
          margin: 0;
          color: var(--primary-color);
        }

        .close-btn {
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 1.6rem;
          cursor: pointer;
          line-height: 1;
          transition: color 0.2s;
        }
        .close-btn:hover { color: var(--danger-color); }

        .chat-modal-body {
          flex: 1;
          padding: 1rem;
          min-height: 0;
        }

        .visualization-container {
          grid-template-columns: 1fr !important;
        }
        .generated-image-card {
          height: 280px !important;
        }
      `}</style>
    </div>
  );
}

export default App;
