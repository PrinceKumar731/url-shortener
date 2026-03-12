const { nanoid } = require('nanoid');

const env = require('../config/env');
const Url = require('../models/urlModel');
const cacheService = require('./cacheService');
const ApiError = require('../utils/apiError');
const { normalizeUrl, validateCreatePayload, validateShortCode } = require('../utils/validators');

const DEFAULT_CODE_LENGTH = 7;

function buildShortUrl(code) {
  return `${env.baseUrl}/${code}`;
}

async function generateUniqueCode(customCode) {
  if (customCode) {
    validateShortCode(customCode);
    const existing = await Url.findOne({ code: customCode }).lean();

    if (existing) {
      throw new ApiError(409, 'Custom short code is already in use.');
    }

    return customCode;
  }

  let code = nanoid(DEFAULT_CODE_LENGTH);
  let exists = await Url.exists({ code });

  while (exists) {
    code = nanoid(DEFAULT_CODE_LENGTH);
    exists = await Url.exists({ code });
  }

  return code;
}

async function createShortUrl(payload) {
  const { url, customCode, expiresAt } = validateCreatePayload(payload);
  const normalizedUrl = normalizeUrl(url);

  if (!customCode && !expiresAt) {
    const existing = await Url.findOne({
      originalUrl: normalizedUrl,
      expiresAt: null,
    }).lean();

    if (existing) {
      return {
        code: existing.code,
        expiresAt: existing.expiresAt,
        isNew: false,
        originalUrl: existing.originalUrl,
        shortUrl: buildShortUrl(existing.code),
      };
    }
  }

  const code = await generateUniqueCode(customCode);

  const created = await Url.create({
    code,
    expiresAt: expiresAt || null,
    originalUrl: normalizedUrl,
  });

  await cacheService.set(code, {
    originalUrl: created.originalUrl,
    expiresAt: created.expiresAt,
  });

  return {
    code: created.code,
    expiresAt: created.expiresAt,
    isNew: true,
    originalUrl: created.originalUrl,
    shortUrl: buildShortUrl(created.code),
  };
}

async function resolveShortCode(code) {
  validateShortCode(code);

  const cached = await cacheService.get(code);

  if (cached) {
    if (cached.expiresAt && new Date(cached.expiresAt) < new Date()) {
      await cacheService.del(code);
      throw new ApiError(410, 'Short URL has expired.');
    }

    await Url.updateOne(
      { code },
      { $inc: { clicks: 1 }, $set: { lastAccessed: new Date() } }
    );

    return cached.originalUrl;
  }

  const url = await Url.findOne({ code });

  if (!url) {
    throw new ApiError(404, 'Short URL not found.');
  }

  if (url.expiresAt && url.expiresAt < new Date()) {
    await cacheService.del(code);
    throw new ApiError(410, 'Short URL has expired.');
  }

  url.clicks += 1;
  url.lastAccessed = new Date();
  await url.save();

  await cacheService.set(code, {
    originalUrl: url.originalUrl,
    expiresAt: url.expiresAt,
  });

  return url.originalUrl;
}

async function getStatsByCode(code) {
  validateShortCode(code);

  const url = await Url.findOne({ code }).lean();

  if (!url) {
    throw new ApiError(404, 'Short URL not found.');
  }

  return {
    code: url.code,
    originalUrl: url.originalUrl,
    clicks: url.clicks,
    createdAt: url.createdAt,
    lastAccessed: url.lastAccessed,
    expiresAt: url.expiresAt,
    shortUrl: buildShortUrl(url.code),
  };
}

async function getAnalyticsOverview() {
  const [summary] = await Url.aggregate([
    {
      $group: {
        _id: null,
        totalUrls: { $sum: 1 },
        totalClicks: { $sum: '$clicks' },
      },
    },
  ]);

  const recentUrls = await Url.find()
    .sort({ createdAt: -1 })
    .limit(10)
    .select('code originalUrl clicks createdAt lastAccessed expiresAt')
    .lean();

  return {
    totalUrls: summary ? summary.totalUrls : 0,
    totalClicks: summary ? summary.totalClicks : 0,
    recentUrls: recentUrls.map((item) => ({
      ...item,
      shortUrl: buildShortUrl(item.code),
    })),
  };
}

module.exports = {
  createShortUrl,
  getAnalyticsOverview,
  getStatsByCode,
  resolveShortCode,
};
