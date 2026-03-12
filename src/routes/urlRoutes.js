const express = require('express');

const { createShortUrl, getAnalyticsOverview } = require('../controllers/urlController');

const router = express.Router();

router.post('/shorten', createShortUrl);
router.get('/analytics/overview', getAnalyticsOverview);

module.exports = router;
