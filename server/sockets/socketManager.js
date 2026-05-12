const { Server } = require('socket.io');
const Grid = require('../models/Grid');
const Player = require('../models/Player');
const { COOLDOWN_MS, TOTAL_CELLS } = require('../config/gridConfig');


const cooldowns = new Map();


const socketToSession = new Map();

const initSocket = (server) => {


  const isDev = process.env.NODE_ENV !== 'production';
  
  const io = new Server(server, {
    cors: {
      origin: isDev ? true : (process.env.CLIENT_URL || 'http://localhost:3000'),
      methods: ['GET', 'POST'],
      credentials: !isDev,
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    socket.on('player:join', async ({ sessionId, name, color }) => {
      if (!sessionId || !name || !color) return;

      socketToSession.set(socket.id, sessionId);


      await Player.findOneAndUpdate(
        { sessionId },
        { name: name.trim().slice(0, 20), color, isOnline: true, lastSeenAt: new Date() },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      let grid = await Grid.findById('main');
      if (!grid) grid = await Grid.create({ _id: 'main' });

      socket.emit('grid:state', { cells: grid.cells });

      const players = await Player.find({ isOnline: true });
      io.emit('players:update', players.map(p => p.toPublic()));

      console.log(`👤 Player joined: ${name} (${sessionId.slice(0, 8)}...)`);
    });


    socket.on('cell:claim', async ({ sessionId, cellIndex, name, color }) => {

      if (
        !sessionId ||
        typeof cellIndex !== 'number' ||
        cellIndex < 0 ||
        cellIndex >= TOTAL_CELLS
      ) {
        return socket.emit('cell:error', { message: 'Invalid claim request' });
      }


      const now = Date.now();


      const lastClaim = cooldowns.get(sessionId) || 0;
      if (now - lastClaim < COOLDOWN_MS) {
        const remaining = COOLDOWN_MS - (now - lastClaim);
        return socket.emit('cell:cooldown', { remaining });
      }

      try {

        let grid = await Grid.findById('main');

        if (!grid) grid = await Grid.create({ _id: 'main' });

        const cell = grid.cells[cellIndex];

        const previousOwner = cell.ownerId;

        grid.cells[cellIndex] = {
          index: cellIndex,
          ownerId: sessionId,
          ownerName: name,
          ownerColor: color,
          claimedAt: new Date(),
        };

        grid.markModified('cells');
        await grid.save();

        cooldowns.set(sessionId, now);

        const updateOps = { $inc: { totalClaims: 1 } };
        await Player.findOneAndUpdate({ sessionId }, updateOps);

        const allOwners = grid.cells.reduce((acc, c) => {

          if (c.ownerId) acc[c.ownerId] = (acc[c.ownerId] || 0) + 1;
          return acc;
        }, {});

        const affected = new Set([sessionId, previousOwner].filter(Boolean));
        for (const sid of affected) {


          await Player.findOneAndUpdate(
            { sessionId: sid },
            { currentTiles: allOwners[sid] || 0 }
          );
        }

        io.emit('cell:claimed', {
          cellIndex,
          ownerId: sessionId,
          ownerName: name,
          ownerColor: color,
          previousOwner,
          claimedAt: new Date().toISOString(),
        });


        const players = await Player.find({}).sort({ currentTiles: -1 }).limit(20);
        io.emit('leaderboard:update', players.map(p => p.toPublic()));

        console.log(`🟦 Cell ${cellIndex} claimed by ${name}`);
      } catch (err) {
        console.error('cell:claim error:', err.message);
        socket.emit('cell:error', { message: 'Server error, please retry' });
      }
    });

    socket.on('disconnect', async () => {
      const sessionId = socketToSession.get(socket.id);
      socketToSession.delete(socket.id);

      if (sessionId) {
        await Player.findOneAndUpdate(
          { sessionId },
          { isOnline: false, lastSeenAt: new Date() }
        );

        const players = await Player.find({ isOnline: true });
        io.emit('players:update', players.map(p => p.toPublic()));

        console.log(`🔌 Socket disconnected: ${socket.id}`);
      }
    });
  });

  return io;
};

module.exports = initSocket;
