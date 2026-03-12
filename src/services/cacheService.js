const { getRedisClient } = require('../config/redis');
const env = require('../config/env');

const ttlSeconds = env.redisTtlSeconds;

function getCodeKey(code) {
  return `short-url:${code}`;
}

async function get(code) {
  const client = getRedisClient();

  if (!client) {
    return null;
  }

  const value = await client.get(getCodeKey(code));
  return value ? JSON.parse(value) : null;
}

async function set(code, payload, ttl = ttlSeconds) {
  const client = getRedisClient();

  if (!client) {
    return;
  }

  await client.set(getCodeKey(code), JSON.stringify(payload), {
    EX: ttl,
  });
}

async function del(code) {
  const client = getRedisClient();

  if (!client) {
    return;
  }

  await client.del(getCodeKey(code));
}

module.exports = {
  del,
  get,
  set,
};
