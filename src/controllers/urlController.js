const urlService = require('../services/urlService');
const asyncHandler = require('../utils/asyncHandler');

const createShortUrl = asyncHandler(async (req, res) => {
  const result = await urlService.createShortUrl(req.body);

  res.status(result.isNew ? 201 : 200).json({
    shortUrl: result.shortUrl,
    code: result.code,
    originalUrl: result.originalUrl,
    expiresAt: result.expiresAt,
  });
});

const redirectToOriginalUrl = asyncHandler(async (req, res) => {
  const originalUrl = await urlService.resolveShortCode(req.params.code);
  res.redirect(302, originalUrl);
});

const getShortUrlStats = asyncHandler(async (req, res) => {
  const stats = await urlService.getStatsByCode(req.params.code);
  res.status(200).json(stats);
});

const getAnalyticsOverview = asyncHandler(async (_req, res) => {
  const overview = await urlService.getAnalyticsOverview();
  res.status(200).json(overview);
});

module.exports = {
  createShortUrl,
  getAnalyticsOverview,
  getShortUrlStats,
  redirectToOriginalUrl,
};
