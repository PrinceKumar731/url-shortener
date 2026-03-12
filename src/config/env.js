function requireEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not configured.`);
  }

  return value;
}

const env = {
  baseUrl: requireEnv('BASE_URL'),
  mongoUri: requireEnv('MONGO_URI'),
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 100,
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  redisTtlSeconds: Number(process.env.REDIS_TTL_SECONDS) || 3600,
  redisUrl: process.env.REDIS_URL || '',
};

module.exports = env;
