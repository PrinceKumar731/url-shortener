const express = require('express');

const { redirectToOriginalUrl } = require('../controllers/urlController');

const router = express.Router();

router.get('/:code', redirectToOriginalUrl);

module.exports = router;
