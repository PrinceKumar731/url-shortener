const { createClient } = require('redis');

const env = require('./env');
const logger = require('../utils/logger');

let redisClient = null;
let redisReady = false;

async function connectRedis() {
  if (!env.redisUrl) {
    logger.warn('REDIS_URL is not configured. Continuing without cache.');
    return null;
  }

  redisClient = createClient({ url: env.redisUrl });

  redisClient.on('error', (error) => {
    redisReady = false;
    logger.error(`Redis error: ${error.message}`);
  });

  redisClient.on('ready', () => {
    redisReady = true;
    logger.info('Redis connected');
  });

  try {
    await redisClient.connect();
  } catch (error) {
    redisReady = false;
    logger.warn(`Redis unavailable. Continuing without cache: ${error.message}`);
  }

  return redisClient;
}

function getRedisClient() {
  return redisReady ? redisClient : null;
}

async function disconnectRedis() {
  if (redisClient && redisClient.isOpen) {
    await redisClient.quit();
  }
}

module.exports = {
  connectRedis,
  disconnectRedis,
  getRedisClient,
};
