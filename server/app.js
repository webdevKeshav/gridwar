const express = require('express');
const cors = require('cors');

const gridRoutes = require('./routes/gridRoutes');
const playerRoutes = require('./routes/playerRoutes');
const statsRoutes = require('./routes/statsRoutes');
const errorHandler = require('./middleware/errorHandler');
const connectDB = require('./config/db');


const app = express();

connectDB();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


if (process.env.NODE_ENV === 'development') {
  app.use((req, _res, next) => {
    console.log(`[${req.method}] ${req.path}`);
    next();
  });
}


app.use('/api/grid', gridRoutes);
app.use('/api/players', playerRoutes);
app.use('/api/stats', statsRoutes);


app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});


app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});


app.use(errorHandler);

module.exports = app;
