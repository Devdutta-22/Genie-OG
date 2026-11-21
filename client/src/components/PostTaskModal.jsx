import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { launchOfficialRazorpayCheckout } from '../services/razorpay.js';
import {
  X,
  Clock,
  MapPin,
  Navigation,
  ArrowRight,
  ArrowLeft,
  Lock,
  Coffee,
  Printer,
  Package,
  BookOpen,
  Zap,
  Coins,
  ShieldCheck
} from 'lucide-react';

const SYMBOL_PRESETS = [
  { iconType: 'print', icon: Printer, label: 'Print & Xerox', title: 'Print 24-page lab record with colour cover', pickup: 'Campus Library Xerox', dropoff: 'CSE Block Lab 2', amount: '60', time: '45' },
  { iconType: 'coffee', icon: Coffee, label: 'Food run', title: '2 cold coffees + maggi from canteen', pickup: 'Central Canteen', dropoff: 'Hostel C, Room 214', amount: '40', time: '30' },
  { iconType: 'notes', icon: BookOpen, label: 'Borrow', title: 'Need a scientific calculator (fx-991) for exam', pickup: 'Mechanical Block (LH-4)', dropoff: 'Girls Hostel A', amount: '25', time: '60' },
  { iconType: 'parcel', icon: Package, label: 'Deliver', title: 'Pick up Amazon parcel from main gate security', pickup: 'Main Gate Security Desk', dropoff: 'Hostel Block A', amount: '50', time: '120' },
  { iconType: 'zap', icon: Zap, label: 'Custom', title: 'Quick campus errand / help needed', pickup: 'Campus Quad', dropoff: 'Hostel B', amount: '50', time: '30' }
];

const TIME_LIMIT_OPTIONS = [
  { label: '15 mins', val: '15', sub: 'Urgent rush', icon: '⚡' },
  { label: '30 mins', val: '30', sub: 'Quick errand', icon: '⚡' },
  { label: '45 mins', val: '45', sub: 'Before class', icon: '⏱' },
  { label: '1 hour', val: '60', sub: 'Standard', icon: '⏱' },
  { label: '1.5 hrs', val: '90', sub: 'After lunch', icon: '⏱' },
  { label: '2 hours', val: '120', sub: 'Flexible', icon: '⏱' },
  { label: '3 hours', val: '180', sub: 'Hostel drop', icon: '📦' },
  { label: '4 hours', val: '240', sub: 'End of day', icon: '🌙' },
  { label: 'Today 6 PM', val: '300', sub: 'Evening gate', icon: '📅' }
];

