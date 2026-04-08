import React, { useState } from 'react';

const ImageUpload = ({ onImageSelected }) => {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    const url = URL.createObjectURL(file);
    setPreview(url);
    if (onImageSelected) {
      onImageSelected(file, url);
    }
  };

  return (
    <div 
      className={`upload-area ${dragActive ? 'drag-active' : ''}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      {preview ? (
        <div className="preview-container">
          <img src={preview} alt="Upload preview" className="preview-image" />
          <button className="btn btn-secondary" onClick={() => setPreview(null)}>Remove</button>
        </div>
      ) : (
        <div className="upload-prompt">
          <svg className="upload-icon text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          <p>Drag and drop a photo here, or block to select</p>
          <label className="btn btn-primary" htmlFor="file-upload">Select File</label>
          <input id="file-upload" type="file" style={{display: 'none'}} onChange={handleChange} accept="image/*"/>
        </div>
      )}

      <style>{`
        .upload-area {
          border: 2px dashed var(--glass-border);
          border-radius: 12px;
          padding: 2rem;
          text-align: center;
          transition: all 0.3s ease;
          background: rgba(0,0,0,0.1);
        }
        .upload-area.drag-active {
          border-color: var(--primary-color);
          background: rgba(59, 130, 246, 0.1);
        }
        .upload-prompt {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }
        .upload-icon {
          width: 48px;
          height: 48px;
        }
        .preview-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }
        .preview-image {
          max-width: 100%;
          max-height: 250px;
          border-radius: 8px;
          object-fit: cover;
        }
        .btn {
          padding: 0.5rem 1rem;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
          border: none;
          transition: all 0.2s;
        }
        .btn-primary {
          background: var(--primary-color);
          color: white;
        }
        .btn-primary:hover {
          background: #2563eb;
          box-shadow: 0 0 10px var(--primary-glow);
        }
        .btn-secondary {
          background: rgba(255,255,255,0.1);
          color: white;
        }
      `}</style>
    </div>
  );
};

export default ImageUpload;
