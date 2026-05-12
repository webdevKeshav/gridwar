import React, { useCallback, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { useSocket } from '../hooks/useSocket';
import { useCooldown } from '../hooks/useCooldown';
import './Grid.css';

const COLS = 30;
const ROWS = 20;
const TOTAL = COLS * ROWS;

const Grid = () => {


  const { state } = useGame();
  const { claimCell } = useSocket();
  const { active: onCooldown, progress, remaining } = useCooldown();
  const tooltipRef = useRef(null);
  const tooltipTimeout = useRef(null);

  const handleCellClick = useCallback((idx) => {

    if (!state.joined || onCooldown) return;
    const cell = state.cells[idx];


    if (cell && cell.ownerId === state.me?.sessionId) return;
    claimCell(idx);
    
  }, [state.joined, state.cells, state.me, onCooldown, claimCell]);

  const handleMouseEnter = (e, idx) => {
    const cell = state.cells[idx];
    if (!cell) return;
    if (tooltipTimeout.current) clearTimeout(tooltipTimeout.current);
    tooltipTimeout.current = setTimeout(() => {
      if (tooltipRef.current) {
        const rect = e.target.getBoundingClientRect();
        tooltipRef.current.style.left = `${rect.left + rect.width / 2}px`;
        tooltipRef.current.style.top = `${rect.top - 34}px`;
        tooltipRef.current.textContent = cell.ownerName + "'s tile";
        tooltipRef.current.style.opacity = '1';
        tooltipRef.current.style.borderColor = cell.ownerColor;
      }
    }, 180);
  };

  const handleMouseLeave = () => {
    if (tooltipTimeout.current) clearTimeout(tooltipTimeout.current);
    if (tooltipRef.current) tooltipRef.current.style.opacity = '0';
  };

  const secondsLeft = (remaining / 1000).toFixed(1);

  return (
    <div className="grid-wrapper">
      <div className={`grid-container ${onCooldown ? 'on-cooldown' : ''}`}>
        {Array.from({ length: TOTAL }, (_, i) => {
          const cell = state.cells[i];
          const isFlash = state.flashCells.has(i);
          const isMine = cell?.ownerId === state.me?.sessionId;
          return (
            <div
              key={i}
              className={`cell ${cell ? 'claimed' : ''} ${isFlash ? 'flash' : ''} ${isMine ? 'mine' : ''} ${onCooldown ? 'locked' : ''}`}
              style={cell ? { background: cell.ownerColor } : {}}
              onClick={() => handleCellClick(i)}
              onMouseEnter={(e) => handleMouseEnter(e, i)}
              onMouseLeave={handleMouseLeave}
            />
          );
        })}
      </div>

      {onCooldown && (
        <div className="cooldown-overlay">
          <div className="cooldown-bar-track">
            <div className="cooldown-bar-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="cooldown-label">{secondsLeft}s</span>
        </div>
      )}

      <div className="tooltip" ref={tooltipRef} />
    </div>
  );
};

export default Grid;
