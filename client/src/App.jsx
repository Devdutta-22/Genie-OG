import React from 'react';
import { AppProvider, useApp } from './context/AppContext.jsx';
import { HeaderNav } from './components/HeaderNav.jsx';
import { LiveTaskCard } from './components/LiveTaskCard.jsx';
import { DropItHero } from './components/DropItHero.jsx';
import { OpenTasksFeed } from './components/OpenTasksFeed.jsx';
import { FloatingBottomNav } from './components/FloatingBottomNav.jsx';
import { PostTaskModal } from './components/PostTaskModal.jsx';
import { WalletView } from './components/WalletView.jsx';
import { ExploreView } from './components/ExploreView.jsx';
import { ActiveTasksWorkspace } from './components/ActiveTasksWorkspace.jsx';
import { CheckCircle2, AlertCircle, Zap, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App Error caught by boundary:', error, errorInfo);
  }

  handleReset = () => {
    localStorage.removeItem('uxpilot_genie_tasks');
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f5f5f0] flex flex-col items-center justify-center p-6 text-center text-slate-800">
          <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h2 className="text-lg font-black text-slate-900 mb-1">Something went wrong</h2>
          <p className="text-xs text-slate-500 max-w-sm mb-4">
            An unexpected error occurred while rendering the page. Click below to reload and reset data.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="px-4 py-2 bg-slate-950 text-white rounded-full text-xs font-bold flex items-center gap-2 hover:bg-slate-800 cursor-pointer shadow-md"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reload &amp; Reset App</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function MainAppShell() {
  const { activeTab, toast } = useApp();

  return (
    <div className="min-h-screen bg-[#f5f5f0] text-slate-900 flex flex-col font-sans selection:bg-[#d2fc38] selection:text-slate-950 pb-20">
      {/* Central Mobile Container matching UX Pilot design */}
      <div className="w-full max-w-md mx-auto px-4 py-2.5 flex-1 flex flex-col space-y-3.5">
        {/* Top Header: Avatar + Hey Aanya + Wallet + Bell */}
        <HeaderNav />

        {/* Tab Switcher: Default 'home' shows the exact reference UI */}
        {activeTab === 'home' && (
          <>
            {/* Live Task Tracker Card (Indigo with Rohan + Stepper) */}
            <LiveTaskCard />

            {/* Lime Hero Banner Box (Need something done? Drop it. + 5 Action Buttons) */}
            <DropItHero />

            {/* Open Tasks Feed (EARN ON THE GO + Filters + 4 Task Cards) */}
            <OpenTasksFeed />
          </>
        )}

        {/* Active Tasks Workspace View */}
        {activeTab === 'tasks' && (
          <div className="space-y-4 pt-2">
            <LiveTaskCard />
            <ActiveTasksWorkspace />
          </div>
        )}

        {/* Wallet View */}
        {activeTab === 'wallet' && (
          <div className="pt-2">
            <WalletView />
          </div>
        )}

        {/* Explore Campus Places View */}
        {activeTab === 'explore' && (
          <div className="pt-1">
            <ExploreView />
          </div>
        )}

        {/* Chats placeholder view */}
        {activeTab === 'chats' && (
          <div className="bg-white rounded-3xl border-2 border-slate-900 p-8 text-center my-auto space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#d2fc38] text-slate-950 flex items-center justify-center mx-auto text-xl font-black">
              💬
            </div>
            <h3 className="font-extrabold text-slate-900 text-base capitalize">
              Campus Peer Chats
            </h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Real-time peer chat with task helpers in Knowledge Park 3, Galgotias University &amp; Gaur Yamuna City.
            </p>
          </div>
        )}
      </div>

      {/* Floating Bottom Navigation Pill with Elevated Center '+' Button */}
      <FloatingBottomNav />

      {/* Post Task Modal */}
      <PostTaskModal />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-900 text-white rounded-full shadow-2xl flex items-center gap-2 text-xs font-bold max-w-xs sm:max-w-md border border-neutral-700 animate-in fade-in slide-in-from-top-3 duration-200">
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#d2fc38] shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
          {toast.type === 'info' && <Zap className="w-4 h-4 fill-[#d2fc38] stroke-[#d2fc38] shrink-0" />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainAppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;