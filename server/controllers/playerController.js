const Player = require('../models/Player');


const joinGame = async (req, res, next) => {
  try {
    const { sessionId, name, color } = req.body;

    if (!sessionId || !name || !color) {
      return res.status(400).json({ error: 'sessionId, name, and color are required' });
    }


    const player = await Player.findOneAndUpdate(
      { sessionId },
      {
        name: name.trim().slice(0, 20),
        color,
        isOnline: true,
        lastSeenAt: new Date(),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json(player.toPublic());
  } catch (err) {
    next(err);
  }
};

const getPlayers = async (req, res, next) => {
  try {
    const players = await Player.find({ isOnline: true }).sort({ currentTiles: -1 });
    res.json(players.map(p => p.toPublic()));
  } catch (err) {
    next(err);
  }
};



const getPlayer = async (req, res, next) => {
  try {
    const player = await Player.findOne({ sessionId: req.params.sessionId });
    if (!player) return res.status(404).json({ error: 'Player not found' });
    res.json(player.toPublic());
  } catch (err) {
    next(err);
  }
};

module.exports = { joinGame, getPlayers, getPlayer };
