import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { Zap, Bell } from 'lucide-react';

export function HeaderNav() {
  const { currentUser, setActiveTab, showToast } = useApp();

  return (
    <header className="w-full flex items-center justify-between py-2.5 px-0.5 select-none">
      {/* Left: Avatar + Hey Aanya + North Campus */}
      <div className="flex items-center gap-2.5">
        <div className="relative">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-10 h-10 rounded-full object-cover border-2 border-black"
          />
          {/* Lime green online indicator dot */}
          <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-[#b8f900] border-2 border-black rounded-full" />
        </div>
        <div className="flex flex-col text-left leading-tight">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
            Hey {currentUser.name} 👋
          </span>
          <span className="text-sm sm:text-base font-black text-black tracking-tight">
            {currentUser.campus}
          </span>
        </div>
      </div>

      {/* Right: Black pill button with lime icon + Black circular notification bell */}
      <div className="flex items-center gap-2">
        {/* Black Pill with Lime Icon & Rupee Balance */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('wallet');
            showToast(`Wallet Balance: ₹${currentUser.wallet}`, 'info');
          }}
          className="flex items-center gap-1.5 bg-[#0e0f14] hover:bg-black text-[#b8f900] px-3.5 py-1.5 rounded-full border-2 border-black font-black text-xs shadow-xs transition-transform active:scale-95 cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5 fill-[#b8f900] stroke-[#b8f900]" />
          <span className="text-white font-extrabold">₹{currentUser.wallet}</span>
        </button>

        {/* Black Circular Bell with Pink Badge */}
        <button
          type="button"
          onClick={() => showToast('No new notifications right now.', 'info')}
          className="relative w-9 h-9 rounded-full bg-[#0e0f14] hover:bg-black border-2 border-black flex items-center justify-center text-white shadow-xs cursor-pointer transition-transform active:scale-95"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4 stroke-[2.2] text-white" />
          {/* Hot pink notification badge dot */}
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#ff2a8d] border border-black rounded-full" />
        </button>
      </div>
    </header>
  );
}

export default HeaderNav;