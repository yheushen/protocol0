import { describe, it, expect } from 'vitest';
import { DEFAULT_LIMITS, limitsFromEnv, settingsFromArgs } from '../src/config.js';

describe('limitsFromEnv', () => {
  it('gives the defaults when no value is set', () => {
    const l = limitsFromEnv({});
    expect(l).toMatchObject({
      maxItemBytes: DEFAULT_LIMITS.maxItemBytes,
      maxBoxItems: DEFAULT_LIMITS.maxBoxItems,
      writesPerMinuteAddress: DEFAULT_LIMITS.writesPerMinuteAddress,
    });
    expect(l.trustProxyHeader).toBeUndefined();
  });

  it('lets each limit be set by an environment value', () => {
    const l = limitsFromEnv({
      RELAY_MAX_ITEM_BYTES: '10',
      RELAY_MAX_BOX_ITEMS: '11',
      RELAY_MAX_BOX_BYTES: '12',
      RELAY_MAX_BOXES: '13',
      RELAY_MAX_TOTAL_BYTES: '14',
      RELAY_MAX_BODY_BYTES: '15',
      RELAY_WRITES_PER_MINUTE_ADDRESS: '16',
      RELAY_WRITES_PER_MINUTE_BOX: '17',
      RELAY_TRUST_PROXY_HEADER: 'Fly-Client-IP',
    });
    expect(l).toMatchObject({
      maxItemBytes: 10,
      maxBoxItems: 11,
      maxBoxBytes: 12,
      maxBoxes: 13,
      maxTotalBytes: 14,
      maxBodyBytes: 15,
      writesPerMinuteAddress: 16,
      writesPerMinuteBox: 17,
      trustProxyHeader: 'fly-client-ip',
    });
  });

  it('refuses a value that is not a whole number above 0, and says which one', () => {
    expect(() => limitsFromEnv({ RELAY_MAX_BOXES: 'many' })).toThrow(/RELAY_MAX_BOXES/);
    expect(() => limitsFromEnv({ RELAY_MAX_BOXES: '0' })).toThrow(/RELAY_MAX_BOXES/);
    expect(() => limitsFromEnv({ RELAY_MAX_BOXES: '-5' })).toThrow(/RELAY_MAX_BOXES/);
  });
});

describe('settingsFromArgs', () => {
  it('uses 8080, 0.0.0.0, no folder and no limits by default', () => {
    expect(settingsFromArgs([], {})).toEqual({ production: false, port: 8080, host: '0.0.0.0', dir: undefined, limits: undefined });
  });

  it('turns production on by --production or RELAY_MODE=production, with limits', () => {
    expect(settingsFromArgs(['--production'], {}).production).toBe(true);
    const s = settingsFromArgs([], { RELAY_MODE: 'production' });
    expect(s.production).toBe(true);
    expect(s.limits?.maxItemBytes).toBe(DEFAULT_LIMITS.maxItemBytes);
    expect(settingsFromArgs([], { RELAY_MODE: 'development' }).production).toBe(false);
  });

  it('takes the port from PORT, then --port, then 8080', () => {
    expect(settingsFromArgs(['--port', '9000'], { PORT: '7000' }).port).toBe(7000);
    expect(settingsFromArgs(['--port', '9000'], {}).port).toBe(9000);
    expect(settingsFromArgs([], {}).port).toBe(8080);
    expect(() => settingsFromArgs([], { PORT: 'abc' })).toThrow(/PORT/);
  });

  it('takes the host from HOST or --host and the folder from RELAY_DIR or --dir', () => {
    expect(settingsFromArgs([], { HOST: '127.0.0.1' }).host).toBe('127.0.0.1');
    expect(settingsFromArgs(['--host', '10.0.0.1'], {}).host).toBe('10.0.0.1');
    expect(settingsFromArgs([], { RELAY_DIR: '/data' }).dir).toBe('/data');
    expect(settingsFromArgs(['--dir', './d'], {}).dir).toBe('./d');
    expect(settingsFromArgs(['--dir', './d'], { RELAY_DIR: '/data' }).dir).toBe('/data');
  });
});
