require('dotenv').config();

const app = require('./app');
const connectDatabase = require('./config/db');
const env = require('./config/env');
const { connectRedis, disconnectRedis } = require('./config/redis');
const logger = require('./utils/logger');

async function startServer() {
  await connectDatabase();
  await connectRedis();

  const server = app.listen(env.port, () => {
    logger.info(`Server listening on port ${env.port}`);
  });

  const shutdown = async (signal) => {
    logger.info(`Received ${signal}. Shutting down gracefully.`);
    server.close(async () => {
      await disconnectRedis();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((error) => {
  logger.error(`Startup failed: ${error.message}`);
  process.exit(1);
});
