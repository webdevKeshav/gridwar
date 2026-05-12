import React from 'react';
import { useGame } from '../context/GameContext';
import { api } from '../utils/api';
import './Header.css';

const TOTAL = 600;

const Header = () => {
  const { state } = useGame();
  const { me, cells, players, connectionStatus } = state;

  const claimed = cells.filter(Boolean).length;
  const online = players.filter(p => p.isOnline).length;

  const handleReset = async () => {
    if (!window.confirm('Reset the entire grid?')) return;
    try {
      await api.resetGrid();
    } catch (e) {
      console.warn('Reset failed', e);
    }
  };

  return (
    <header className="header">
      <div className="header-left">
        <div className="logo">
          <span className="logo-pulse" />
          GridWar
        </div>
        <span className={`status-badge ${connectionStatus}`}>
          {connectionStatus === 'connected' ? '● LIVE' : connectionStatus === 'connecting' ? '◌ CONNECTING' : '○ OFFLINE'}
        </span>
      </div>

      <div className="header-stats">
        <div className="hstat">
          <span className="hstat-label">Tiles</span>
          <span className="hstat-val">{claimed}/{TOTAL}</span>
        </div>
        <div className="hstat">
          <span className="hstat-label">Online</span>
          <span className="hstat-val">{online}</span>
        </div>
        <div className="hstat">
          <span className="hstat-label">Free</span>
          <span className="hstat-val">{TOTAL - claimed}</span>
        </div>
      </div>

      <div className="header-right">
        {me && (
          <div className="me-badge">
            <div className="me-swatch" style={{ background: me.color }} />
            <span>{me.name}</span>
          </div>
        )}
        <button className="reset-btn" onClick={handleReset} title="Reset grid">↺ Reset</button>
      </div>
    </header>
  );
};

export default Header;
