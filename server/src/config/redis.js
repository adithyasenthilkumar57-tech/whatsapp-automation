const Redis = require('ioredis');
const config = require('./index');
const logger = require('../utils/logger');

let redis = null;

/**
 * Initialize Redis client with graceful fallback.
 * If Redis is unavailable, the app continues without caching/queues.
 */
function getRedisClient() {
  if (redis) return redis;

  if (!config.redisUrl) {
    logger.warn('Redis URL not configured. Running without Redis.');
    return null;
  }

  try {
    redis = new Redis(config.redisUrl, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 3) {
          logger.warn('Redis connection failed after 3 retries. Running without Redis.');
          return null; // Stop retrying
        }
        return Math.min(times * 200, 2000);
      },
      lazyConnect: true,
    });

    redis.on('connect', () => {
      logger.info('Redis connected successfully');
    });

    redis.on('error', (err) => {
      logger.error('Redis error:', err.message);
    });

    redis.connect().catch(() => {
      logger.warn('Redis connection failed. Running without Redis.');
      redis = null;
    });

    return redis;
  } catch (err) {
    logger.warn('Redis initialization failed:', err.message);
    return null;
  }
}

module.exports = { getRedisClient };
