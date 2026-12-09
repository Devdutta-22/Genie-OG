import React, { useState, useEffect } from 'react';
import {
  PrintIcon,
  CoffeeIcon,
  BookIcon,
  PackageIcon,
  ShieldIcon,
  PinIcon
} from './Icons.jsx';
import { launchRazorpayCheckout } from '../services/razorpay.js';
import { getCampusFallbackCoords } from '../data/campusHubs.js';

const CATEGORIES = [
  { id: 'Print', label: 'Print', Icon: PrintIcon },
  { id: 'Food', label: 'Food', Icon: CoffeeIcon },
  { id: 'Borrow', label: 'Borrow', Icon: BookIcon },
  { id: 'Deliver', label: 'Deliver', Icon: PackageIcon }
];

const TIME_CHIPS = ['15 mins', '30 mins', '45 mins', '1 hour', '2 hours', '3 hours'];

export function UploadTaskSection({ onPostTask, userName, userEmail, userCampus, onToast }) {
  const [category, setCategory] = useState('Print');
  const [title, setTitle] = useState('');
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [amount, setAmount] = useState('50');
  const [timeLimit, setTimeLimit] = useState('45 mins');
  const [isPaying, setIsPaying] = useState(false);
  const [showUpiPopup, setShowUpiPopup] = useState(false);

  const [coords, setCoords] = useState(() => getCampusFallbackCoords(userCampus));
  const [gpsStatus, setGpsStatus] = useState('detecting'); // 'detecting' | 'live' | 'fallback'

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('fallback');
      return;
    }
    setGpsStatus('detecting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6))
        });
        setGpsStatus('live');
      },
      () => {
        setCoords(getCampusFallbackCoords(userCampus));
        setGpsStatus('fallback');
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  useEffect(() => {
    detectLocation();
  }, [userCampus]);

  const total = Math.max(10, Number(amount) || 50);
  const fee = Math.round(total * 0.15);
  const runnerGets = total - fee;

  const publishAfterPayment = async (paymentId) => {
    const taskId = `t_${Date.now()}`;
    const ok = await onPostTask({
      id: taskId,
      category,
      title: title.trim(),
      pickup: pickup.trim(),
      dropoff: dropoff.trim(),
      timeLimit,
      amount: total,
      poster: userName,
      status: 'OPEN',
      step: 1,
      paymentId,
      lat: coords.lat,
      lng: coords.lng,
      createdAt: new Date().toISOString()
    });

    if (ok) {
      setTitle('');
      setPickup('');
      setDropoff('');
      setAmount('50');
    }
  };

  const launchDirectUpiApp = (scheme) => {
    const params = new URLSearchParams({
      pa: 'geniecampus@upi',
      pn: 'Genie Campus Escrow',
      am: String(total),
      cu: 'INR',
      tn: `Genie Task: ${title.trim().slice(0, 30)}`
    }).toString();

    window.location.href = `${scheme}?${params}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !pickup.trim() || !dropoff.trim()) return;

    const taskId = `t_${Date.now()}`;
    setIsPaying(true);
    onToast?.('Opening Razorpay Escrow...');

    await launchRazorpayCheckout({
      amount: total,
      taskId,
      taskTitle: title.trim(),
      timeLimit,
      userName,
      userEmail,
      onSuccess: async (payment) => {
        setIsPaying(false);
        await publishAfterPayment(payment.paymentId);
      },
      onFailure: (msg) => {
        setIsPaying(false);
        onToast?.(msg || 'Payment cancelled.');
      }
    });
  };

  return (
    <section className="section-stack">
      <div className="section-header-card">
        <span className="eyebrow">UPLOAD TASK • LIVE GPS + RAZORPAY</span>
        <h2>Post a Campus Errand</h2>
        <p>Your live coordinates are pinned on the Campus Map so nearby runners can find you.</p>
      </div>

      <form onSubmit={handleSubmit} className="panel-card modal-form">
        <div className="field">
          <label>Category</label>
          <div className="category-grid">
            {CATEGORIES.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={`cat-tile ${category === id ? 'cat-tile-active' : ''}`}
                onClick={() => setCategory(id)}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Live GPS Detection Bar */}
        <div className="gps-status-bar">
          <div className="gps-status-info">
            <PinIcon size={15} />
            <span>
              {gpsStatus === 'detecting' && 'Detecting your live location...'}
              {gpsStatus === 'live' && `Live GPS pinned: ${coords.lat}, ${coords.lng}`}
              {gpsStatus === 'fallback' &&
                `${userCampus} pin: ${coords.lat}, ${coords.lng}`}
            </span>
          </div>
          <button type="button" className="btn-lime-sm" onClick={detectLocation}>
            Refresh GPS
          </button>
        </div>

        <div className="field">
          <label htmlFor="upload-title">Task Title *</label>
          <input
            id="upload-title"
            type="text"
            required
            placeholder="e.g. Print 20 pages from Library Xerox"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="two-col">
          <div className="field">
            <label htmlFor="upload-pickup">Pickup Location *</label>
            <input
              id="upload-pickup"
              type="text"
              required
              placeholder="Central Library"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="upload-dropoff">Drop-off Location *</label>
            <input
              id="upload-dropoff"
              type="text"
              required
              placeholder="Hostel B, Room 104"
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
          <label htmlFor="upload-amount">Reward Amount (₹) *</label>
          <input
            id="upload-amount"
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
            <span>Escrow Breakdown</span>
          </div>
          <div className="escrow-row">
            <span>Runner receives (85%)</span>
            <strong>₹{runnerGets}</strong>
          </div>
          <div className="escrow-row muted">
            <span>Platform fee (15%)</span>
            <span>₹{fee}</span>
          </div>
        </div>

        <div className="two-col">
          <button type="submit" className="btn-primary full-width" disabled={isPaying}>
            {isPaying ? 'Opening Razorpay...' : `Pay ₹${total} via Razorpay`}
          </button>
          <button
            type="button"
            className="btn-lime-sm full-width"
            onClick={() => {
              if (!title.trim() || !pickup.trim() || !dropoff.trim()) {
                onToast?.('Please fill in task title and locations first.');
                return;
              }
              setShowUpiPopup(true);
            }}
          >
            Pay via UPI App (PhonePe / GPay)
          </button>
        </div>
      </form>

      {/* Mobile UPI App Intent Popup */}
      {showUpiPopup && (
        <div className="upi-modal-backdrop" onClick={() => setShowUpiPopup(false)}>
          <div className="upi-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="upi-modal-head">
              <div>
                <span className="eyebrow">MOBILE UPI INTENT</span>
                <h3>Choose UPI App · ₹{total}</h3>
              </div>
              <button
                type="button"
                className="chip"
                onClick={() => setShowUpiPopup(false)}
              >
                ✕
              </button>
            </div>

            <p className="upi-modal-note">
              Tap an app below on mobile to open it directly with ₹{total} pre-filled.
            </p>

            <div className="upi-apps-grid">
              <button
                type="button"
                className="upi-app-btn upi-phonepe"
                onClick={() => launchDirectUpiApp('phonepe://pay')}
              >
                PhonePe
              </button>
              <button
                type="button"
                className="upi-app-btn upi-gpay"
                onClick={() => launchDirectUpiApp('tez://upi/pay')}
              >
                Google Pay
              </button>
              <button
                type="button"
                className="upi-app-btn upi-paytm"
                onClick={() => launchDirectUpiApp('paytmmp://pay')}
              >
                Paytm
              </button>
              <button
                type="button"
                className="upi-app-btn"
                onClick={() => launchDirectUpiApp('upi://pay')}
              >
                Any UPI App
              </button>
            </div>

            <button
              type="button"
              className="btn-primary full-width"
              onClick={async () => {
                setShowUpiPopup(false);
                await publishAfterPayment(`upi_intent_${Date.now()}`);
              }}
            >
              I&apos;ve Paid ₹{total} · Post Task Now
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
