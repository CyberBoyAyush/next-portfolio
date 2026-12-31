import { lazy, Suspense, useEffect, useState } from 'react';
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import { ThemeProvider } from '@/components/theme-provider';
import { AudienceProvider } from '@/context/audience-provider';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import Link from '@/components/link';
import { ArrowUpRight } from 'lucide-react';
import { Mark } from '@/components/print';
import CappyBot from '@/components/cappy-bot';
import { rootHead, heroProfileImage } from '@/lib/seo';
import { siteUrl, umamiPath, umamiWebsiteId } from '@/lib/site';
import { paletteBootstrap, paletteCSS } from '@/lib/palettes';
import { readerBootstrap } from '@/components/reader-settings';
import '@/styles/globals.css';
import { PalettePicker } from '@/components/palette-picker';

const OnekoCat = lazy(() => import('@/components/oneko-cat'));

function loadAnalytics() {
  if (window.location.origin !== siteUrl) return;
  if (navigator.doNotTrack === '1' || ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl)) return;
  try {
    if (localStorage.getItem('umami.disabled')) return;
  } catch {
    return;
  }

  const host = `${siteUrl}${umamiPath}`;
  for (const file of ['client.js', 'recorder.js']) {
    const src = `${host}/${file}`;
    if (document.querySelector(`script[src="${src}"]`)) continue;
    const script = document.createElement('script');
    // Execute the tracker before the recorder, which uses its session.
    script.async = false;
    script.src = src;
    script.dataset.websiteId = umamiWebsiteId;
    script.dataset.hostUrl = host;
    script.dataset.doNotTrack = 'true';
    document.head.appendChild(script);
  }
}

const personJsonLdString = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Ayush Sharma',
  alternateName: ['CyberBoyAyush', '@theayush'],
  url: siteUrl,
  image: heroProfileImage,
  jobTitle: 'Chief Technology Officer',
  worksFor: {
    '@type': 'Organization',
    name: 'Kakiyo OÜ',
    url: 'https://kakiyo.com',
  },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Delhi',
    addressCountry: 'IN',
  },
  description:
    'CTO at Kakiyo OÜ. Operates kakiyo.com at 5M+ requests/day. Led a 40M+ row Appwrite to PlanetScale migration, cut errors ~90%, dropped infra from $1,200/mo to $200/mo, and still ships product end-to-end. Positioning: "I already run production. Tell me the outcome. I will ship it."',
  knowsAbout: [
    'AI-first Engineering',
    'AI Agents',
    'Model Context Protocol (MCP)',
    'Retrieval-Augmented Generation (RAG)',
    'Tool Calling',
    'OpenRouter',
    'Vercel AI SDK',
    'Anthropic Claude',
    'OpenAI',
    'Google Gemini',
    'GROQ',
    'Llama',
    'Exa AI',
    'React',
    'Next.js',
    'TanStack Start',
    'TypeScript',
    'JavaScript',
    'Node.js',
    'Bun',
    'Hono',
    'Python',
    'PostgreSQL',
    'PlanetScale',
    'MongoDB',
    'Appwrite',
    'Supabase',
    'Drizzle ORM',
    'Prisma',
    'GraphQL',
    'AWS',
    'Docker',
    'Cloudflare',
    'Vercel',
    'Railway',
    'Nitro',
    'Backend Architecture',
    'Low-latency Systems',
    'Scalable Systems',
    'Founding Engineering',
    'Fractional CTO',
  ],
  sameAs: [
    'https://github.com/cyberboyayush',
    'https://linkedin.com/in/cyberboyayush',
    'https://x.com/theayush',
    'https://memcontext.in',
    'https://cappychat.com',
    'https://www.npmjs.com/package/zenox',
    'https://www.npmjs.com/package/plnr',
  ],
  email: 'hi@aysh.me',
  telephone: '+91-9990969661',
  hasOccupation: {
    '@type': 'Occupation',
    name: 'Chief Technology Officer',
    occupationLocation: { '@type': 'Country', name: 'India' },
    skills:
      'Production systems at scale, backend architecture, database migration, low-latency systems, full-stack product delivery, AI-first engineering, founding-engineer execution',
  },
});

