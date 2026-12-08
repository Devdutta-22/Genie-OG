import React from 'react';
import { ShieldIcon, LogoutIcon, WalletIcon } from './Icons.jsx';
import Lanyard from './Lanyard.jsx';

export function ProfileEarningsSection({
  user,
  wallet,
  completedTasks,
  postedTasks,
  onAddCredit,
  onLogout
}) {
  const totalEarned = completedTasks.reduce(
    (sum, t) => sum + Math.round(t.amount * 0.85),
    0
  );

  return (
    <section className="section-stack">
      <div className="profile-grid">
        {/* Student Profile + Uploaded ID Card */}
        <div className="panel-card profile-card">
        <div className="profile-top">
          <div className="avatar-circle">{user.name.charAt(0).toUpperCase()}</div>
          <div className="profile-info">
            <div className="profile-name-row">
              <h2>{user.name}</h2>
              <span className="verified-badge">
                <ShieldIcon size={13} />
                <span>Verified</span>
              </span>
            </div>
            <p className="profile-meta">{user.email}</p>
            <p className="profile-meta">
              ID: <strong>{user.rollNumber}</strong> · {user.campus}
            </p>
          </div>
        </div>

        {user.idCardImage && (
          <div className="profile-id-box">
            <div className="profile-id-header">
              <span className="profile-id-label">3D Student ID Badge</span>
              <span className="lanyard-hint">Drag to swing · Tap to flip</span>
            </div>
            <div className="lanyard-stage">
              <Lanyard
                frontImage={user.idCardImage}
                backImage={user.idCardImage}
                imageFit="cover"
                cardColor="#ffffff"
                orientation="portrait"
                finish="glossy"
                cornerRadius={0.3}
                size={0.62}
                anchor="center"
                strapLength={0.48}
                strapColor="#2563EB"
                strapWidth={0.65}
                metal="silver"
                gravity={1}
                damping={0.5}
                elasticity={0.5}
                breeze={0.45}
                interactive
                intro
              />
            </div>
          </div>
        )}

        <button type="button" className="btn-outline full-width logout-btn" onClick={onLogout}>
          <LogoutIcon size={15} />
          <span>Sign Out / Switch Student</span>
        </button>
      </div>

      {/* Earnings & Wallet Card */}
      <div className="wallet-card">
        <div className="wallet-top-row">
          <span className="eyebrow">WALLET &amp; EARNINGS</span>
          <WalletIcon size={18} />
        </div>

        <div className="wallet-balance">₹{wallet}</div>

        <div className="stats-grid">
          <div className="stat-box">
            <span>Total Earned</span>
            <strong>₹{totalEarned}</strong>
          </div>
          <div className="stat-box">
            <span>Gigs Done</span>
            <strong>{completedTasks.length}</strong>
          </div>
          <div className="stat-box">
            <span>Tasks Posted</span>
            <strong>{postedTasks.length}</strong>
          </div>
        </div>

        <button type="button" className="btn-primary full-width" onClick={onAddCredit}>
          + Add ₹100 Demo Credit
        </button>
      </div>
      </div>

      {/* Earnings History */}
      <div className="task-list">
        <h3 className="section-title">Earnings History ({completedTasks.length})</h3>
        {completedTasks.length === 0 ? (
          <div className="empty-state">
            Complete a gig in Available Gigs to see your earnings here.
          </div>
        ) : (
          completedTasks.map((task) => (
            <div key={task.id} className="history-row">
              <div>
                <div className="history-title">{task.title}</div>
                <div className="history-sub">
                  {task.pickup} → {task.dropoff}
                </div>
              </div>
              <strong className="earn-text">+₹{Math.round(task.amount * 0.85)}</strong>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
