import React from 'react';
import { GameProvider, useGame } from './context/GameContext';
import JoinModal from './components/JoinModal';
import Grid from './components/Grid';
import Header from './components/Header';
import Leaderboard from './components/Leaderboard';
import './App.css';

const GameBoard = () => {
  const { state } = useGame();

  return (
    <div className="app">
      <Header />
      <div className="main">
        <div className="grid-area">
          <Grid />
        </div>
        <aside className="sidebar">
          <Leaderboard />
        </aside>
      </div>
      {!state.joined && <JoinModal />}
    </div>
  );
};

const App = () => (
  <GameProvider>
    <GameBoard />
  </GameProvider>
);

export default App;
