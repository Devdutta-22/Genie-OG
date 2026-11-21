import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { Smartphone, CheckCircle2, Coins } from 'lucide-react';

export function WalletView() {
  const { currentUser, showToast } = useApp();
  const [upiId, setUpiId] = useState('student@oksbi');
  const [withdrawAmt, setWithdrawAmt] = useState('');
  const [isDone, setIsDone] = useState(false);

  const handleWithdraw = (e) => {
    e.preventDefault();
    const val = parseFloat(withdrawAmt);
    if (!val || val <= 0 || val > currentUser.wallet) {
      showToast('Please enter an amount within your balance.', 'error');
      return;
    }

    setIsDone(true);
    setTimeout(() => {
      setIsDone(false);
      setWithdrawAmt('');
      currentUser.wallet -= val;
      showToast(`₹${val} sent to your UPI (${upiId})!`, 'success');
    }, 1200);
  };

  return (
    <div className="space-y-3.5">
      {/* Balance Card (Sleek card with electric blue and lime accents) */}
      <div className="bg-slate-900 text-white rounded-lg p-5 border border-slate-800 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-[#1455e3] text-white flex items-center justify-center">
              <Coins className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                My Gully Earnings
              </span>
              <span className="text-xs font-bold">{currentUser.name}</span>
            </div>
          </div>
          <span className="bg-[#c6f827] text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-md uppercase">
            Instant Payout
          </span>
        </div>

        <div>
          <span className="text-xs text-slate-400 block">Available Balance</span>
          <div className="text-3xl font-black mt-0.5 tracking-tight text-[#c6f827]">
            ₹{currentUser.wallet.toFixed(0)}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800 flex justify-between text-xs text-slate-400">
          <span>Helper Keeps: <strong className="text-white">85%</strong></span>
          <span>Platform Fee: <strong className="text-white">15%</strong></span>
        </div>
      </div>

      {/* Withdraw to UPI Card with Minimal Rounded Corners */}
      <div className="bg-white rounded-lg p-4 border border-slate-200/90 shadow-xs space-y-3">
        <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-[#1455e3] stroke-[2]" />
          <span>Withdraw to UPI (GPay / PhonePe / Paytm)</span>
        </h4>

        <form onSubmit={handleWithdraw} className="space-y-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Your UPI ID:
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5 text-xs font-bold text-slate-900 outline-none focus:border-[#1455e3]"
              placeholder="e.g. mobile@upi"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Amount to withdraw (₹):
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min="10"
                max={currentUser.wallet}
                placeholder="₹ Amount"
                value={withdrawAmt}
                onChange={(e) => setWithdrawAmt(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5 text-xs font-black text-slate-900 outline-none focus:border-[#1455e3]"
              />
              <button
                type="button"
                onClick={() => setWithdrawAmt(currentUser.wallet.toString())}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-md cursor-pointer"
              >
                Max
              </button>
              <button
                type="submit"
                disabled={currentUser.wallet <= 0}
                className="btn-lime px-4 py-1.5 text-xs font-black disabled:opacity-50 cursor-pointer"
              >
                {isDone ? 'Sending...' : 'WITHDRAW'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg p-4 border border-slate-200/90 shadow-xs space-y-2.5">
        <h4 className="font-extrabold text-xs sm:text-sm text-slate-900">Recent Activity</h4>
        <div className="space-y-2 text-xs">
          <div className="p-2.5 bg-slate-50 rounded-md flex items-center justify-between border border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-blue-50 flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1455e3] stroke-[2]" />
              </div>
              <div>
                <div className="font-bold text-slate-900">Delivered Canteen Coffee</div>
                <div className="text-[10px] text-slate-500">Order delivered</div>
              </div>
            </div>
            <div className="text-emerald-600 font-black text-xs sm:text-sm">+₹68</div>
          </div>
          <div className="p-2.5 bg-slate-50 rounded-md flex items-center justify-between border border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-blue-50 flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1455e3] stroke-[2]" />
              </div>
              <div>
                <div className="font-bold text-slate-900">Central Xerox printout</div>
                <div className="text-[10px] text-slate-500">Order delivered</div>
              </div>
            </div>
            <div className="text-emerald-600 font-black text-xs sm:text-sm">+₹102</div>
          </div>
        </div>
      </div>
    </div>
  );
}
