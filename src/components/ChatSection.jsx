import React, { useState, useEffect, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase.js';
import { PinIcon } from './Icons.jsx';

export function ChatSection({
  gigs,
  selectedGigId,
  onSelectGig,
  currentUserName,
  posterOtps = {},
  onBack
}) {
  const activeGig = gigs.find((g) => g.id === selectedGigId) || gigs[0] || null;
  const [text, setText] = useState('');
  const [messages, setMessages] = useState([]);
  const endRef = useRef(null);

  const gigId = activeGig?.id;
  const otherUserName = activeGig
    ? activeGig.poster === currentUserName
      ? activeGig.runner
      : activeGig.poster
    : '';

  // Load saved messages for the selected gig
  useEffect(() => {
    if (!gigId) return;
    const saved = localStorage.getItem(`genie_chat_${gigId}`);
    setMessages(saved ? JSON.parse(saved) : []);
  }, [gigId]);

  useEffect(() => {
    if (!gigId) return;
    localStorage.setItem(`genie_chat_${gigId}`, JSON.stringify(messages));
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, gigId]);

  // Subscribe to Supabase Realtime messages for this gig
  useEffect(() => {
    if (!gigId || !isSupabaseConfigured || !supabase) return;

    let active = true;

    const loadMessages = async () => {
      const { data, error } = await supabase
        .from('gig_messages')
        .select('*')
        .eq('gig_id', gigId)
        .order('created_at', { ascending: true });

      if (!error && data && active) {
        setMessages(data);
      }
    };

    loadMessages();

    const channel = supabase
      .channel(`chat_page:${gigId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'gig_messages',
          filter: `gig_id=eq.${gigId}`
        },
        (payload) => {
          const incoming = payload.new;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [gigId]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !gigId) return;

    const msg = {
      id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      gig_id: gigId,
      sender: currentUserName,
      text: trimmed,
      created_at: new Date().toISOString()
    };

    setMessages((prev) => [...prev, msg]);
    setText('');

    if (isSupabaseConfigured && supabase) {
      await supabase.from('gig_messages').insert([msg]);
    }
  };

  if (!activeGig) {
    return (
      <section className="section-stack">
        <div className="empty-state">
          No active chats yet. Accept a gig or wait for a runner to accept yours!
        </div>
        <button type="button" className="btn-primary" onClick={onBack}>
          ← Back to Available Gigs
        </button>
      </section>
    );
  }

  return (
    <section className="section-stack">
      {/* Top Bar of Dedicated Chat Section */}
      <div className="chat-page-header">
        <button type="button" className="btn-outline" onClick={onBack}>
          ← Back to Gigs
        </button>
        <span className="status-pill">LIVE CHAT</span>
      </div>

      {/* Switcher if multiple active/posted chats exist */}
      {gigs.length > 1 && (
        <div className="chip-scroll">
          {gigs.map((g) => {
            const partner = g.poster === currentUserName ? g.runner : g.poster;
            return (
              <button
                key={g.id}
                type="button"
                className={`chip ${g.id === activeGig.id ? 'chip-active' : ''}`}
                onClick={() => onSelectGig(g.id)}
              >
                {partner || 'Partner'} · {g.category}
              </button>
            );
          })}
        </div>
      )}

      {/* Full Dedicated Chat Window */}
      <div className="chat-page-card">
        <div className="chat-page-banner">
          <div>
            <span className="eyebrow">CHATTING WITH {otherUserName?.toUpperCase()}</span>
            <h3>{activeGig.title}</h3>
            <div className="chat-page-route">
              <PinIcon size={13} />
              <span>
                {activeGig.pickup} → {activeGig.dropoff} · ₹{activeGig.amount}
              </span>
            </div>
          </div>
          {activeGig.poster === currentUserName && posterOtps[activeGig.id] && (
            <div className="chat-otp-pill">OTP: {posterOtps[activeGig.id]}</div>
          )}
        </div>

        <div className="chat-page-messages">
          {messages.length === 0 ? (
            <div className="chat-empty">
              Say hi to <strong>{otherUserName}</strong> to coordinate pickup &amp; delivery!
            </div>
          ) : (
            messages.map((m) => {
              const isMine = m.sender === currentUserName;
              return (
                <div
                  key={m.id}
                  className={`chat-bubble-row ${isMine ? 'chat-mine' : 'chat-theirs'}`}
                >
                  <div className="chat-bubble">
                    <span className="chat-sender">{isMine ? 'You' : m.sender}</span>
                    <p>{m.text}</p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={handleSend} className="chat-page-form">
          <input
            type="text"
            placeholder={`Message ${otherUserName || 'partner'}...`}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="btn-lime-sm">
            Send →
          </button>
        </form>
      </div>
    </section>
  );
}
