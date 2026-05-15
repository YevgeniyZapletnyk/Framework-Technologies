import { createRedisCacheService } from '#services/redis-cache.service';
import {
  REDIS_KEYS,
  REDIS_TTL_SECONDS,
  getAccessBlacklistKey,
  getRefreshTokenKey,
} from '#constants/index';

describe('redis cache service', () => {
  it('stores and reads reference data as json', async () => {
    const redis = {
      get: vi.fn().mockResolvedValue(JSON.stringify([{ id: 1 }])),
      set: vi.fn(),
    };
    const service = createRedisCacheService({ redis });

    await expect(service.getReferenceData()).resolves.toEqual([{ id: 1 }]);
    await service.setReferenceData([{ id: 1 }]);

    expect(redis.set).toHaveBeenCalledWith(
      REDIS_KEYS.referenceData,
      JSON.stringify([{ id: 1 }]),
      'EX',
      REDIS_TTL_SECONDS.referenceData,
    );
  });

  it('invalidates cached paginated lists by scan pattern', async () => {
    const redis = {
      scan: vi
        .fn()
        .mockResolvedValueOnce(['1', ['items:v2:list:1']])
        .mockResolvedValueOnce(['0', ['items:v2:list:2']]),
      del: vi.fn(),
    };
    const service = createRedisCacheService({ redis });

    await service.invalidateItemsV2Lists();

    expect(redis.del).toHaveBeenCalledWith(
      'items:v2:list:1',
      'items:v2:list:2',
    );
  });

  it('works with refresh tokens and access token blacklist', async () => {
    const redis = {
      set: vi.fn(),
      get: vi.fn().mockResolvedValue('refresh-token'),
      del: vi.fn(),
      exists: vi.fn().mockResolvedValue(1),
    };
    const service = createRedisCacheService({ redis });

    await service.setRefreshToken(3, 'refresh-token');
    await expect(service.getRefreshToken(3)).resolves.toBe('refresh-token');
    await service.deleteRefreshToken(3);
    await service.blacklistAccessToken('jti-1', 30);
    await expect(service.isAccessTokenBlacklisted('jti-1')).resolves.toBe(true);

    expect(redis.set).toHaveBeenCalledWith(
      getRefreshTokenKey(3),
      'refresh-token',
      'EX',
      REDIS_TTL_SECONDS.refreshToken,
    );
    expect(redis.del).toHaveBeenCalledWith(getRefreshTokenKey(3));
    expect(redis.set).toHaveBeenCalledWith(
      getAccessBlacklistKey('jti-1'),
      '1',
      'EX',
      30,
    );
  });
});
