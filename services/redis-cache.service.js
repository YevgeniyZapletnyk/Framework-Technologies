import {
  REDIS_TTL_SECONDS,
  getItemsV2ListCacheKey,
  getItemsV2ListCachePattern,
  getAccessBlacklistKey,
  getRefreshTokenKey,
  REDIS_KEYS,
} from '#constants/index';

async function scanKeys(redis, pattern) {
  let cursor = '0';
  const keys = [];

  do {
    const [nextCursor, batch] = await redis.scan(
      cursor,
      'MATCH',
      pattern,
      'COUNT',
      100,
    );

    cursor = nextCursor;
    keys.push(...batch);
  } while (cursor !== '0');

  return keys;
}

function createRedisCacheService({ redis }) {
  async function getJson(key) {
    const value = await redis.get(key);

    if (!value) {
      return null;
    }

    return JSON.parse(value);
  }

  async function setJson(key, value, ttlSeconds) {
    await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  }

  async function getReferenceData() {
    return getJson(REDIS_KEYS.referenceData);
  }

  async function setReferenceData(data) {
    await setJson(
      REDIS_KEYS.referenceData,
      data,
      REDIS_TTL_SECONDS.referenceData,
    );
  }

  async function getItemsV2List(params) {
    return getJson(getItemsV2ListCacheKey(params));
  }

  async function setItemsV2ListByKey(key, serializedPayload) {
    await redis.set(
      key,
      serializedPayload,
      'EX',
      REDIS_TTL_SECONDS.itemsV2List,
    );
  }

  async function invalidateItemsV2Lists() {
    const keys = await scanKeys(redis, getItemsV2ListCachePattern());

    if (keys.length === 0) {
      return;
    }

    await redis.del(...keys);
  }

  async function setRefreshToken(userId, token) {
    await redis.set(
      getRefreshTokenKey(userId),
      token,
      'EX',
      REDIS_TTL_SECONDS.refreshToken,
    );
  }

  async function getRefreshToken(userId) {
    return redis.get(getRefreshTokenKey(userId));
  }

  async function deleteRefreshToken(userId) {
    await redis.del(getRefreshTokenKey(userId));
  }

  async function blacklistAccessToken(jti, ttlSeconds) {
    await redis.set(getAccessBlacklistKey(jti), '1', 'EX', ttlSeconds);
  }

  async function isAccessTokenBlacklisted(jti) {
    const exists = await redis.exists(getAccessBlacklistKey(jti));
    return exists === 1;
  }

  return {
    getReferenceData,
    setReferenceData,
    getItemsV2List,
    setItemsV2ListByKey,
    invalidateItemsV2Lists,
    setRefreshToken,
    getRefreshToken,
    deleteRefreshToken,
    blacklistAccessToken,
    isAccessTokenBlacklisted,
  };
}

export { createRedisCacheService };
