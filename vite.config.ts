import { defineConfig } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { nitro } from 'nitro/vite';
import { getAllBlogs } from './src/lib/blog';
import { getAllProjects } from './src/data/projects';

const staticPages = [
  '/',
  '/blogs',
  '/projects',
  '/robots.txt',
  '/llm.txt',
  '/llms.txt',
  '/sitemap.xml',
  ...getAllBlogs().map((blog) => `/blogs/${blog.slug}`),
  ...getAllProjects().map((project) => `/projects/${project.slug}`),
];

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

const apiHeaders = {
  ...securityHeaders,
  'Cache-Control': 'no-store, max-age=0',
};

const immutableAssetHeaders = {
  ...securityHeaders,
  'Cache-Control': 'public, max-age=31536000, immutable',
};

const pageCacheHeaders = {
  ...securityHeaders,
  'Accept-CH': 'ECT, Downlink, RTT, Save-Data',
  'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
};

const publicApiHeaders = {
  ...securityHeaders,
  'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
};

export default defineConfig({
  server: {
    port: Number(process.env.PORT) || 3000,
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tailwindcss(),
    tanstackStart({
      srcDirectory: 'src',
      router: {
        routesDirectory: 'routes',
        generatedRouteTree: 'routeTree.gen.ts',
      },
      prerender: {
        enabled: true,
        crawlLinks: true,
        autoStaticPathsDiscovery: true,
        filter: ({ path }) =>
          !['/x', '/book'].includes(path) &&
          !path.endsWith('.pdf') &&
          !path.includes('#') &&
          !path.includes('?'),
        failOnError: true,
      },
      pages: staticPages.map((path) => ({ path, prerender: { enabled: true } })),
    }),
    viteReact(),
    nitro({
      compressPublicAssets: {
        gzip: true,
        brotli: true,
      },
      handlers: [
        {
          route: '/insights/**',
          handler: './src/server/umami.ts',
        },
        {
          route: '/**',
          handler: './src/server/prerender-cache.ts',
          middleware: true,
        },
      ],
      routeRules: {
        '/**': {
          headers: securityHeaders,
        },
        '/': {
          headers: pageCacheHeaders,
        },
        '/blogs': {
          headers: pageCacheHeaders,
        },
        '/blogs/**': {
          headers: pageCacheHeaders,
        },
        '/projects': {
          headers: pageCacheHeaders,
        },
        '/projects/**': {
          headers: pageCacheHeaders,
        },
        '/assets/**': {
          headers: immutableAssetHeaders,
        },
        '/images/**': {
          headers: {
            ...securityHeaders,
            'Cache-Control': 'public, max-age=2592000, stale-while-revalidate=86400',
          },
        },
        '/favicon/**': {
          headers: immutableAssetHeaders,
        },
        '/api/**': {
          headers: apiHeaders,
        },
        '/insights/api/**': {
          headers: apiHeaders,
        },
        '/api/github-stats': {
          headers: publicApiHeaders,
        },
        '/api/blogs': {
          headers: publicApiHeaders,
        },
        '/api/projects': {
          headers: publicApiHeaders,
        },
        '/api/feed.json': {
          headers: publicApiHeaders,
        },
      },
    }),
  ],
});
