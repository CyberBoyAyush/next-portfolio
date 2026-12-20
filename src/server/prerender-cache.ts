import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { defineHandler } from 'nitro/h3';

interface CachedPage {
  raw: Buffer;
  br: Buffer;
  gz: Buffer;
  etag: string;
  contentType: string;
}

const PUBLIC_DIR = path.resolve(process.cwd(), '.output/public');
const cache = new Map<string, CachedPage | null>();

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function resolvePrerenderedFile(pathname: string): string | null {
  const normalized = path.posix.normalize(pathname);
  if (normalized.includes('..') || !normalized.startsWith('/')) return null;

  const trimmed = normalized === '/' ? '' : normalized.replace(/\/+$/, '');
  const candidates = trimmed === ''
    ? [path.join(PUBLIC_DIR, 'index.html')]
    : [
        path.join(PUBLIC_DIR, trimmed, 'index.html'),
        ...(path.extname(trimmed) in CONTENT_TYPES ? [path.join(PUBLIC_DIR, trimmed)] : []),
      ];

  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== path.join(PUBLIC_DIR, 'index.html')) {
      continue;
    }
    try {
      if (fs.statSync(resolved).isFile()) return resolved;
    } catch {
      // Not found, try next candidate
    }
  }
  return null;
}

function getCachedPage(pathname: string): CachedPage | null {
  if (cache.has(pathname)) return cache.get(pathname) ?? null;

  const filePath = resolvePrerenderedFile(pathname);
  if (!filePath) {
    // Only cache negative lookups up to a bounded size to avoid memory growth from arbitrary 404 probes
    if (cache.size < 256) cache.set(pathname, null);
    return null;
  }

  const raw = fs.readFileSync(filePath);
  const ext = path.extname(filePath);
  const contentType = CONTENT_TYPES[ext] ?? 'application/octet-stream';
  const hash = crypto.createHash('sha256').update(raw).digest('base64url').slice(0, 16);
  const etag = `"${raw.length.toString(16)}-${hash}"`;
  const br = zlib.brotliCompressSync(raw, {
    params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 },
  });
  const gz = zlib.gzipSync(raw, { level: 6 });

  const entry: CachedPage = { raw, br, gz, etag, contentType };
  cache.set(pathname, entry);
  return entry;
}

export default defineHandler((event) => {
  // Never intercept Vite dev server
  if (import.meta.dev) return;

  const method = event.req.method;
  if (method !== 'GET' && method !== 'HEAD') return;

  // Preserve full dynamic SSR for query params (?for=engineers, ?palette=..., ?logo=..., ?q=...)
  if (event.url.search) return;

  const pathname = event.url.pathname;
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_serverFn') ||
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/favicon/')
  ) {
    return;
  }

  const entry = getCachedPage(pathname);
  if (!entry) return;

  event.res.headers.set('Content-Type', entry.contentType);
  event.res.headers.set('ETag', entry.etag);
  event.res.headers.append('Vary', 'Accept-Encoding');

  if (event.req.headers.get('if-none-match') === entry.etag) {
    event.res.status = 304;
    return '';
  }

  const accept = event.req.headers.get('accept-encoding') ?? '';
  let body = entry.raw;
  if (accept.includes('br')) {
    body = entry.br;
    event.res.headers.set('Content-Encoding', 'br');
  } else if (accept.includes('gzip')) {
    body = entry.gz;
    event.res.headers.set('Content-Encoding', 'gzip');
  }

  event.res.headers.set('Content-Length', String(body.length));
  return method === 'HEAD' ? '' : body;
});
