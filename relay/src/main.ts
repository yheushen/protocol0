// pnpm relay --port 8080 [--host 0.0.0.0] [--dir ./relay-data] [--production]
// Production mode (--production or RELAY_MODE=production) reads PORT, HOST and RELAY_DIR
// from the environment and turns on the size limits and rate limits. See README.md.
import { startRelay } from './index.js';
import { settingsFromArgs } from './config.js';

let settings;
try {
  settings = settingsFromArgs(process.argv.slice(2), process.env);
} catch (e) {
  console.error(e instanceof Error ? e.message : 'The relay settings are not valid.');
  process.exit(1);
}
const { production, port, host, dir, limits } = settings;
const relay = await startRelay({
  port,
  host,
  dir,
  limits,
  // Per request: method, status and size only. No content, no box name.
  log: production ? (line) => console.log(line) : undefined,
});
console.log(`protocol0 relay is running on port ${relay.port}, in ${production ? 'production' : 'normal'} mode.`);
console.log(dir ? `It keeps what it passes in ${dir}.` : 'It keeps what it passes in memory until it stops.');
if (limits) {
  console.log(
    `Limits: item ${limits.maxItemBytes} bytes, box ${limits.maxBoxItems} items and ${limits.maxBoxBytes} bytes, ` +
      `${limits.maxBoxes} boxes, ${limits.maxTotalBytes} bytes in all, request ${limits.maxBodyBytes} bytes, ` +
      `${limits.writesPerMinuteAddress} writes a minute per address, ${limits.writesPerMinuteBox} per box.`,
  );
}
console.log('It passes entries and can do nothing else. Stop it with Ctrl+C.');
const stop = async () => {
  await relay.close();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
