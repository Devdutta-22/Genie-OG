import React, { useState } from 'react';
import { ShieldIcon } from './Icons.jsx';

const CATEGORIES = ['Print', 'Food', 'Borrow', 'Deliver'];
const TIME_CHIPS = ['15 mins', '30 mins', '45 mins', '1 hour', '2 hours', '3 hours'];

export function PostModal({ isOpen, onClose, onPost, userName }) {
  const [category, setCategory] = useState('Print');
  const [title, setTitle] = useState('');
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [amount, setAmount] = useState('50');
  const [timeLimit, setTimeLimit] = useState('45 mins');
l
  if (!isOpen) return null;

  const total = Math.max(10, Number(amount) || 50);
  const fee = Math.round(total * 0.15);
  const runnerGets = total - fee;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !pickup.trim() || !dropoff.trim()) return;

    onPost({
      id: `t_${Date.now()}`,
      category,
      title: title.trim(),
      pickup: pickup.trim(),
      dropoff: dropoff.trim(),
      timeLimit,
      amount: total,
      poster: userName,
      status: 'OPEN',
      otp: String(Math.floor(1000 + Math.random() * 9000))
    });

    setTitle('');
    setPickup('');
    setDropoff('');
    setAmount('50');
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow">NEW ERRAND</span>
            <h3>Post a Campus Task</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="field">
            <label>Category</label>
            <div className="chip-row">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${category === cat ? 'chip-active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor="task-title">What do you need?</label>
            <input
              id="task-title"
              type="text"
              required
              placeholder="e.g. Print 12 pages from Library"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="two-col">
            <div className="field">
              <label htmlFor="task-pickup">Pickup</label>
              <input
                id="task-pickup"
                type="text"
                required
                placeholder="Central Library"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="task-dropoff">Drop-off</label>
              <input
                id="task-dropoff"
                type="text"
                required
                placeholder="Hostel B"
                value={dropoff}
                onChange={(e) => setDropoff(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label>Time Limit</label>
            <div className="chip-scroll">
              {TIME_CHIPS.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`chip ${timeLimit === t ? 'chip-active' : ''}`}
                  onClick={() => setTimeLimit(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor="task-amount">Reward (₹)</label>
            <input
              id="task-amount"
              type="number"
              min="10"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div className="escrow-box">
            <div className="escrow-title">
              <ShieldIcon size={16} />
              <span>Escrow Summary</span>
            </div>
            <div className="escrow-row">
              <span>Runner gets (85%)</span>
              <strong>₹{runnerGets}</strong>
            </div>
            <div className="escrow-row muted">
              <span>Platform fee (15%)</span>
              <span>₹{fee}</span>
            </div>
          </div>

          <button type="submit" className="btn-primary full-width">
            Lock ₹{total} &amp; Post Task
          </button>
        </form>
      </div>
    </div>
  );
}
