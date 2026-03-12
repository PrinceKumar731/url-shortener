const validator = require('validator');

const ApiError = require('./apiError');

function normalizeUrl(url) {
  return validator.normalizeURL(url, {
    force_protocol: true,
    strip_hash: false,
    strip_www: false,
    remove_trailing_slash: false,
  });
}

function validateShortCode(code) {
  if (!code || !/^[A-Za-z0-9_-]{4,32}$/.test(code)) {
    throw new ApiError(400, 'Invalid short code format.');
  }
}

function validateCreatePayload(payload) {
  const { url, customCode, expiresAt } = payload || {};

  if (!url || typeof url !== 'string') {
    throw new ApiError(400, 'A valid url field is required.');
  }

  if (!validator.isURL(url, { require_protocol: true })) {
    throw new ApiError(400, 'Invalid URL.');
  }

  if (customCode !== undefined) {
    if (typeof customCode !== 'string') {
      throw new ApiError(400, 'customCode must be a string.');
    }

    validateShortCode(customCode);
  }

  let parsedExpiry = null;

  if (expiresAt !== undefined && expiresAt !== null) {
    parsedExpiry = new Date(expiresAt);

    if (Number.isNaN(parsedExpiry.getTime())) {
      throw new ApiError(400, 'expiresAt must be a valid ISO date.');
    }

    if (parsedExpiry <= new Date()) {
      throw new ApiError(400, 'expiresAt must be in the future.');
    }
  }

  return {
    customCode: customCode ? customCode.trim() : undefined,
    expiresAt: parsedExpiry,
    url: url.trim(),
  };
}

module.exports = {
  normalizeUrl,
  validateCreatePayload,
  validateShortCode,
};
