const express = require('express');
const router = express.Router();
const { getLeaderboard, getSummary } = require('../controllers/statsController');

router.get('/leaderboard', getLeaderboard);
router.get('/summary', getSummary);

module.exports = router;
