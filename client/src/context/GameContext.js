import React, { createContext, useContext, useReducer, useCallback } from 'react';

const TOTAL_CELLS = 600;

const initialState = {

  me: null,          
  joined: false,


  cells: Array(TOTAL_CELLS).fill(null),  


  players: [],      

  leaderboard: [],

  cooldownUntil: 0,
  activity: [],      
  connectionStatus: 'disconnected', 
  flashCells: new Set(),

};

const gameReducer = (state, action) => {
  switch (action.type) {
    case 'SET_ME':
      return { ...state, me: action.payload, joined: true };

    case 'SET_CELLS': {
      const cells = Array(TOTAL_CELLS).fill(null);
      action.payload.forEach(c => {
        if (c.ownerId) {
          cells[c.index] = { ownerId: c.ownerId, ownerName: c.ownerName, ownerColor: c.ownerColor };
        }
      });
      return { ...state, cells };
    }

    case 'CLAIM_CELL': {
      const { cellIndex, ownerId, ownerName, ownerColor, previousOwner } = action.payload;
      const newCells = [...state.cells];
      newCells[cellIndex] = ownerId ? { ownerId, ownerName, ownerColor } : null;

      
      const isMe = ownerId === state.me?.sessionId;
      const wasMine = previousOwner === state.me?.sessionId;
      let msg = '';
      if (isMe && previousOwner) msg = `You took a tile from ${state.cells[cellIndex]?.ownerName || 'someone'}!`;
      else if (isMe) msg = `You claimed a tile`;
      else if (wasMine) msg = `${ownerName} stole your tile!`;
      else if (previousOwner) msg = `${ownerName} took a tile from ${state.cells[cellIndex]?.ownerName}`;
      else msg = `${ownerName} claimed a tile`;

      const entry = { id: Date.now() + Math.random(), msg, color: ownerColor, isMe, wasMine, ts: Date.now() };
      const activity = [entry, ...state.activity].slice(0, 8);

      const flashCells = new Set([cellIndex]);

      return { ...state, cells: newCells, activity, flashCells };
    }

    case 'CLEAR_FLASH':
      return { ...state, flashCells: new Set() };

    case 'SET_PLAYERS':
      return { ...state, players: action.payload };

    case 'SET_LEADERBOARD':
      return { ...state, leaderboard: action.payload };

    case 'SET_COOLDOWN':
      return { ...state, cooldownUntil: action.payload };

    case 'SET_CONNECTION':
      return { ...state, connectionStatus: action.payload };

    default:
      return state;
  }
};

const GameContext = createContext(null);

export const GameProvider = ({ children }) => {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const claimCell = useCallback((cellIndex) => {
    dispatch({ type: 'CLAIM_CELL_LOCAL', payload: cellIndex });
  }, []);

  return (
    <GameContext.Provider value={{ state, dispatch, claimCell }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
};
