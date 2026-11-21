import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { Printer } from 'lucide-react';

export function LiveTaskCard() {
  const { liveTask } = useApp();

  return (
    <div className="relative w-full bg-[#4f46e5] rounded-[24px] border-[2.5px] border-black p-4 text-white shadow-sm overflow-hidden select-none space-y-3.5">
      {/* Top-Right Pink Accent Blur (from the design) */}
      <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-[#ff2a8d]/45 blur-2xl pointer-events-none" />

      {/* Top Row: ● LIVE · YOUR TASK & ETA */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase border border-white/20">
          <span className="w-2 h-2 rounded-full bg-[#b8f900] animate-pulse" />
          <span>LIVE · YOUR TASK</span>
        </div>
        <span className="text-xs font-black text-white tracking-wide">
          ETA {liveTask.eta}
        </span>
      </div>

      {/* Middle Row: White Squircle Icon + Text + Rohan Avatar */}
      <div className="relative z-10 flex items-center gap-3">
        {/* White squircle with black border */}
        <div className="w-11 h-11 bg-white rounded-xl border-2 border-black flex items-center justify-center text-black shrink-0 shadow-xs">
          <Printer className="w-5 h-5 stroke-[2.4]" />
        </div>

        {/* Task Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-black text-sm sm:text-base leading-snug truncate text-white">
            {liveTask.title}
          </h3>
          <p className="text-xs text-white/85 font-semibold truncate mt-0.5">
            {liveTask.subtitle}
          </p>
        </div>

        {/* Helper Avatar */}
        <div className="shrink-0">
          <img
            src={liveTask.helperAvatar}
            alt={liveTask.helperName}
            className="w-10 h-10 rounded-full object-cover border-2 border-black shadow-xs"
          />
        </div>
      </div>

      {/* Bottom Progress Stepper */}
      <div className="relative z-10 pt-1 space-y-1.5">
        {/* 4 Thick Lime Bars */}
        <div className="grid grid-cols-4 gap-1.5">
          <div className="h-1.5 rounded-full bg-[#b8f900]" />
          <div className="h-1.5 rounded-full bg-[#b8f900]" />
          <div className="h-1.5 rounded-full bg-[#b8f900]/40" />
          <div className="h-1.5 rounded-full bg-white/25" />
        </div>

        {/* 4 Stage Labels */}
        <div className="grid grid-cols-4 text-center text-[9px] font-black tracking-wider">
          <span className="text-white/90">POSTED</span>
          <span className="text-[#b8f900]">ACCEPTED</span>
          <span className="text-white/60">PICKED UP</span>
          <span className="text-white/40">DONE</span>
        </div>
      </div>
    </div>
  );
}

export default LiveTaskCard;