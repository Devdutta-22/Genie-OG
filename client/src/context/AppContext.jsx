import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

export const COMMISSION_RATE = 0.15; // 15% platform fee

export const INITIAL_TASKS = [
  {
    id: 'task_1',
    categoryTag: 'Print',
    tagColor: 'bg-slate-100 text-slate-700',
    urgent: true,
    price: 60,
    priceSubtext: '+ print cost',
    title: 'Print lab record (24 pg, colour cover) before 2 PM viva',
    route: 'Library → CSE Block · in 45 min',
    poster: {
      name: 'Meera K.',
      rating: '4.9',
      year: '2nd yr',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
    },
    pickup: 'Campus Library Xerox',
    dropoff: 'CSE Block Lab 2',
    status: 'OPEN',
    code: '3412',
    helperGets: 51,
    createdAt: new Date().toISOString()
  },
  {
    id: 'task_2',
    categoryTag: 'Food run',
    tagColor: 'bg-rose-100 text-rose-600',
    urgent: false,
    price: 40,
    priceSubtext: null,
    title: '2 cold coffees + maggi from canteen to Hostel C, room 214',
    route: '350 m away · in 30 min · Prepaid',
    poster: {
      name: 'Kabir S.',
      rating: '4.7',
      year: '3rd yr',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100'
    },
    pickup: 'Central Canteen',
    dropoff: 'Hostel C, Room 214',
    status: 'OPEN',
    code: '7741',
    helperGets: 34,
    createdAt: new Date().toISOString()
  },
  {
    id: 'task_3',
    categoryTag: 'Borrow',
    tagColor: 'bg-cyan-100 text-cyan-700',
    urgent: false,
    price: 25,
    priceSubtext: null,
    title: "Need a scientific calculator (fx-991) for tomorrow's exam",
    route: 'Mech Block · Return by Fri',
    poster: {
      name: 'Sana R.',
      rating: '5.0',
      year: '1st yr',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100'
    },
    pickup: 'Mechanical Block (LH-4)',
    dropoff: 'Girls Hostel A',
    status: 'OPEN',
    code: '9082',
    helperGets: 21,
    createdAt: new Date().toISOString()
  },
  {
    id: 'task_4',
    categoryTag: 'Deliver',
    tagColor: 'bg-purple-100 text-purple-700',
    urgent: false,
    price: 50,
    priceSubtext: null,
    title: 'Pick up my Amazon parcel from main gate security desk',
    route: 'Main gate → Hostel A · Today, 6 PM',
    poster: {
      name: 'Arjun M.',
      rating: '4.8',
      year: '4th yr',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100'
    },
    pickup: 'Campus Main Gate Security',
    dropoff: 'Hostel A Gate',
    status: 'OPEN',
    code: '4519',
    helperGets: 42,
    createdAt: new Date().toISOString()
  }
];

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState({
    name: 'Aanya',
    campus: 'North Campus',
    wallet: 340,
    rating: 4.9,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'
  });

  // Current live task for the top card
  const [liveTask, setLiveTask] = useState({
    id: 'live_print_1',
    title: '12 pages · B&W print',
    helperName: 'Rohan',
    helperAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100',
    eta: '8 min',
    subtitle: 'Rohan is heading to Hostel B',
    status: 'ACCEPTED',
    stages: ['POSTED', 'ACCEPTED', 'PICKED UP', 'DONE'],
    activeStageIndex: 1
  });

  // Active tab: 'home' | 'explore' | 'tasks' | 'chats' | 'wallet'
  const [activeTab, setActiveTab] = useState('home');

  // Tasks feed
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('uxpilot_genie_tasks');
      return saved ? JSON.parse(saved) : INITIAL_TASKS;
    } catch {
      return INITIAL_TASKS;
    }
  });

  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [postCategoryPreset, setPostCategoryPreset] = useState('Custom');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem('uxpilot_genie_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 3500);
  };

  const openPostModalWithPreset = (preset = 'Custom') => {
    setPostCategoryPreset(preset);
    setIsPostModalOpen(true);
  };

  // Accept a task
  const acceptTask = (taskId) => {
    let accepted = null;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          accepted = { ...t, status: 'ACCEPTED', acceptedBy: 'You' };
          return accepted;
        }
        return t;
      })
    );
    if (accepted) {
      showToast(`Task accepted! Deliver to earn ₹${accepted.helperGets}.`, 'success');
    }
  };

  // Post a new task
  const postNewTask = ({ title, category, pickup, dropoff, totalAmount }) => {
    const total = parseFloat(totalAmount) || 50;
    const fee = parseFloat((total * COMMISSION_RATE).toFixed(2));
    const helperGets = parseFloat((total - fee).toFixed(2));

    const newTask = {
      id: `task_${Date.now()}`,
      categoryTag: category || 'Custom',
      tagColor: 'bg-slate-100 text-slate-700',
      urgent: false,
      price: total,
      priceSubtext: null,
      title: title || 'New campus errand',
      route: `${pickup || 'Campus'} → ${dropoff || 'Hostel'} · ASAP`,
      poster: {
        name: currentUser.name,
        rating: '5.0',
        year: 'Student',
        avatar: currentUser.avatar
      },
      pickup: pickup || 'Campus',
      dropoff: dropoff || 'Hostel',
      status: 'OPEN',
      code: Math.floor(1000 + Math.random() * 9000).toString(),
      helperGets: helperGets,
      createdAt: new Date().toISOString()
    };

    setTasks((prev) => [newTask, ...prev]);
    setIsPostModalOpen(false);
    showToast(`Task dropped! Paid ₹${total}. Helper receives ₹${helperGets}.`, 'success');
  };

  const resetTasks = () => {
    setTasks(INITIAL_TASKS);
    showToast('Reset to original campus tasks.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        liveTask,
        setLiveTask,
        activeTab,
        setActiveTab,
        tasks,
        isPostModalOpen,
        setIsPostModalOpen,
        postCategoryPreset,
        openPostModalWithPreset,
        postNewTask,
        acceptTask,
        resetTasks,
        toast,
        showToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}