import React, { useState } from 'react';
import ImageUpload from './ImageUpload';

const IntakeForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'male',
    complaintText: '',
    image: null,
    imageUrl: null
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="intake-overlay animate-fade-in">
      <div className="intake-card glass-panel">
        <h2 className="text-primary glow-text" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          Welcome to Dr. AI
        </h2>
        <p className="text-muted text-small" style={{ textAlign: 'center', marginBottom: '2rem' }}>
          Please provide some preliminary details so we can tailor your diagnostic experience.
        </p>

        <form onSubmit={handleSubmit} className="intake-form">
          <div className="form-row">
            <div className="form-group">
              <label>Name</label>
              <input 
                type="text" 
                required 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
                placeholder="John Doe" 
              />
            </div>
            <div className="form-group" style={{ maxWidth: '100px' }}>
              <label>Age</label>
              <input 
                type="number" 
                required 
                value={formData.age} 
                onChange={e => setFormData({...formData, age: e.target.value})} 
                placeholder="30" 
              />
            </div>
            <div className="form-group">
              <label>Biological Gender</label>
              <select 
                value={formData.gender} 
                onChange={e => setFormData({...formData, gender: e.target.value})}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          <div className="form-group mt-3">
            <label>What brings you here today?</label>
            <textarea 
              rows="3" 
              value={formData.complaintText} 
              onChange={e => setFormData({...formData, complaintText: e.target.value})}
              placeholder="Describe your symptoms (e.g. Sharp pain in the lower abdomen for 2 days)..." 
            />
          </div>

          <div className="section-divider">
            <span>OR</span>
          </div>

          <div className="form-group upload-section">
            <label>Upload an image of the affected area (Optional)</label>
            <ImageUpload onImageSelected={(file, url) => setFormData({...formData, image: file, imageUrl: url})} />
          </div>

          <button type="submit" className="btn btn-primary submit-btn">Start Diagnosis</button>
        </form>
      </div>

      <style>{`
        .intake-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0,0,0,0.8);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 2rem;
        }

        .intake-card {
          width: 100%;
          max-width: 600px;
          padding: 2.5rem;
          background: var(--bg-dark);
          border: 1px solid var(--primary-glow);
          box-shadow: 0 10px 40px rgba(0,0,0,0.5), 0 0 20px var(--primary-glow);
        }

        .form-row {
          display: flex;
          gap: 1.5rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex: 1;
        }

        .form-group label {
          font-size: 0.9rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        .form-group input, .form-group select, .form-group textarea {
          background: rgba(0,0,0,0.3);
          border: 1px solid var(--glass-border);
          padding: 0.8rem 1rem;
          border-radius: 8px;
          color: white;
          font-size: 1rem;
          outline: none;
          transition: border-color 0.2s;
        }

        .form-group input:focus, .form-group select:focus, .form-group textarea:focus {
          border-color: var(--primary-color);
        }

        .section-divider {
          display: flex;
          align-items: center;
          margin: 1.5rem 0;
          color: var(--text-muted);
          font-size: 0.8rem;
          font-weight: 600;
        }

        .section-divider::before, .section-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: var(--glass-border);
          margin: 0 1rem;
        }

        .upload-section .upload-area {
          padding: 1rem;
        }

        .submit-btn {
          width: 100%;
          padding: 1rem;
          font-size: 1.1rem;
          margin-top: 2rem;
          border-radius: 8px;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 700;
        }
      `}</style>
    </div>
  );
};

export default IntakeForm;
