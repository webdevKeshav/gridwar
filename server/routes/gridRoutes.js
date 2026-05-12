const express = require('express');
const router = express.Router();
const { getGrid, resetGrid } = require('../controllers/gridController');

router.get('/', getGrid);
router.post('/reset', resetGrid);

module.exports = router;
