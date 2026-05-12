import React from 'react';
import { useGame } from '../context/GameContext';
import './Leaderboard.css';

const TOTAL = 600;

const Leaderboard = () => {
  const { state } = useGame();
  const { leaderboard, me, players } = state;

  const list = leaderboard.length > 0 ? leaderboard : players.slice().sort((a, b) => b.currentTiles - a.currentTiles);

  return (
    <div className="lb-panel">
      <div className="lb-section">
        <h3 className="panel-label">Leaderboard</h3>
        {list.length === 0 ? (
          <p className="lb-empty">No claims yet. Be first!</p>
        ) : (
          <div className="lb-list">
            {list.slice(0, 10).map((p, i) => {
              const isMe = p.sessionId === me?.sessionId;
              const pct = Math.round((p.currentTiles / TOTAL) * 100);
              return (
                <div key={p.sessionId} className={`lb-row ${isMe ? 'me' : ''}`}>
                  <span className="lb-rank">#{i + 1}</span>
                  <div className="lb-swatch" style={{ background: p.color }} />
                  <div className="lb-info">
                    <span className="lb-name">{p.name}{isMe ? ' ★' : ''}</span>
                    <div className="lb-bar-track">
                      <div className="lb-bar-fill" style={{ width: `${pct}%`, background: p.color }} />
                    </div>
                  </div>
                  <span className="lb-tiles">{p.currentTiles}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {me && <MyStats />}

      <ActivityFeed />
    </div>
  );
};

const MyStats = () => {
  const { state } = useGame();
  const { me, cells, players } = state;
  const myTiles = cells.filter(c => c?.ownerId === me?.sessionId).length;
  const pct = Math.round((myTiles / 600) * 100);
  const myPlayer = players.find(p => p.sessionId === me?.sessionId);

  return (
    <div className="lb-section">
      <h3 className="panel-label">Your Stats</h3>
      <div className="my-stats">
        <div className="stat-row">
          <span>Tiles owned</span>
          <strong>{myTiles}</strong>
        </div>
        <div className="stat-row">
          <span>Territory</span>
          <strong>{pct}%</strong>
        </div>
        <div className="mini-bar-track">
          <div className="mini-bar-fill" style={{ width: `${pct}%`, background: me?.color }} />
        </div>
        <div className="stat-row">
          <span>Total claims</span>
          <strong>{myPlayer?.totalClaims ?? 0}</strong>
        </div>
      </div>
    </div>
  );
};

const ActivityFeed = () => {
  const { state } = useGame();
  const { activity } = state;

  return (
    <div className="lb-section activity-section">
      <h3 className="panel-label">Live Activity</h3>
      <div className="activity-list">
        {activity.length === 0 ? (
          <p className="lb-empty">Awaiting first move...</p>
        ) : (
          activity.map(item => (
            <div key={item.id} className={`activity-item ${item.wasMine ? 'stolen' : ''}`} style={{ borderColor: item.color }}>
              {item.msg}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