export function PostTaskModal() {
  const {
    isPostModalOpen,
    setIsPostModalOpen,
    postNewTask,
    postCategoryPreset,
    currentUser,
    showToast
  } = useApp();

  const [step, setStep] = useState(1);
  const [selectedPreset, setSelectedPreset] = useState(SYMBOL_PRESETS[0]);
  const [title, setTitle] = useState(SYMBOL_PRESETS[0].title);
  const [pickup, setPickup] = useState(SYMBOL_PRESETS[0].pickup);
  const [dropoff, setDropoff] = useState(SYMBOL_PRESETS[0].dropoff);
  const [amount, setAmount] = useState(SYMBOL_PRESETS[0].amount);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState('45');
  const [isProcessing, setIsProcessing] = useState(false);

  // Auto-sync preset when opened from hero action chips
  useEffect(() => {
    if (isPostModalOpen && postCategoryPreset) {
      const match = SYMBOL_PRESETS.find(
        (p) =>
          p.label.toLowerCase().includes(postCategoryPreset.toLowerCase()) ||
          p.iconType.toLowerCase().includes(postCategoryPreset.toLowerCase())
      );
      if (match) {
        setSelectedPreset(match);
        setTitle(match.title);
        setPickup(match.pickup);
        setDropoff(match.dropoff);
        setAmount(match.amount);
        setTimeLimitMinutes(match.time);
      }
    }
  }, [postCategoryPreset, isPostModalOpen]);

  if (!isPostModalOpen) return null;

  const numAmount = parseFloat(amount) || 50;
  const platformFee = Math.round(numAmount * 0.15);
  const helperGets = numAmount - platformFee;

  const handleSelectPreset = (p) => {
    setSelectedPreset(p);
    setTitle(p.title);
    setPickup(p.pickup);
    setDropoff(p.dropoff);
    setAmount(p.amount);
    setTimeLimitMinutes(p.time);
  };

  const handlePayAndPost = async () => {
    if (!title.trim() || !pickup.trim() || !dropoff.trim()) {
      showToast('Please fill in task title and locations.', 'error');
      return;
    }

    setIsProcessing(true);
    showToast('Opening Razorpay Escrow...', 'info');

    try {
      await launchOfficialRazorpayCheckout({
        amount: numAmount,
        taskId: `task_${Date.now()}`,
        taskTitle: title,
        timeLimitMinutes: parseInt(timeLimitMinutes, 10) || 45,
        userEmail: 'student@campus.edu',
        userName: currentUser.name,
        onSuccess: (paymentResult) => {
          setIsProcessing(false);
          postNewTask({
            title,
            category: selectedPreset.label,
            pickup,
            dropoff,
            totalAmount: numAmount,
            timeLimitMinutes: parseInt(timeLimitMinutes, 10) || 45,
            paymentId: paymentResult.paymentId
          });
        },
        onFailure: (errMsg) => {
          setIsProcessing(false);
          showToast(errMsg || 'Payment cancelled.', 'error');
        }
      });
    } catch (err) {
      console.warn('Razorpay test notice:', err.message);
      setIsProcessing(false);
      // Fallback demo post if browser popup blocked
      postNewTask({
        title,
        category: selectedPreset.label,
        pickup,
        dropoff,
        totalAmount: numAmount,
        timeLimitMinutes: parseInt(timeLimitMinutes, 10) || 45
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs select-none">
      <div className="w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-[24px] shadow-2xl border-[2.5px] border-black max-h-[92vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200">
        {/* Top Header */}
        <div className="flex items-center justify-between p-4 border-b-2 border-black bg-[#0e0f14] text-white">
          <div>
            <div className="text-[10px] font-black tracking-wider text-[#b8f900] uppercase">
              GENIE • POST ERRAND
            </div>
            <h3 className="font-black text-white text-base">
              {step === 1 ? '1. What do you need done?' : '2. Time & Payment'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsPostModalOpen(false)}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 overflow-y-auto space-y-3.5">
          {step === 1 ? (
            <>
              {/* Presets Row */}
              <div>
                <label className="block text-xs font-black text-black mb-1.5">
                  Choose task type:
                </label>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {SYMBOL_PRESETS.map((p) => {
                    const Icon = p.icon;
                    const isSelected = selectedPreset.label === p.label;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => handleSelectPreset(p)}
                        className={`flex flex-col items-center gap-1.5 p-2 rounded-2xl border-2 transition-all cursor-pointer min-w-[76px] shrink-0 ${
                          isSelected
                            ? 'bg-[#b8f900] border-black shadow-xs scale-105'
                            : 'bg-white border-slate-200 hover:border-black'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                            isSelected ? 'bg-black text-[#b8f900]' : 'bg-slate-100 text-black'
                          }`}
                        >
                          <Icon className="w-4 h-4 stroke-[2.4]" />
                        </div>
                        <span className="text-[10px] font-black text-black whitespace-nowrap">
                          {p.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Task Title */}
              <div>
                <label className="block text-xs font-black text-black mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Print 24-page lab record before viva"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-black rounded-xl px-3 py-2 text-xs font-bold text-black outline-none focus:bg-white focus:ring-2 focus:ring-[#b8f900]"
                />
              </div>

              {/* Locations */}
              <div className="space-y-2">
                <div>
                  <label className="block text-xs font-black text-black mb-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#ff2a8d] stroke-[2.4]" />
                    <span>Pick up from *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Campus Library Xerox"
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    className="w-full bg-slate-50 border-2 border-black rounded-xl px-3 py-2 text-xs font-bold text-black outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-black mb-1 flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-emerald-600 stroke-[2.4]" />
                    <span>Deliver to *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CSE Block Lab 2"
                    value={dropoff}
                    onChange={(e) => setDropoff(e.target.value)}
                    className="w-full bg-slate-50 border-2 border-black rounded-xl px-3 py-2 text-xs font-bold text-black outline-none focus:bg-white"
                  />
                </div>
              </div>

              {/* Next button */}
              <button
                type="button"
                disabled={!title.trim() || !pickup.trim() || !dropoff.trim()}
                onClick={() => setStep(2)}
                className="w-full bg-[#b8f900] hover:bg-[#a8e600] text-black border-2 border-black rounded-full py-2.5 text-xs font-black flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50 mt-2 cursor-pointer transition-transform active:scale-95"
              >
                <span>NEXT: TIME LIMIT &amp; PRICE</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
            </>
          ) : (
            <>
              {/* Step 2: Time Limit — HORIZONTAL SCROLL SELECTOR */}
              <div className="bg-slate-50 border-2 border-black rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-black flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#ff2a8d] stroke-[2.4]" />
                    <span>How fast do you need it?</span>
                  </label>
                  <span className="text-[10px] font-black text-slate-500">
                    Scroll horizontally ➔
                  </span>
                </div>

                {/* Horizontal Scroll Options */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-0.5">
                  {TIME_LIMIT_OPTIONS.map((t) => {
                    const isSelected = timeLimitMinutes === t.val;
                    return (
                      <button
                        key={t.val}
                        type="button"
                        onClick={() => setTimeLimitMinutes(t.val)}
                        className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl border-2 transition-all cursor-pointer shrink-0 min-w-[82px] shadow-xs ${
                          isSelected
                            ? 'bg-[#b8f900] text-black border-black font-black scale-105 shadow-sm'
                            : 'bg-white text-slate-800 border-slate-300 hover:border-black font-bold'
                        }`}
                      >
                        <span className="text-xs font-black flex items-center gap-1 whitespace-nowrap">
                          <span>{t.icon}</span>
                          <span>{t.label}</span>
                        </span>
                        <span className="text-[9px] font-semibold opacity-80 mt-0.5 whitespace-nowrap">
                          {t.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-start gap-1.5 text-[10px] text-slate-700 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Auto-Refund:</strong> 100% money back if helper doesn't deliver within {timeLimitMinutes} mins.
                  </span>
                </div>
              </div>

              {/* Amount to Pay */}
              <div className="bg-slate-50 border-2 border-black rounded-2xl p-3 space-y-2.5">
                <label className="block text-xs font-black text-black flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-[#ff2a8d] stroke-[2.4]" />
                  <span>How much will you pay helper?</span>
                </label>

                {/* Preset Amount buttons */}
                <div className="grid grid-cols-4 gap-1.5">
                  {['25', '40', '50', '60'].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAmount(amt)}
                      className={`py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer border-2 ${
                        amount === amt
                          ? 'bg-black text-[#b8f900] border-black shadow-xs'
                          : 'bg-white text-slate-900 border-slate-300 hover:border-black'
                      }`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-black text-black text-xs">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="20"
                    step="5"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-white border-2 border-black rounded-xl pl-7 pr-3 py-1.5 text-sm font-black text-black outline-none focus:ring-2 focus:ring-[#b8f900]"
                  />
                </div>

                {/* Clear Money Breakdown */}
                <div className="bg-white rounded-xl p-2.5 border-2 border-slate-200 text-xs space-y-1">
                  <div className="flex justify-between text-slate-700 text-[11px] font-bold">
                    <span>Task Total:</span>
                    <span className="font-black text-black">₹{numAmount}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[10px]">
                    <span>Platform fee (15%):</span>
                    <span>-₹{platformFee}</span>
                  </div>
                  <div className="border-t border-dashed border-slate-200 pt-1 flex justify-between font-black text-emerald-700 text-xs">
                    <span>Helper Receives:</span>
                    <span>₹{helperGets}</span>
                  </div>
                </div>
              </div>

              {/* Bottom buttons */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center gap-1 border-2 border-slate-300 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handlePayAndPost}
                  className="flex-1 bg-[#b8f900] hover:bg-[#a8e600] text-black border-2 border-black rounded-full py-2.5 text-xs font-black flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-transform active:scale-95"
                >
                  <Lock className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>{isProcessing ? 'Processing...' : `LOCK ₹${numAmount} & POST`}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default PostTaskModal;