const { createClient } = require('redis');
const logger = require('../utils/logger');

let redisClient;

const connectRedis = async () => {
  redisClient = createClient({
    url: `redis://${process.env.REDIS_HOST || '127.0.0.1'}:${process.env.REDIS_PORT || 6379}`
  });

  redisClient.on('error', (err) => logger.warn(`Redis Client Error: ${err.message}. Caching will be disabled.`));
  redisClient.on('connect', () => logger.info('Redis Connected successfully'));

  try {
    await redisClient.connect();
  } catch (err) {
    logger.warn('Could not connect to Redis, application will fallback to database directly.');
    // Set redisClient to null to act as a flag that cache is unavailable
    redisClient = null; 
  }
};

const getRedisClient = () => redisClient;

module.exports = { connectRedis, getRedisClient };
