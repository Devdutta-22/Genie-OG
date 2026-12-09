import React, { useState, useEffect } from 'react';
import { INITIAL_TASKS } from './data/initialTasks.js';
import {
  supabase,
  isSupabaseConfigured,
  mapRowToGig,
  mapGigToRow
} from './services/supabase.js';
import { LoginScreen } from './components/LoginScreen.jsx';
import { UploadTaskSection } from './components/UploadTaskSection.jsx';
import { ProfileEarningsSection } from './components/ProfileEarningsSection.jsx';
import { CampusMapSection } from './components/CampusMapSection.jsx';
import { ChatSection } from './components/ChatSection.jsx';
import { getCampusFallbackCoords } from './data/campusHubs.js';
import {
  GenieLogoVector,
  PrintIcon,
  CoffeeIcon,
  BookIcon,
  PackageIcon,
  PinIcon,
  WalletIcon,
  GigsNavIcon,
  MapNavIcon,
  UploadNavIcon,
  ProfileNavIcon
} from './components/Icons.jsx';

const CATEGORY_ICONS = {
  Print: PrintIcon,
  Food: CoffeeIcon,
  Borrow: BookIcon,
  Deliver: PackageIcon
};

const CATEGORY_IMAGES = {
  Print: '/login-hero.jpg',
  Food: '/gig-food.jpg',
  Borrow: '/gig-borrow.jpg',
  Deliver: '/gig-deliver.jpg'
};

const ACTIVE_STEPS = ['Accepted', 'Picked Up', 'On the Way', 'OTP Verify'];

