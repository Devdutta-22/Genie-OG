import React, { useState, useEffect, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase.js';

export function GigChatBox({ gigId, currentUserName, otherUserName, dark = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem(`genie_chat_${gigId}`);
    return saved ? JSON.parse(saved) : [];
  });

  const endRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(`genie_chat_${gigId}`, JSON.stringify(messages));
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, gigId, isOpen]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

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
      .channel(`chat:${gigId}`)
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
    if (!trimmed) return;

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

  return (
    <div className={`chat-wrap ${dark ? 'chat-wrap-dark' : ''}`}>
      <button
        type="button"
        className="btn-outline chat-toggle-btn"
        onClick={() => setIsOpen((v) => !v)}
      >
        <span>{isOpen ? 'Hide Chat' : `Chat with ${otherUserName || 'Partner'}`}</span>
        {messages.length > 0 && <span className="chat-count">{messages.length}</span>}
      </button>

      {isOpen && (
        <div className="chat-panel">
          <div className="chat-messages">
            {messages.length === 0 ? (
              <div className="chat-empty">
                No messages yet. Say hi to {otherUserName || 'coordinate pickup'}!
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

          <form onSubmit={handleSend} className="chat-form">
            <input
              type="text"
              placeholder={`Message ${otherUserName || 'partner'}...`}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button type="submit" className="btn-lime-sm">
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
