# GridWar 

Real-time territory battle game. Claim tiles, steal from enemies, dominate the grid.
Built with MongoDB + Express + React + Node.js + Socket.io (MERN stack).

## Project Structure

```
gridwar/
├── server/                     # Backend (Express + Socket.io + MongoDB)
│   ├── config/
│   │   ├── db.js               # MongoDB connection
│   │   └── gridConfig.js       # Game constants (grid size, cooldown, etc.)
│   ├── controllers/
│   │   ├── gridController.js   # Grid REST logic
│   │   ├── playerController.js # Player registration logic
│   │   └── statsController.js  # Leaderboard & stats logic
│   ├── middleware/
│   │   └── errorHandler.js     # Global error handler
│   ├── models/
│   │   ├── Grid.js             # Mongoose Grid schema (singleton)
│   │   └── Player.js           # Mongoose Player schema
│   ├── routes/
│   │   ├── gridRoutes.js
│   │   ├── playerRoutes.js
│   │   └── statsRoutes.js
│   ├── sockets/
│   │   └── socketManager.js    # All Socket.io event handlers
│   ├── app.js                  # Express app + middleware
│   ├── index.js                # Server entry point
│   └── .env                    # Environment variables
│
└── client/                     # Frontend (React)
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── Grid.js         # The 30×20 battle grid
        │   ├── Header.js       # Top bar with stats
        │   ├── JoinModal.js    # Name + color picker on entry
        │   └── Leaderboard.js  # Sidebar with ranks + activity
        ├── context/
        │   └── GameContext.js  # Global state (useReducer)
        ├── hooks/
        │   ├── useSocket.js    # All socket event handling
        │   └── useCooldown.js  # Cooldown timer hook
        ├── utils/
        │   ├── api.js          # REST API helpers
        │   └── socket.js       # Socket.io singleton
        ├── App.js
        └── index.js
```

## Prerequisites

- Node.js 18+
- MongoDB running locally (`mongod`) OR a MongoDB Atlas URI

## Quick Start

npm install

npm run install:all

Edit `server/.env`:

If using MongoDB Atlas, replace `MONGO_URI` with your connection string.

npm run dev

This starts both the backend (port 5000) and the React frontend (port 3000) concurrently.

 Frontend: http://localhost:3000
 Backend API: http://localhost:5000/api
 Health check: http://localhost:5000/api/health

## How to Play

1. Open http://localhost:3000 in your browser
2. Pick a name and color, then click **Enter Battle**
3. Click any tile on the grid to claim it
4. Open the same URL in another tab/browser to play as a second player
5. Watch tiles update in real time across all open windows!