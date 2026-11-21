import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { TaskIcon } from './TaskIcon.jsx';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  Key,
  MapPin,
  Navigation,
  Briefcase,
  FileText,
  Info
} from 'lucide-react';

export function ActiveTasksWorkspace() {
  const { tasks, completeTaskWithCode, cancelTask, setActiveTab, setIsPostModalOpen } = useApp();

  const [codeInputs, setCodeInputs] = useState({});
  const [errorMsg, setErrorMsg] = useState({});

  // Tasks user accepted to do
  const myAcceptedTasks = tasks.filter(
    (t) => t.acceptedBy === 'You' && t.status !== 'DONE'
  );

  // Tasks user posted
  const myPostedTasks = tasks.filter((t) => t.isMine);

  const handleVerify = (taskId) => {
    const input = codeInputs[taskId] || '';
    const res = completeTaskWithCode(taskId, input);
    if (!res.success) {
      setErrorMsg((prev) => ({ ...prev, [taskId]: res.error }));
    } else {
      setErrorMsg((prev) => ({ ...prev, [taskId]: '' }));
    }
  };

  return (
    <div className="space-y-4">
      {/* SECTION 1: TASKS I AM DOING (EARNING MONEY) */}
      <div>
        <div className="flex items-center justify-between mb-2 px-1">
          <h3 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-blue-50 text-[#1455e3] flex items-center justify-center">
              <Briefcase className="w-3.5 h-3.5 stroke-[2.4]" />
            </div>
            <span>Tasks I'm Doing ({myAcceptedTasks.length})</span>
          </h3>
          <span className="text-[10px] text-slate-950 font-black bg-[#c6f827] px-2 py-0.5 rounded-md uppercase">
            Earn Cash
          </span>
        </div>

        {myAcceptedTasks.length === 0 ? (
          <div className="bg-white rounded-lg p-5 text-center border border-slate-200 shadow-xs">
            <p className="text-xs text-slate-500 mb-2.5">
              You haven't accepted any tasks yet. Pick an open task to start earning!
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('tasks')}
              className="btn-lime px-4 py-1.5 text-xs font-black"
            >
              BROWSE TASKS -&gt;
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {myAcceptedTasks.map((task) => (
              <div
                key={task.id}
                className="bg-white rounded-lg p-4 border border-slate-200/90 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-md bg-blue-50 border border-blue-100 flex items-center justify-center">
                      <TaskIcon type={task.iconType} className="w-4 h-4 text-[#1455e3] stroke-[2]" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{task.title}</h4>
                      <p className="text-[11px] text-slate-500">For {task.postedBy}</p>
                    </div>
                  </div>
                  <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-black text-xs px-2.5 py-1 rounded-md">
                    +₹{task.helperGets}
                  </div>
                </div>

                {/* Pickup & Dropoff */}
                <div className="bg-slate-50 rounded-md p-2.5 text-xs space-y-1.5 text-slate-700 border border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#1455e3]" />
                    <span className="font-bold">Pickup:</span>
                    <span className="truncate">{task.pickup}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-bold">Deliver to:</span>
                    <span className="truncate">{task.dropoff}</span>
                  </div>
                </div>

                {/* 4-digit code verification to get money */}
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-md p-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                    <Key className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Get Paid: Enter 4-digit code from poster</span>
                  </div>
                  <p className="text-[11px] text-emerald-800">
                    Hand over the item and ask the poster for their secret 4-digit code:
                  </p>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="e.g. 7741"
                      value={codeInputs[task.id] || ''}
                      onChange={(e) =>
                        setCodeInputs({ ...codeInputs, [task.id]: e.target.value })
                      }
                      className="w-24 bg-white border border-emerald-300 rounded-md px-2.5 py-1.5 text-center text-sm font-black tracking-widest text-slate-900 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleVerify(task.id)}
                      className="btn-lime px-3 py-1.5 text-xs font-black flex-1 cursor-pointer"
                    >
                      COMPLETE &amp; GET ₹{task.helperGets}
                    </button>
                  </div>

                  {errorMsg[task.id] && (
                    <div className="text-xs text-red-600 font-bold flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errorMsg[task.id]}</span>
                    </div>
                  )}

                  <div className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Info className="w-3 h-3 text-slate-400" />
                    <span>
                      Demo tip: Poster's code is{' '}
                      <strong className="text-slate-800 bg-white px-1 py-0.5 rounded border border-slate-200">
                        {task.code}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: TASKS I POSTED */}
      <div>
        <div className="flex items-center justify-between mb-2 px-1">
          <h3 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-blue-50 text-[#1455e3] flex items-center justify-center">
              <FileText className="w-3.5 h-3.5 stroke-[2.4]" />
            </div>
            <span>Tasks I Posted ({myPostedTasks.length})</span>
          </h3>
          <button
            type="button"
            onClick={() => setIsPostModalOpen(true)}
            className="text-xs text-[#1455e3] font-bold hover:underline cursor-pointer"
          >
            + Order another
          </button>
        </div>

        {myPostedTasks.length === 0 ? (
          <div className="bg-white rounded-lg p-5 text-center border border-slate-200 shadow-xs">
            <p className="text-xs text-slate-500 mb-2.5">
              You haven't posted any tasks yet. Need coffee or printouts?
            </p>
            <button
              type="button"
              onClick={() => setIsPostModalOpen(true)}
              className="btn-lime px-4 py-1.5 text-xs font-black"
            >
              ORDER A TASK -&gt;
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {myPostedTasks.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-lg p-4 border border-slate-200/90 shadow-xs space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-md bg-blue-50 flex items-center justify-center">
                      <TaskIcon type={t.iconType} className="w-4 h-4 text-[#1455e3] stroke-[2]" />
                    </div>
                    <h4 className="font-bold text-xs sm:text-sm text-slate-900">{t.title}</h4>
                  </div>
                  <span className="text-xs font-black text-slate-900">
                    ₹{t.totalAmount}
                  </span>
                </div>

                <div className="text-xs text-slate-600 flex items-center gap-2">
                  <span>Pickup: {t.pickup}</span>
                  <span>→</span>
                  <span>Deliver to: {t.dropoff}</span>
                </div>

                {/* Show Secret Code to give to runner */}
                {t.status !== 'DONE' && (
                  <div className="bg-blue-50 border border-blue-200 rounded-md p-2.5 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#1455e3] block">
                        Your Secret 4-Digit Code:
                      </span>
                      <span className="text-base font-black tracking-widest text-slate-900 bg-white px-2 py-0.5 rounded-md border border-blue-200 inline-block mt-0.5">
                        {t.code}
                      </span>
                    </div>
                    <div className="text-right text-[10px] text-slate-500 max-w-[140px]">
                      Share this code with the student when they deliver your order.
                    </div>
                  </div>
                )}

                {t.status === 'DONE' && (
                  <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-2 rounded-md text-xs font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Completed! Order was delivered.</span>
                  </div>
                )}

                {t.status === 'OPEN' && (
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => cancelTask(t.id)}
                      className="text-xs text-red-600 font-bold hover:underline cursor-pointer"
                    >
                      Cancel &amp; Refund 100%
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
