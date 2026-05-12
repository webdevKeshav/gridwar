const Grid = require('../models/Grid');
const Player = require('../models/Player');
const { TOTAL_CELLS } = require('../config/gridConfig');


const getGrid = async (req, res, next) => {
  try {
    let grid = await Grid.findById('main');
    if (!grid) {
      grid = await Grid.create({ _id: 'main' });
    }
    res.json({ cells: grid.cells, updatedAt: grid.updatedAt });
  } catch (err) {
    next(err);
  }
};


const resetGrid = async (req, res, next) => {
  try {
    const blankCells = Array.from({ length: TOTAL_CELLS }, (_, i) => ({
      index: i,
      ownerId: null,
      ownerName: null,
      ownerColor: null,
      claimedAt: null,
    }));

    await Grid.findByIdAndUpdate(
      'main',
      { cells: blankCells, updatedAt: new Date() },
      { upsert: true, new: true }
    );


    await Player.updateMany({}, { currentTiles: 0 });

    res.json({ message: 'Grid reset successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getGrid, resetGrid };
