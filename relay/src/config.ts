// The settings of the relay: the limits of production mode and the values read from
// the command line and the environment. Nothing here touches the network or a file.

export interface Limits {
  /** The biggest size of 1 item, in bytes. */
  maxItemBytes: number;
  /** The most items 1 box holds. */
  maxBoxItems: number;
  /** The most bytes 1 box holds. */
  maxBoxBytes: number;
  /** The most boxes the relay holds. */
  maxBoxes: number;
  /** The most bytes all boxes together hold. */
  maxTotalBytes: number;
  /** The biggest size of 1 request body, in bytes. */
  maxBodyBytes: number;
  /** The most writes (POST requests) 1 network address may send in 1 minute. */
  writesPerMinuteAddress: number;
  /** The most writes 1 box takes in 1 minute, from all addresses together. */
  writesPerMinuteBox: number;
  /** The name of a header that holds the real address of the sender, when a proxy sits in front. Off when empty. */
  trustProxyHeader?: string;
  /** A clock in milliseconds. Tests set it. */
  now?: () => number;
}

const MB = 1024 * 1024;

/** The defaults, sized for a pilot of 5 to 10 people with groups up to 300 members and 10,000 entries. */
export const DEFAULT_LIMITS = {
  maxItemBytes: 256 * 1024,
  maxBoxItems: 20_000,
  maxBoxBytes: 50 * MB,
  maxBoxes: 500,
  maxTotalBytes: 300 * MB,
  maxBodyBytes: 8 * MB,
  writesPerMinuteAddress: 120,
  writesPerMinuteBox: 600,
} as const;

const ENV_NAMES: Record<keyof typeof DEFAULT_LIMITS, string> = {
  maxItemBytes: 'RELAY_MAX_ITEM_BYTES',
  maxBoxItems: 'RELAY_MAX_BOX_ITEMS',
  maxBoxBytes: 'RELAY_MAX_BOX_BYTES',
  maxBoxes: 'RELAY_MAX_BOXES',
  maxTotalBytes: 'RELAY_MAX_TOTAL_BYTES',
  maxBodyBytes: 'RELAY_MAX_BODY_BYTES',
  writesPerMinuteAddress: 'RELAY_WRITES_PER_MINUTE_ADDRESS',
  writesPerMinuteBox: 'RELAY_WRITES_PER_MINUTE_BOX',
};

type Env = Record<string, string | undefined>;

function whole(name: string, value: string): number {
  const n = Number(value);
  if (!/^\d+$/.test(value.trim()) || !Number.isSafeInteger(n) || n < 1) {
    throw new Error(`${name} must be a whole number above 0, but it is "${value}".`);
  }
  return n;
}

/** The limits of production mode: the defaults, with each one replaced by its environment value when set. */
export function limitsFromEnv(env: Env): Limits {
  const out: Record<string, number> = { ...DEFAULT_LIMITS };
  for (const key of Object.keys(ENV_NAMES) as (keyof typeof DEFAULT_LIMITS)[]) {
    const v = env[ENV_NAMES[key]];
    if (v !== undefined && v !== '') out[key] = whole(ENV_NAMES[key], v);
  }
  const header = env.RELAY_TRUST_PROXY_HEADER?.trim().toLowerCase();
  return { ...(out as unknown as Limits), trustProxyHeader: header ? header : undefined };
}

export interface Settings {
  production: boolean;
  port: number;
  host: string;
  dir: string | undefined;
  /** Set in production mode only. */
  limits: Limits | undefined;
}

/** Reads the command line (without node and the file name) and the environment. */
export function settingsFromArgs(args: string[], env: Env): Settings {
  const arg = (name: string): string | undefined => {
    const i = args.indexOf('--' + name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const production = args.includes('--production') || env.RELAY_MODE === 'production';
  // The port: PORT first, then --port, then 8080.
  const portText = env.PORT ?? arg('port') ?? '8080';
  const port = Number(portText);
  if (!/^\d+$/.test(portText.trim()) || port > 65535) throw new Error(`The port must be a number from 0 to 65535, but it is "${portText}" (PORT or --port).`);
  return {
    production,
    port,
    host: env.HOST || arg('host') || '0.0.0.0',
    dir: env.RELAY_DIR || arg('dir') || undefined,
    limits: production ? limitsFromEnv(env) : undefined,
  };
}
