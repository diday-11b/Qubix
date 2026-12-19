import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat, readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { browserConfig, validateConfig, browserConfigScript } from './browser-config.mjs';

const root = await realpath(fileURLToPath(new URL('../dist/', import.meta.url)));
const routing = JSON.parse(await readFile(new URL('../../vercel.json', import.meta.url), 'utf8'));
const production = process.env.NODE_ENV === 'production';
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 8002);
const config = browserConfig(process.env);
if (production && !config) validateConfig({});
const runtimeScript = config
  ? Buffer.from(browserConfigScript(config))
  : null;
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.pdf': 'application/pdf',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4', '.webm': 'video/webm'
};

function routeTarget(rules, pathname) {
  for (const rule of rules || []) {
    if (rule.source.endsWith('/:path*')) {
      const prefix = rule.source.slice(0, -7);
      if (pathname === prefix || pathname.startsWith(prefix + '/')) {
        return rule.destination.replace('/:path*', pathname.slice(prefix.length));
      }
    } else if (rule.source === pathname) return rule.destination;
  }
  return null;
}

function singleRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header ?? '');
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start < size && start <= end ? { start, end } : false;
}

function send(req, res, code, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body) });
  res.end(req.method === 'HEAD' ? undefined : body);
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    send(req, res, 405, 'Method not allowed');
    return;
  }

  try {
    if (!req.url.startsWith('/') || req.url.startsWith('//')) throw Error('Invalid URL');
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/healthz') {
      send(req, res, 200, 'ok\n');
      return;
    }

    const redirect = routeTarget(routing.redirects, url.pathname);
    if (redirect) {
      res.writeHead(308, { Location: redirect + url.search });
      res.end();
      return;
    }

    const pathname = routeTarget(routing.rewrites, url.pathname) || url.pathname;
    if (pathname === '/assets/supabase-config.js' && runtimeScript) {
      send(req, res, 200, runtimeScript, types['.js']);
      return;
    }

    let file = path.resolve(root, '.' + decodeURIComponent(pathname));
    if (file !== root && !file.startsWith(root + path.sep)) throw Error('Outside output');
    if ((await stat(file)).isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        res.writeHead(308, { Location: url.pathname + '/' + url.search });
        res.end();
        return;
      }
      file = path.join(file, 'index.html');
    }

    file = await realpath(file);
    if (!file.startsWith(root + path.sep)) throw Error('Outside output');
    const info = await stat(file);
    if (!info.isFile()) throw Error('Not a file');
    const headers = {
      'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': info.size,
      'Accept-Ranges': 'bytes'
    };
    const range = singleRange(req.headers.range, info.size);
    if (range === false) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + info.size });
      res.end();
      return;
    }
    if (range) {
      headers['Content-Range'] = 'bytes ' + range.start + '-' + range.end + '/' + info.size;
      headers['Content-Length'] = range.end - range.start + 1;
    }
    res.writeHead(range ? 206 : 200, headers);
    if (req.method === 'HEAD') res.end();
    else await pipeline(createReadStream(file, range || undefined), res);
  } catch {
    if (res.headersSent) res.destroy();
    else send(req, res, 404, 'Not found');
  }
});

server.listen(port, host, () => console.log('Qubix listening on ' + host + ':' + port));
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close();
    setTimeout(() => server.closeAllConnections(), 8000).unref();
  });
}
