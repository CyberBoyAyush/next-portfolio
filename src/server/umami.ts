import { isIP } from 'node:net';
import { assertBodySize, defineHandler } from 'nitro/h3';
import { getClientIdentifier } from '../lib/rate-limit';
import { siteUrl, umamiPath, umamiWebsiteId } from '../lib/site';

const upstream = 'https://umami.proxy.aysh.uk';
const configPath = `/api/websites/${umamiWebsiteId}/recorder`;
const routes = new Map([
  [`${umamiPath}/client.js`, '/script.js'],
  [`${umamiPath}/recorder.js`, '/recorder.js'],
  [`${umamiPath}${configPath}`, configPath],
  [`${umamiPath}/api/send`, '/api/send'],
  [`${umamiPath}/api/record`, '/api/record'],
]);

export default defineHandler(async (event) => {
  const { req, url } = event;
  const path = routes.get(url.pathname);
  if (!path) return new Response(null, { status: 404 });
  const script = path.endsWith('.js');
  const method = script || path === configPath ? 'GET' : 'POST';
  if (req.method !== method) return new Response(null, { status: 405, headers: { Allow: method } });

  // Build an allowlist instead of forwarding site cookies or authorization.
  const headers = new Headers();
  let body: string | undefined;
  if (method === 'POST') {
    if (req.headers.get('origin') !== siteUrl) return new Response(null, { status: 403 });
    if (req.headers.get('dnt') === '1' || req.headers.get('sec-gpc') === '1') {
      return new Response(null, { status: 204 });
    }
    if (req.headers.get('content-type')?.split(';')[0] !== 'application/json') {
      return new Response(null, { status: 415 });
    }
    // The recorder batches up to 500 KB per upload.
    await assertBodySize(event, 1024 * 1024);
    body = await req.text();
    try {
      if (JSON.parse(body)?.payload?.website !== umamiWebsiteId) return new Response(null, { status: 400 });
    } catch {
      return new Response(null, { status: 400 });
    }
    headers.set('content-type', 'application/json');
    for (const name of ['user-agent', 'accept-language', 'x-umami-cache']) {
      const value = req.headers.get(name);
      if (value) headers.set(name, value);
    }
    if (path === '/api/send') {
      headers.set('x-umami-hostname', new URL(siteUrl).hostname);
      headers.set('x-umami-website-id', umamiWebsiteId);
    }
    const ip = getClientIdentifier(req);
    if (isIP(ip)) headers.set('x-forwarded-for', ip);
  }

  try {
    const result = await fetch(upstream + path, {
      method, headers, body, redirect: 'error', signal: AbortSignal.timeout(10_000),
    });
    const responseHeaders = new Headers({ 'Cache-Control': 'no-store' });
    // Never serve an upstream HTML error page under the portfolio origin.
    const contentType = result.headers.get('content-type') ?? '';
    const isScript = /^(application|text)\/javascript\b/i.test(contentType);
    if (script && result.ok && !isScript) {
      return new Response(null, { status: 502, headers: responseHeaders });
    }
    const expectedType = script ? isScript : /^application\/json\b/i.test(contentType);
    responseHeaders.set('content-type', expectedType ? contentType : 'text/plain; charset=utf-8');
    for (const name of ['x-umami-cache', 'retry-after']) {
      const value = result.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    if (script && result.ok) {
      responseHeaders.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
    }
    return new Response(result.body, { status: result.status, headers: responseHeaders });
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    console.error('Umami upstream request failed', cause instanceof Error && 'code' in cause ? cause.code : 'fetch error');
    return new Response(null, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
});
