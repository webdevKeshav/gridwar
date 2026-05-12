import { useEffect, useRef, useCallback } from 'react';
import { connectSocket, getSocket } from '../utils/socket';
import { useGame } from '../context/GameContext';

const COOLDOWN_MS = 1500;

let listenersRegistered = false;
let dispatchRef = null;


const registerListeners = (socket) => {
  if (listenersRegistered) return;
  listenersRegistered = true;

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id);
    dispatchRef?.({ type: 'SET_CONNECTION', payload: 'connected' });
  });

  socket.on('disconnect', (reason) => {
    console.warn('Socket disconnected:', reason);
    dispatchRef?.({ type: 'SET_CONNECTION', payload: 'disconnected' });
  });

  socket.on('connect_error', (err) => {
    console.error('Socket connect_error:', err.message);
    dispatchRef?.({ type: 'SET_CONNECTION', payload: 'connecting' });
  });

  socket.on('grid:state', ({ cells }) => {
    dispatchRef?.({ type: 'SET_CELLS', payload: cells });
  });

  socket.on('cell:claimed', (payload) => {
    dispatchRef?.({ type: 'CLAIM_CELL', payload });
    setTimeout(() => dispatchRef?.({ type: 'CLEAR_FLASH' }), 400);
  });

  socket.on('players:update', (players) => {
    dispatchRef?.({ type: 'SET_PLAYERS', payload: players });
  });

  socket.on('leaderboard:update', (leaderboard) => {
    dispatchRef?.({ type: 'SET_LEADERBOARD', payload: leaderboard });
  });

  socket.on('cell:cooldown', ({ remaining }) => {
    dispatchRef?.({ type: 'SET_COOLDOWN', payload: Date.now() + remaining });
  });

  socket.on('cell:error', ({ message }) => {
    console.warn('Cell error:', message);
  });
};

export const useSocket = () => {
  const { state, dispatch } = useGame();
  const cooldownTimer = useRef(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  dispatchRef = dispatch;

  useEffect(() => {
    const socket = connectSocket();
    registerListeners(socket);

    if (socket.connected) {
      dispatch({ type: 'SET_CONNECTION', payload: 'connected' });
    }

  }, []);

  const joinGame = useCallback((sessionId, name, color) => {
    const socket = getSocket();


    dispatch({ type: 'SET_ME', payload: { sessionId, name, color } });
    if (!socket.connected) {
      dispatch({ type: 'SET_CONNECTION', payload: 'connecting' });
    }
    socket.emit('player:join', { sessionId, name, color });
  }, [dispatch]);

  const claimCell = useCallback((cellIndex) => {
    const { me, cooldownUntil } = stateRef.current;
    if (!me) return;

    const now = Date.now();
    if (now < cooldownUntil) return;

    
    dispatch({ type: 'SET_COOLDOWN', payload: now + COOLDOWN_MS });
    if (cooldownTimer.current) clearTimeout(cooldownTimer.current);
    cooldownTimer.current = setTimeout(() => {
      dispatch({ type: 'SET_COOLDOWN', payload: 0 });
    }, COOLDOWN_MS);

    const socket = getSocket();
    socket.emit('cell:claim', {
      sessionId: me.sessionId,
      cellIndex,
      name: me.name,
      color: me.color,
    });
  }, [dispatch]);

  return { joinGame, claimCell };
};
