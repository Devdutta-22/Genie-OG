import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import {
  Printer,
  Utensils,
  Calculator,
  Package,
  Plus
} from 'lucide-react';

export function DropItHero() {
  const { openPostModalWithPreset } = useApp();

  const QUICK_ACTIONS = [
    {
      id: 'Print',
      label: 'Print',
      icon: Printer,
      iconColor: 'text-[#b8f900]',
      boxStyle: 'bg-black border-2 border-black'
    },
    {
      id: 'Food run',
      label: 'Food run',
      icon: Utensils,
      iconColor: 'text-[#ff2a8d]',
      boxStyle: 'bg-black border-2 border-black'
    },
    {
      id: 'Borrow',
      label: 'Borrow',
      icon: Calculator,
      iconColor: 'text-[#00e5ff]',
      boxStyle: 'bg-black border-2 border-black'
    },
    {
      id: 'Deliver',
      label: 'Deliver',
      icon: Package,
      iconColor: 'text-[#c084fc]',
      boxStyle: 'bg-black border-2 border-black'
    },
    {
      id: 'Custom',
      label: 'Custom',
      icon: Plus,
      iconColor: 'text-black',
      boxStyle: 'bg-white border-2 border-black'
    }
  ];

  return (
    <div className="relative w-full bg-[#b8f900] rounded-[24px] border-[2.5px] border-black p-5 text-black shadow-sm select-none space-y-4">
      {/* Top-Right: +XP Pill Badge */}
      <div className="absolute top-4 right-4 bg-black text-white font-black text-[10px] px-2.5 py-0.5 rounded-full">
        +XP
      </div>

      {/* Headline & Online Count */}
      <div className="pr-10">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight text-black">
          Need something <br />
          done? Drop it. 🫳
        </h2>
        <p className="text-xs font-bold text-black/85 mt-1">
          142 students online near you right now
        </p>
      </div>

      {/* 5 Boxy Squircle Buttons */}
      <div className="grid grid-cols-5 gap-2 pt-1">
        {QUICK_ACTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => openPostModalWithPreset(item.id)}
              className="flex flex-col items-center gap-1.5 group cursor-pointer"
            >
              <div
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-xs transition-transform group-hover:scale-105 active:scale-95 ${item.boxStyle}`}
              >
                <Icon className={`w-5 h-5 stroke-[2.4] ${item.iconColor}`} />
              </div>
              <span className="text-[10px] sm:text-[11px] font-black text-black tracking-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default DropItHero;