const Player = require('../models/Player');
const Grid = require('../models/Grid');
const { TOTAL_CELLS } = require('../config/gridConfig');


const getLeaderboard = async (req, res, next) => {
  try {
    const players = await Player.find({})
      .sort({ currentTiles: -1 })
      .limit(20);

    const leaderboard = players.map((p, i) => ({
      rank: i + 1,
      ...p.toPublic(),
    }));

    res.json(leaderboard);
  } catch (err) {
    next(err);
  }
};


const getSummary = async (req, res, next) => {
  try {
    const grid = await Grid.findById('main');
    const playerCount = await Player.countDocuments({ isOnline: true });

    let claimed = 0;
    if (grid) {
      claimed = grid.cells.filter(c => c.ownerId !== null).length;
    }

    res.json({
      totalCells: TOTAL_CELLS,
      claimedCells: claimed,
      freeCells: TOTAL_CELLS - claimed,
      onlinePlayers: playerCount,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getLeaderboard, getSummary };