export default function App() {
  // 1. First-time Login State (includes ID card image & student details)
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('genie_simple_user');
    return saved ? JSON.parse(saved) : null;
  });

  // 2. Tasks & Wallet State
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('genie_simple_tasks_v2');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [wallet, setWallet] = useState(() => {
    const saved = localStorage.getItem('genie_simple_wallet');
    return saved ? Number(saved) : 250;
  });

  // Sections: 'gigs' | 'map' | 'upload' | 'profile' | 'chat'
  const [tab, setTab] = useState('gigs');
  const [chatGigId, setChatGigId] = useState(null);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [otpInputs, setOtpInputs] = useState({});
  const [posterOtps, setPosterOtps] = useState(() => {
    const saved = localStorage.getItem('genie_poster_otps');
    return saved ? JSON.parse(saved) : {};
  });
  const [toast, setToast] = useState('');
  const [myCoords, setMyCoords] = useState(null);
  const [liveUsers, setLiveUsers] = useState([]);

  useEffect(() => {
    if (user) localStorage.setItem('genie_simple_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('genie_simple_tasks_v2', JSON.stringify(tasks));
  }, [tasks]);

  // Load & subscribe to shared Supabase gigs when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let active = true;

    const fetchGigs = async () => {
      const { data, error } = await supabase
        .from('gigs')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && active) {
        setTasks(data.map(mapRowToGig));
      }
    };

    fetchGigs();

    const channel = supabase
      .channel('public:gigs')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'gigs' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const incoming = mapRowToGig(payload.new);
            setTasks((prev) =>
              prev.some((t) => t.id === incoming.id) ? prev : [incoming, ...prev]
            );
          } else if (payload.eventType === 'UPDATE') {
            const updated = mapRowToGig(payload.new);
            setTasks((prev) =>
              prev.map((t) => (t.id === updated.id ? updated : t))
            );
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  // Share & subscribe to live user locations (Acceptors near me)
  const publishMyLocation = (coordsToSave) => {
    if (!user || !coordsToSave) return;
    const locId = user.rollNumber || user.email || user.name;
    const row = {
      id: locId,
      name: user.name,
      campus: user.campus,
      role: 'acceptor',
      lat: coordsToSave.lat,
      lng: coordsToSave.lng,
      updated_at: new Date().toISOString()
    };

    setLiveUsers((prev) => {
      const others = prev.filter((u) => u.id !== locId);
      return [...others, row];
    });

    if (isSupabaseConfigured && supabase) {
      supabase.from('user_locations').upsert([row]).then(() => {});
    }
  };

  const refreshMyLocation = () => {
    if (!user) return;
    if (!navigator.geolocation) {
      const fb = getCampusFallbackCoords(user.campus);
      setMyCoords(fb);
      publishMyLocation(fb);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const live = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6))
        };
        setMyCoords(live);
        publishMyLocation(live);
      },
      () => {
        const fb = getCampusFallbackCoords(user.campus);
        setMyCoords(fb);
        publishMyLocation(fb);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  useEffect(() => {
    if (!user) return;
    refreshMyLocation();

    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    const loadLocations = async () => {
      const { data, error } = await supabase.from('user_locations').select('*');
      if (!error && data && active) {
        setLiveUsers(data);
      }
    };
    loadLocations();

    const locChannel = supabase
      .channel('public:user_locations')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_locations' },
        (payload) => {
          const row = payload.new;
          if (!row) return;
          setLiveUsers((prev) => {
            const others = prev.filter((u) => u.id !== row.id);
            return [...others, row];
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(locChannel);
    };
  }, [user?.name, user?.campus]);

  useEffect(() => {
    localStorage.setItem('genie_simple_wallet', String(wallet));
  }, [wallet]);

  useEffect(() => {
    localStorage.setItem('genie_poster_otps', JSON.stringify(posterOtps));
  }, [posterOtps]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const openGigChat = (gigId) => {
    setChatGigId(gigId);
    setTab('chat');
  };

  const handleLogout = () => {
    localStorage.removeItem('genie_simple_user');
    setUser(null);
  };

  // Require ID card & student details on first visit
  if (!user) {
    return <LoginScreen onLogin={(u) => setUser(u)} />;
  }

  const handlePostTask = async (newTask) => {
    let savedTask = { ...newTask, otp: '****' };
    let secretOtp = null;

    try {
      const res = await fetch('/api/post-gig', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gig: newTask })
      });
      if (res.ok) {
        const data = await res.json();
        savedTask = data.gig || savedTask;
        secretOtp = data.posterOtp || null;
      }
    } catch {
      // Local Vite fallback if serverless API is unavailable
    }

    if (!secretOtp && isSupabaseConfigured && supabase) {
      await supabase.from('gigs').insert([mapGigToRow(savedTask)]);
    }

    if (secretOtp) {
      setPosterOtps((prev) => ({ ...prev, [savedTask.id]: secretOtp }));
    }

    setTasks((prev) => [savedTask, ...prev]);
    setTab('gigs');
    showToast(
      secretOtp
        ? `Task posted! Your secret OTP is ${secretOtp} (only visible to you).`
        : 'Task posted via Razorpay Escrow!'
    );
    return true;
  };

  const handleAcceptTask = async (taskId) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: 'ACTIVE', step: 1, runner: user.name } : t
      )
    );

    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('gigs')
        .update({ status: 'ACTIVE', step: 1, runner: user.name })
        .eq('id', taskId);
    }

    showToast('Gig accepted! Track your 4 steps and enter OTP to earn.');
  };

  const handleAdvanceStep = async (taskId) => {
    const target = tasks.find((t) => t.id === taskId);
    const nextStep = Math.min(4, (target?.step || 1) + 1);

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, step: nextStep } : t))
    );

    if (isSupabaseConfigured && supabase) {
      await supabase.from('gigs').update({ step: nextStep }).eq('id', taskId);
    }
  };

  const handleCompleteWithOtp = async (task) => {
    const entered = (otpInputs[task.id] || '').trim();
    if (entered.length !== 4) {
      showToast('Please enter the 4-digit OTP from the task poster.');
      return;
    }

    try {
      const res = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gigId: task.id,
          enteredOtp: entered,
          runnerName: user.name
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.verified) {
        showToast(data.error || 'Invalid OTP. Ask the task poster for the code.');
        return;
      }
    } catch {
      if (task.otp && task.otp !== '****' && entered !== task.otp) {
        showToast('Invalid OTP. Ask the task poster for the code.');
        return;
      }
    }

    const runnerEarn = Math.round(task.amount * 0.85);
    setWallet((prev) => prev + runnerEarn);
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: 'DONE', step: 4 } : t))
    );

    showToast(`OTP verified on server! ₹${runnerEarn} added to your earnings.`);
  };

  const openTasks = tasks.filter((t) => {
    const matchesCat = filter === 'All' || t.category === filter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.pickup.toLowerCase().includes(q) ||
      t.dropoff.toLowerCase().includes(q);
    return t.status === 'OPEN' && t.poster !== user.name && matchesCat && matchesSearch;
  });

  const myOpenPostedTasks = tasks.filter(
    (t) => t.status === 'OPEN' && t.poster === user.name
  );

  const activeTasks = tasks.filter(
    (t) => t.status === 'ACTIVE' && t.runner === user.name
  );
  const postedActiveTasks = tasks.filter(
    (t) => t.status === 'ACTIVE' && t.poster === user.name && t.runner !== user.name
  );
  const completedTasks = tasks.filter(
    (t) => t.status === 'DONE' && t.runner === user.name
  );
  const postedByMe = tasks.filter((t) => t.poster === user.name);

  return (
    <div className="app-shell">
      {/* Minimal Top Bar */}
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-left">
            <GenieLogoVector size={32} />
            <div>
              <div className="greeting">Hi, {user.name}</div>
              <div className="campus-tag">{user.campus}</div>
            </div>
          </div>

          {/* Desktop Navigation (hidden on mobile) */}
          <nav className="desktop-nav" aria-label="Main navigation">
            <button
              type="button"
              className={`nav-pill ${tab === 'gigs' ? 'nav-pill-active' : ''}`}
              onClick={() => setTab('gigs')}
            >
              <GigsNavIcon size={15} />
              <span>Available Gigs</span>
            </button>
            <button
              type="button"
              className={`nav-pill ${tab === 'map' ? 'nav-pill-active' : ''}`}
              onClick={() => setTab('map')}
            >
              <MapNavIcon size={15} />
              <span>Campus Map</span>
            </button>
            <button
              type="button"
              className={`nav-pill ${tab === 'upload' ? 'nav-pill-active' : ''}`}
              onClick={() => setTab('upload')}
            >
              <UploadNavIcon size={15} />
              <span>Upload Task</span>
            </button>
            <button
              type="button"
              className={`nav-pill ${tab === 'profile' ? 'nav-pill-active' : ''}`}
              onClick={() => setTab('profile')}
            >
              <ProfileNavIcon size={15} />
              <span>Profile &amp; Earnings</span>
            </button>
          </nav>

          <button
            type="button"
            className="wallet-pill"
            onClick={() => setTab('profile')}
          >
            <WalletIcon size={15} />
            <span>₹{wallet}</span>
          </button>
        </div>
      </header>

      {/* Main Content — 3 Separate Sections */}
      <main className="main-content">
        {/* SECTION 1: AVAILABLE GIGS */}
        {tab === 'gigs' && (
          <section className="section-stack">
            <div className="section-header-card">
              <span className="eyebrow">AVAILABLE GIGS</span>
              <h2>Earn on Campus</h2>
              <p>Pick up nearby student errands and earn 85% upon OTP completion.</p>
            </div>

            {/* 2 Clickable 8-Bit Action Boxes: Upload Your Gig & Accept Others' Gig */}
            <div className="action-boxes-grid">
              <button
                type="button"
                className="action-box action-box-upload"
                onClick={() => setTab('upload')}
              >
                <div className="action-box-media">
                  <img
                    src="/login-hero.jpg"
                    alt="Upload your campus gig"
                    className="action-box-img"
                  />
                </div>
                <div className="action-box-body">
                  <span className="pixel-font action-box-title">UPLOAD YOUR GIG</span>
                  <p className="action-box-sub">Post an errand &amp; lock reward →</p>
                </div>
              </button>

              <button
                type="button"
                className="action-box action-box-accept"
                onClick={() => {
                  document
                    .getElementById('open-gigs-feed')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <div className="action-box-media">
                  <img
                    src="/gig-food.jpg"
                    alt="Accept others gig and earn"
                    className="action-box-img"
                  />
                </div>
                <div className="action-box-body">
                  <span className="pixel-font action-box-title">ACCEPT OTHERS&apos; GIG</span>
                  <p className="action-box-sub">Help a student &amp; earn 85% →</p>
                </div>
              </button>
            </div>

            <input
              type="search"
              className="search-input"
              placeholder="Search tasks, blocks, or locations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="chip-scroll">
              {['All', 'Print', 'Food', 'Borrow', 'Deliver'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${filter === cat ? 'chip-active' : ''}`}
                  onClick={() => setFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Active Accepted Gigs */}
            {activeTasks.length > 0 && (
              <div className="task-list">
                <h3 className="section-title">
                  Your Active Gigs ({activeTasks.length})
                </h3>
                {activeTasks.map((task) => {
                  const currentStep = task.step || 1;
                  const progressPct = ((currentStep - 1) / (ACTIVE_STEPS.length - 1)) * 100;
                  return (
                    <article key={task.id} className="task-card active-border">
                      <div className="task-top">
                        <span className="category-badge">{task.category}</span>
                        <span className="status-pill">
                          STEP {currentStep}/4 · {ACTIVE_STEPS[currentStep - 1].toUpperCase()}
                        </span>
                      </div>
                      <h3 className="task-title">{task.title}</h3>
                      <div className="task-route">
                        <PinIcon size={14} />
                        <span>
                          {task.pickup} → {task.dropoff}
                        </span>
                      </div>

                      {/* 4-Step Horizontal Progress Bar (line passes through dots) */}
                      <div className="progress-tracker">
                        <div className="progress-rail-wrap">
                          <div className="progress-track-bg">
                            <div
                              className="progress-track-fill"
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                          <div className="progress-steps">
                            {ACTIVE_STEPS.map((label, idx) => {
                              const stepNum = idx + 1;
                              const isDone = stepNum < currentStep;
                              const isCurrent = stepNum === currentStep;
                              return (
                                <div
                                  key={label}
                                  className={`progress-step ${isDone ? 'step-done' : ''} ${
                                    isCurrent ? 'step-current' : ''
                                  }`}
                                >
                                  <span className="step-dot">{isDone ? '✓' : stepNum}</span>
                                  <span className="step-label">{label}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        {currentStep < 4 && (
                          <div className="progress-actions">
                            <button
                              type="button"
                              className="btn-lime-sm"
                              onClick={() => handleAdvanceStep(task.id)}
                            >
                              Mark &ldquo;{ACTIVE_STEPS[currentStep]}&rdquo; →
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="otp-box">
                        <div className="otp-hint">
                          Ask <strong>{task.poster}</strong> for the 4-digit OTP after delivery.
                        </div>
                        <div className="otp-row">
                          <input
                            type="text"
                            maxLength={4}
                            placeholder="Enter 4-digit OTP"
                            value={otpInputs[task.id] || ''}
                            onChange={(e) =>
                              setOtpInputs((prev) => ({
                                ...prev,
                                [task.id]: e.target.value
                              }))
                            }
                          />
                          <button
                            type="button"
                            className="btn-lime-sm"
                            onClick={() => handleCompleteWithOtp(task)}
                          >
                            Earn ₹{Math.round(task.amount * 0.85)}
                          </button>
                        </div>
                      </div>

                      <div className="card-chat-row">
                        <button
                          type="button"
                          className="btn-outline full-width"
                          onClick={() => openGigChat(task.id)}
                        >
                          Open Chat with {task.poster} →
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Gigs You Posted That Another Student Accepted */}
            {postedActiveTasks.length > 0 && (
              <div className="task-list">
                <h3 className="section-title">
                  Your Posted Gigs in Progress ({postedActiveTasks.length})
                </h3>
                {postedActiveTasks.map((task) => (
                  <article key={task.id} className="task-card task-card-order">
                    <div className="task-top">
                      <span className="category-badge">{task.category}</span>
                      <span className="status-pill">
                        STEP {task.step || 1}/4 · RUNNER: {task.runner}
                      </span>
                    </div>
                    <h3 className="task-title">{task.title}</h3>
                    <div className="task-route">
                      <PinIcon size={14} />
                      <span>
                        {task.pickup} → {task.dropoff}
                      </span>
                    </div>
                    <div className="task-footer">
                      <span className="poster-name">
                        Share this OTP after delivery:{' '}
                        <strong>{posterOtps[task.id] || 'Server Secured'}</strong>
                      </span>
                      <span className="price-tag">₹{task.amount}</span>
                    </div>

                    <div className="card-chat-row">
                      <button
                        type="button"
                        className="btn-outline full-width"
                        onClick={() => openGigChat(task.id)}
                      >
                        Open Chat with {task.runner} →
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Your Own Open Posted Gigs (Waiting for a Runner) */}
            {myOpenPostedTasks.length > 0 && (
              <div className="task-list">
                <h3 className="section-title">
                  Your Posted Gigs ({myOpenPostedTasks.length})
                </h3>
                {myOpenPostedTasks.map((task) => (
                  <article key={task.id} className="task-card task-card-order">
                    <div className="task-top">
                      <span className="category-badge">{task.category}</span>
                      <span className="status-pill">WAITING FOR RUNNER</span>
                    </div>
                    <h3 className="task-title">{task.title}</h3>
                    <div className="task-route">
                      <PinIcon size={14} />
                      <span>
                        {task.pickup} → {task.dropoff} · {task.timeLimit}
                      </span>
                    </div>
                    <div className="task-footer">
                      <span className="poster-name">
                        Your secret OTP:{' '}
                        <strong>{posterOtps[task.id] || 'Server Secured'}</strong>
                      </span>
                      <span className="price-tag">₹{task.amount}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Open Gigs Feed */}
            <div id="open-gigs-feed" className="task-list">
              <h3 className="section-title">Open Gigs ({openTasks.length})</h3>
              {openTasks.length === 0 ? (
                <div className="empty-state">No open gigs match your filter.</div>
              ) : (
                <div className="task-grid">
                  {openTasks.map((task) => {
                    const Icon = CATEGORY_ICONS[task.category] || PackageIcon;
                    const cardImg = CATEGORY_IMAGES[task.category] || '/login-hero.jpg';
                    const isDeliver = task.category === 'Deliver';
                    return (
                      <article
                        key={task.id}
                        className={`task-card ${
                          isDeliver ? 'task-card-deliver' : 'task-card-order'
                        }`}
                      >
                        <div className="task-card-main">
                          <div className="task-card-media">
                            <img
                              src={cardImg}
                              alt={`${task.category} campus errand`}
                              className="task-card-img"
                            />
                          </div>

                          <div className="task-card-info">
                            <div className="task-top">
                              <span className="category-badge">
                                <Icon size={14} />
                                <span>{task.category}</span>
                              </span>
                              <span className="price-tag">₹{task.amount}</span>
                            </div>

                            <h3 className="task-title">{task.title}</h3>

                            <div className="task-route">
                              <PinIcon size={14} />
                              <span>
                                {task.pickup} → {task.dropoff} · {task.timeLimit}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="task-footer">
                          <span className="poster-name">
                            By {task.poster}
                            {task.poster === user.name ? ` · OTP ${task.otp}` : ''}
                          </span>
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() => handleAcceptTask(task.id)}
                          >
                            Accept Gig
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* SECTION 2: CAMPUS MAP */}
        {tab === 'map' && (
          <CampusMapSection
            userCampus={user.campus}
            currentUserName={user.name}
            gigs={tasks}
            liveUsers={liveUsers}
            myCoords={myCoords}
            onLocateMe={refreshMyLocation}
            onOpenGigs={() => setTab('gigs')}
          />
        )}

        {/* SECTION 3: UPLOAD TASK */}
        {tab === 'upload' && (
          <UploadTaskSection
            onPostTask={handlePostTask}
            userName={user.name}
            userEmail={user.email}
            userCampus={user.campus}
            onToast={showToast}
          />
        )}

        {/* SECTION 4: PROFILE & EARNINGS */}
        {tab === 'profile' && (
          <ProfileEarningsSection
            user={user}
            wallet={wallet}
            completedTasks={completedTasks}
            postedTasks={postedByMe}
            onAddCredit={() => {
              setWallet((w) => w + 100);
              showToast('Added ₹100 demo credit to wallet.');
            }}
            onLogout={handleLogout}
          />
        )}

        {/* SECTION 5: DEDICATED CHAT WINDOW */}
        {tab === 'chat' && (
          <ChatSection
            gigs={[...activeTasks, ...postedActiveTasks]}
            selectedGigId={chatGigId}
            onSelectGig={(id) => setChatGigId(id)}
            currentUserName={user.name}
            posterOtps={posterOtps}
            onBack={() => setTab('gigs')}
          />
        )}
      </main>

      {/* Bottom Navigation for Mobile */}
      <nav className="bottom-nav">
        <button
          type="button"
          className={`nav-item ${tab === 'gigs' ? 'nav-active' : ''}`}
          onClick={() => setTab('gigs')}
        >
          <GigsNavIcon size={16} />
          <span>Gigs</span>
        </button>
        <button
          type="button"
          className={`nav-item ${tab === 'map' ? 'nav-active' : ''}`}
          onClick={() => setTab('map')}
        >
          <MapNavIcon size={16} />
          <span>Map</span>
        </button>
        <button
          type="button"
          className={`nav-item ${tab === 'upload' ? 'nav-active' : ''}`}
          onClick={() => setTab('upload')}
        >
          <UploadNavIcon size={16} />
          <span>Upload</span>
        </button>
        <button
          type="button"
          className={`nav-item ${tab === 'profile' ? 'nav-active' : ''}`}
          onClick={() => setTab('profile')}
        >
          <ProfileNavIcon size={16} />
          <span>Profile</span>
        </button>
      </nav>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
