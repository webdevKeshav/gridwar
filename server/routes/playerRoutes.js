const express = require('express');
const router = express.Router();
const { joinGame, getPlayers, getPlayer } = require('../controllers/playerController');

router.post('/join', joinGame);
router.get('/', getPlayers);
router.get('/:sessionId', getPlayer);

module.exports = router;
