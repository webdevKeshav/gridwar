import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { api } from '../utils/api';
import { useSocket } from '../hooks/useSocket';
import './JoinModal.css';

const COLORS = [
  '#e24b4a', '#378add', '#1d9e75', '#ba7517',
  '#d4537e', '#7f77dd', '#22c55e', '#f97316',
  '#06b6d4', '#a855f7', '#ec4899', '#84cc16',
];

const ADJECTIVES = ['Swift', 'Bold', 'Fierce', 'Calm', 'Wild', 'Sly', 'Keen', 'Dark', 'Iron'];
const NOUNS = ['Fox', 'Bear', 'Wolf', 'Eagle', 'Tiger', 'Shark', 'Hawk', 'Raven', 'Viper'];
const randName = () =>
  ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)] +
  NOUNS[Math.floor(Math.random() * NOUNS.length)];

const JoinModal = () => {
  const [name, setName] = useState(randName());
  const [color, setColor] = useState(COLORS[Math.floor(Math.random() * COLORS.length)]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { joinGame } = useSocket();

  const handleJoin = async () => {
    const trimmed = name.trim();
    if (!trimmed) return setError('Please enter a name');
    setLoading(true);
    setError('');
    try {
      const sessionId = uuidv4();
      await api.joinGame({ sessionId, name: trimmed, color });
      joinGame(sessionId, trimmed, color);
    } catch (err) {
      setError('Could not connect. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-header">
          <div className="modal-logo">
            <span className="logo-dot" />
            GridWar
          </div>
          <p className="modal-sub">Real-time territory battle. Claim tiles.</p>
        </div>

        <div className="modal-field">
          <label>Your name</label>
          <div className="name-row">
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
              maxLength={20}
              autoFocus
              placeholder="Enter your name..."
            />
            <button className="btn-ghost" onClick={() => setName(randName())} title="Random name">↺</button>
          </div>
        </div>

        <div className="modal-field">
          <label>Your color</label>
          <div className="color-grid">
            {COLORS.map(c => (
              <button
                key={c}
                className={`color-btn ${color === c ? 'selected' : ''}`}
                style={{ background: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
        </div>

        {error && <p className="modal-error">{error}</p>}

        <button className="btn-join" onClick={handleJoin} disabled={loading}>
          {loading ? 'Connecting...' : 'Enter Battle →'}
        </button>

        <p className="modal-hint">Opens in real-time — share this page with others to play together</p>
      </div>
    </div>
  );
};

export default JoinModal;
