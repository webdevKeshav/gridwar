const BASE = 'https://gridwar-phi.vercel.app/api';

const request = async (path, options = {}) => {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  return res.json();
};

export const api = {
  getGrid: () => request('/grid'),
  resetGrid: () => request('/grid/reset', { method: 'POST' }),
  joinGame: (data) => request('/players/join', { method: 'POST', body: JSON.stringify(data) }),
  getPlayers: () => request('/players'),
  getLeaderboard: () => request('/stats/leaderboard'),
  getSummary: () => request('/stats/summary'),
};
