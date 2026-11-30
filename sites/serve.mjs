// Serves sites/dist/ on this Mac: pubstad.com on port 4301 and protocol0.org on port 4302.
// Run it with: pnpm --dir sites --ignore-workspace run serve
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

// SITES_DIST and SITES_PORT let a second copy serve its own build folder on its own ports.
const HERE = fileURLToPath(new URL('.', import.meta.url));
const DIST = join(HERE, process.env.SITES_DIST || 'dist');
const BASE = Number(process.env.SITES_PORT || 4301);
export const PORTS = { 'pubstad.com': BASE, 'protocol0.org': BASE + 1 };
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8' };

async function find(root, urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split('?')[0].split('#')[0])).replace(/^(\.\.[/\\])+/, '');
  let p = join(root, clean);
  if (!p.startsWith(root)) return null;
  try {
    const s = await stat(p);
    if (s.isDirectory()) p = join(p, 'index.html');
    await stat(p);
    return p;
  } catch {
    return null;
  }
}

export function serve() {
  const servers = [];
  for (const [site, port] of Object.entries(PORTS)) {
    const root = join(DIST, site);
    const server = createServer(async (req, res) => {
      const url = req.url || '/';
      // A folder address without its last slash goes to the address with the slash, as static hosts do.
      const file = await find(root, url);
      if (file && !url.split('?')[0].endsWith('/') && !extname(url.split('?')[0])) {
        res.writeHead(301, { Location: url.split('?')[0] + '/' });
        return res.end();
      }
      if (!file) {
        const missing = join(root, '404.html');
        try {
          const body = await readFile(missing);
          res.writeHead(404, { 'Content-Type': TYPES['.html'] });
          return res.end(body);
        } catch {
          res.writeHead(404);
          return res.end('Not found');
        }
      }
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' });
      res.end(await readFile(file));
    });
    server.listen(port, '127.0.0.1');
    servers.push(server);
  }
  return servers;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  serve();
  console.log(`pubstad.com:   http://127.0.0.1:${PORTS['pubstad.com']}/`);
  console.log(`protocol0.org: http://127.0.0.1:${PORTS['protocol0.org']}/`);
  console.log('Stop with Ctrl+C.');
}
