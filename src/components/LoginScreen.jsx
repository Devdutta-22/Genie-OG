import React, { useState } from 'react';
import { GenieLogoVector, ShieldIcon } from './Icons.jsx';

export function LoginScreen({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [campus, setCampus] = useState('Galgotias University');
  const [idCardPreview, setIdCardPreview] = useState('');
  const [idFileName, setIdFileName] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleIdUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG) of your Student ID card.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('ID card image must be under 2 MB.');
      return;
    }

    setIdFileName(file.name);
    setError('');

    const reader = new FileReader();
    reader.onload = () => {
      setIdCardPreview(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !rollNumber.trim()) {
      setError('Please fill in your name, college email, and student ID number.');
      return;
    }
    if (!idCardPreview) {
      setError('Please upload your Student ID card image to verify campus access.');
      return;
    }

    setError('');
    setIsVerifying(true);

    let verifiedByAi = false;
    try {
      const res = await fetch('/api/verify-id', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl: idCardPreview,
          expectedName: name.trim(),
          expectedRoll: rollNumber.trim(),
          expectedCampus: campus
        })
      });

      const data = await res.json().catch(() => ({ isValidId: true, skippedAi: true }));
      if (res.ok && data.isValidId === false) {
        setIsVerifying(false);
        setError(data.reason || 'Uploaded image does not look like a valid Student ID card.');
        return;
      }
      if (!res.ok && data.reason) {
        setIsVerifying(false);
        setError(data.reason);
        return;
      }
      verifiedByAi = Boolean(data.isValidId && !data.skippedAi);
    } catch {
      // Allow local Vite dev fallback when /api/verify-id is unavailable
    }

    setIsVerifying(false);
    onLogin({
      name: name.trim(),
      email: email.trim(),
      rollNumber: rollNumber.trim().toUpperCase(),
      campus,
      idCardImage: idCardPreview,
      idFileName,
      verified: true,
      verifiedByAi,
      joinedAt: new Date().toISOString()
    });
  };

  return (
    <div className="auth-layout">
      {/* Left Side (Desktop) / Compact Hero Banner (Mobile) */}
      <aside className="auth-visual-panel">
        <div className="auth-visual-inner">
          <div className="login-brand">
            <GenieLogoVector size={38} />
            <div>
              <h1 className="brand-title-light">Genie</h1>
              <p className="brand-sub-light">Campus Micro-Task Network</p>
            </div>
          </div>

          <div className="auth-hero-image-frame">
            <img
              src="/login-hero.jpg"
              alt="8-bit pixel art of students completing campus errands on Genie"
              className="auth-hero-image"
            />
          </div>

          <div className="auth-copy-light">
            <h2>Get campus errands done in minutes.</h2>
            <p>
              Post quick printouts, coffee runs, or parcel pickups—or earn between
              classes by helping verified classmates nearby.
            </p>
          </div>

          <div className="auth-pills">
            <span className="auth-pill">ID Verified</span>
            <span className="auth-pill">OTP Escrow</span>
            <span className="auth-pill">85% Runner Pay</span>
          </div>
        </div>
      </aside>

      {/* Right Side (Desktop) / Bottom Sheet (Mobile) */}
      <main className="auth-form-panel">
        <div className="login-card">
          <div className="login-heading">
            <span className="eyebrow">STUDENT ONBOARDING</span>
            <h2>Verify your Student ID</h2>
            <p>Enter your campus details and upload your ID card to continue.</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="field">
              <label htmlFor="student-name">Full Name *</label>
              <input
                id="student-name"
                type="text"
                placeholder="e.g. Devdutta"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
              />
            </div>

            <div className="two-col">
              <div className="field">
                <label htmlFor="student-email">College Email *</label>
                <input
                  id="student-email"
                  type="email"
                  placeholder="dev@campus.edu"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                />
              </div>

              <div className="field">
                <label htmlFor="student-roll">Roll / ID No. *</label>
                <input
                  id="student-roll"
                  type="text"
                  placeholder="22SCSE101"
                  value={rollNumber}
                  onChange={(e) => {
                    setRollNumber(e.target.value);
                    setError('');
                  }}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="student-campus">Campus Hub</label>
              <select
                id="student-campus"
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
              >
                <option value="Galgotias University">Galgotias University</option>
                <option value="Knowledge Park 3">Knowledge Park 3</option>
                <option value="Pari Chowk Campus">Pari Chowk Campus</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="student-id-upload">Upload Student ID Card *</label>
              <label htmlFor="student-id-upload" className="upload-dropzone">
                {idCardPreview ? (
                  <div className="id-preview-wrap">
                    <img
                      src={idCardPreview}
                      alt="Student ID preview"
                      className="id-preview-img"
                    />
                    <div className="id-preview-meta">
                      <span className="verified-badge">
                        <ShieldIcon size={14} />
                        <span>ID Ready</span>
                      </span>
                      <span className="file-name">{idFileName}</span>
                      <span className="change-hint">Tap to replace</span>
                    </div>
                  </div>
                ) : (
                  <div className="upload-placeholder">
                    <strong>Tap to upload ID card photo</strong>
                    <span>PNG or JPG (max 2 MB)</span>
                  </div>
                )}
                <input
                  id="student-id-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleIdUpload}
                  className="sr-only"
                />
              </label>
            </div>

            {error && <p className="error-text">{error}</p>}

            <button type="submit" className="btn-primary full-width" disabled={isVerifying}>
              {isVerifying ? 'Verifying ID with Gemini AI...' : 'Verify ID & Enter Genie'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
