import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import {
  Compass,
  CheckSquare,
  MessageCircle,
  Plus
} from 'lucide-react';

export function FloatingBottomNav() {
  const { activeTab, setActiveTab, openPostModalWithPreset, showToast } = useApp();

  const HomeIcon = ({ isActive }) => (
    <svg
      viewBox="0 0 24 24"
      fill={isActive ? '#b8f900' : 'none'}
      stroke={isActive ? '#b8f900' : 'currentColor'}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5 transition-colors"
    >
      <rect x="4" y="4" width="16" height="16" rx="4" />
    </svg>
  );

  return (
    <div className="fixed bottom-3 sm:bottom-4 left-0 right-0 z-40 px-4 max-w-sm sm:max-w-md mx-auto pointer-events-none select-none">
      <div className="pointer-events-auto bg-[#0c0d12] text-white rounded-full px-6 py-2 shadow-2xl border-2 border-black flex items-center justify-between">
        {/* 1. Home Tab */}
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
            activeTab === 'home' ? 'text-[#b8f900]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <HomeIcon isActive={activeTab === 'home'} />
          <span className="text-[10px] font-black tracking-tight">Home</span>
        </button>

        {/* 2. Explore Tab */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('explore');
            showToast('Explore map & campus discovery!', 'info');
          }}
          className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
            activeTab === 'explore' ? 'text-[#b8f900]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Compass className="w-5 h-5 stroke-[2.2]" />
          <span className="text-[10px] font-black tracking-tight">Explore</span>
        </button>

        {/* 3. Center Elevated Squircle Lime '+' Button */}
        <button
          type="button"
          onClick={() => openPostModalWithPreset('Custom')}
          aria-label="Drop a task"
          className="w-12 h-12 rounded-[18px] bg-[#b8f900] text-black font-black flex items-center justify-center -mt-6 border-[3.5px] border-[#0c0d12] shadow-xl hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <Plus className="w-6 h-6 stroke-[3.5]" />
        </button>

        {/* 4. My Tasks Tab with Hot Pink '2' Badge */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('tasks');
            showToast('Opening your active tasks & gigs', 'info');
          }}
          className={`relative flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
            activeTab === 'tasks' ? 'text-[#b8f900]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <CheckSquare className="w-5 h-5 stroke-[2.2]" />
          <span className="text-[10px] font-black tracking-tight">My tasks</span>
          {/* Hot Pink circular badge '2' */}
          <span className="absolute -top-1 right-2.5 w-3.5 h-3.5 rounded-full bg-[#ff2a8d] text-white text-[9px] font-black flex items-center justify-center border border-black">
            2
          </span>
        </button>

        {/* 5. Chats Tab */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('chats');
            showToast('Campus chats with helpers & peers', 'info');
          }}
          className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
            activeTab === 'chats' ? 'text-[#b8f900]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <MessageCircle className="w-5 h-5 stroke-[2.2]" />
          <span className="text-[10px] font-black tracking-tight">Chats</span>
        </button>
      </div>
    </div>
  );
}

export default FloatingBottomNav;