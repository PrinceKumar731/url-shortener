const express = require('express');

const { getShortUrlStats } = require('../controllers/urlController');

const router = express.Router();

router.get('/stats/:code', getShortUrlStats);

module.exports = router;
