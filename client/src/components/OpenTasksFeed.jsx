import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import {
  MapPin,
  Flame,
  Banknote,
  Footprints,
  Compass,
  ArrowRight
} from 'lucide-react';

export function OpenTasksFeed() {
  const { tasks, acceptTask, setActiveTab, showToast } = useApp();
  const [activeFilter, setActiveFilter] = useState('nearby');

  const FILTERS = [
    { id: 'nearby', label: 'Nearby', icon: MapPin },
    { id: 'urgent', label: 'Urgent', icon: Flame, iconColor: 'text-[#ff2a8d]' },
    { id: 'high_pay', label: 'High pay', icon: Banknote, iconColor: 'text-blue-500' },
    { id: 'quick', label: '< 5 min', icon: Footprints, iconColor: 'text-emerald-500' }
  ];

  const filteredTasks = tasks.filter((t) => {
    if (activeFilter === 'urgent') return t.urgent;
    if (activeFilter === 'high_pay') return t.price >= 50;
    if (activeFilter === 'quick') return t.route.includes('350 m') || t.route.includes('in 30 min');
    return true;
  });

  return (
    <div className="w-full space-y-3.5 select-none pb-24">
      {/* Section Eyebrow & Header */}
      <div className="space-y-0.5">
        <span className="text-xs font-black uppercase tracking-wider text-[#ff2a8d]">
          EARN ON THE GO
        </span>
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
            Open tasks
          </h2>
          <button
            type="button"
            onClick={() => {
              setActiveTab('explore');
              showToast('Opening live campus map...', 'info');
            }}
            className="text-xs font-bold text-slate-500 hover:text-black flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>See map</span>
            <Compass className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4 Filter Pills Row with Hot Pink Accent Dot */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {FILTERS.map((f) => {
          const Icon = f.icon;
          const isActive = activeFilter === f.id;

          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveFilter(f.id)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer whitespace-nowrap shadow-xs ${
                isActive
                  ? 'bg-black text-white border-2 border-black'
                  : 'bg-white text-black border-2 border-black hover:bg-slate-50'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 stroke-[2.4] ${
                  isActive ? 'text-[#b8f900]' : f.iconColor || 'text-black'
                }`}
              />
              <span>{f.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4 Task Cards (Card 1 with distinctive hot-pink border, 2-4 with black border) */}
      <div className="space-y-3 pt-1">
        {filteredTasks.map((task, index) => {
          // Card 1 has the hot pink border as in the screenshot
          const isPinkBorder = index === 0;

          return (
            <div
              key={task.id}
              className={`w-full bg-white rounded-[24px] p-4 shadow-sm hover:shadow-md transition-all space-y-2.5 ${
                isPinkBorder
                  ? 'border-[3.5px] border-[#ff2a8d]'
                  : 'border-[2.5px] border-black'
              }`}
            >
              {/* Top Row: Category Tags + Lime Price Badge */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {task.urgent && (
                    <span className="inline-flex items-center gap-1 bg-rose-50 text-[#ff2a8d] border border-[#ff2a8d] font-black text-[10px] px-2 py-0.5 rounded-full">
                      <Flame className="w-3 h-3 fill-[#ff2a8d] stroke-[#ff2a8d]" />
                      <span>URGENT</span>
                    </span>
                  )}
                  <span
                    className={`inline-block font-black text-[10px] px-2.5 py-0.5 rounded-full ${task.tagColor}`}
                  >
                    {task.categoryTag}
                  </span>
                </div>

                {/* Lime Price Badge */}
                <div className="flex flex-col items-end shrink-0">
                  <div className="bg-[#b8f900] text-black font-black text-sm px-2.5 py-0.5 rounded-xl border-2 border-black shadow-xs">
                    ₹{task.price}
                  </div>
                  {task.priceSubtext && (
                    <span className="text-[9px] font-bold text-slate-500 mt-0.5">
                      {task.priceSubtext}
                    </span>
                  )}
                </div>
              </div>

              {/* Task Title */}
              <h3 className="font-black text-sm sm:text-base text-black leading-snug">
                {task.title}
              </h3>

              {/* Route & Timing info */}
              <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
                <span className="w-2 h-2 rounded-xs border border-slate-700 inline-block shrink-0" />
                <span className="truncate">{task.route}</span>
              </div>

              {/* Dashed separator line from screenshot */}
              <div className="border-t border-dashed border-slate-300 pt-2.5 flex items-center justify-between">
                {/* Poster avatar & rating */}
                <div className="flex items-center gap-2">
                  <img
                    src={task.poster.avatar}
                    alt={task.poster.name}
                    className="w-6 h-6 rounded-full object-cover border border-slate-400"
                  />
                  <span className="text-xs text-slate-700 font-semibold">
                    <strong className="text-black font-black">
                      {task.poster.name}
                    </strong>{' '}
                    · ★ {task.poster.rating} · {task.poster.year}
                  </span>
                </div>

                {/* Accept Button */}
                {task.status === 'OPEN' ? (
                  <button
                    type="button"
                    onClick={() => acceptTask(task.id)}
                    className="bg-black hover:bg-slate-800 text-white font-black text-xs px-4 py-1.5 rounded-full flex items-center gap-1 shadow-xs transition-transform active:scale-95 cursor-pointer"
                  >
                    <span>Accept</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
                  </button>
                ) : (
                  <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
                    ✓ Accepted
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default OpenTasksFeed;