const websiteJsonLdString = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Ayush Sharma Portfolio',
  url: siteUrl,
  description:
    'Portfolio of Ayush Sharma — CTO at Kakiyo OÜ, operating kakiyo.com at 5M+ requests/day. Two homepage modes: Founder Mode (default, outcome-led) and Engineer Mode (technical-deep). Showcases live products (MemContext, Zenox, Plnr, CappyChat), case studies, and technical writing.',
  author: { '@type': 'Person', name: 'Ayush Sharma' },
  inLanguage: 'en-US',
  potentialAction: {
    '@type': 'SearchAction',
    target: `${siteUrl}/blogs?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
});

const professionalServiceJsonLdString = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'Ayush Sharma — Founding Engineer / Fractional CTO',
  url: siteUrl,
  provider: { '@type': 'Person', name: 'Ayush Sharma', url: siteUrl },
  serviceType: [
    'Zero-to-MVP product engineering',
    'AI layer architecture (agents, RAG, MCP, tool calling)',
    'Custom plugins and integrations (MCP servers, CLIs, IDE plugins)',
    'Stalled-codebase rescue',
    'Fractional CTO / founding engineer engagements',
  ],
  areaServed: { '@type': 'Place', name: 'Remote / Global' },
  audience: {
    '@type': 'BusinessAudience',
    audienceType: 'Founders and startup teams building AI products, dev tools, or backend-heavy systems',
  },
});

function DeferredWidgets() {
  const [showNeko, setShowNeko] = useState(false);

  useEffect(() => {
    const startNeko = () => setShowNeko(true);
    let idleId: number | undefined;
    let timerId: number | undefined;

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(startNeko, { timeout: 1500 });
    } else {
      timerId = globalThis.setTimeout(startNeko, 1200) as unknown as number;
    }

    // Load analytics strictly after initial page load + idle so a slow analytics server never delays FCP/LCP/load.
    const scheduleAnalytics = () => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(loadAnalytics, { timeout: 2500 });
      } else {
        globalThis.setTimeout(loadAnalytics, 1500);
      }
    };

    if (document.readyState === 'complete') {
      scheduleAnalytics();
    } else {
      window.addEventListener('load', scheduleAnalytics, { once: true });
    }

    return () => {
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) globalThis.clearTimeout(timerId);
      window.removeEventListener('load', scheduleAnalytics);
    };
  }, []);

  if (!showNeko) return null;
  return (
    <Suspense fallback={null}>
      <OnekoCat />
    </Suspense>
  );
}

export const Route = createRootRoute({
  head: rootHead,
  notFoundComponent: () => (
    <div className="wrap missing enter">
      <div aria-hidden="true">4<Mark />4</div>
      <h1>Page not <em>found.</em></h1>
      <p>The page you are looking for does not exist.</p>
      <Link href="/" className="pill primary">Back home <ArrowUpRight size={18} /></Link>
    </div>
  ),
  component: RootComponent,
});

function RootComponent() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <style dangerouslySetInnerHTML={{ __html: paletteCSS }} />
        <script dangerouslySetInnerHTML={{ __html: paletteBootstrap }} />
        <script dangerouslySetInnerHTML={{ __html: readerBootstrap }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLdString }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: websiteJsonLdString }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: professionalServiceJsonLdString }} />
      </head>
      <body
        className="font-geist antialiased min-h-screen flex flex-col"
        suppressHydrationWarning
      >
        <ThemeProvider>
          <AudienceProvider>
            <Navbar />
            <main className="flex-grow relative">
              <Outlet />
            </main>
            <DeferredWidgets />
            <CappyBot />
            <PalettePicker />
            <Footer />
          </AudienceProvider>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}
