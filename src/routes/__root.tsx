import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import { ThemeProvider } from '@/components/theme-provider';
import { AudienceProvider } from '@/context/audience-provider';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import Link from '@/components/link';
import { ArrowUpRight } from 'lucide-react';
import { Mark } from '@/components/print';
import { MotionConfig } from 'framer-motion';
import OnekoCat from '@/components/oneko-cat';
import CappyBot from '@/components/cappy-bot';
import { rootHead, siteUrl, heroProfileImage } from '@/lib/seo';
import { paletteBootstrap, paletteCSS } from '@/lib/palettes';
import '@/styles/globals.css';
import { PalettePicker } from '@/components/palette-picker';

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
  const personJsonLd = {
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
  };

  const websiteJsonLd = {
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
  };

  const professionalServiceJsonLd = {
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
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <style dangerouslySetInnerHTML={{ __html: paletteCSS }} />
        <script dangerouslySetInnerHTML={{ __html: paletteBootstrap }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(professionalServiceJsonLd) }} />
      </head>
      <body
        className="font-geist antialiased min-h-screen flex flex-col"
        suppressHydrationWarning
      >
        <ThemeProvider>
          <AudienceProvider>
            <MotionConfig reducedMotion="user">
              <Navbar />
              <main className="flex-grow relative">
                <Outlet />
              </main>
              <OnekoCat />
              <CappyBot />
              <PalettePicker />
              <Footer />
            </MotionConfig>
          </AudienceProvider>
        </ThemeProvider>
        <script async src="https://stats.ayush-sharma.in/script.js" data-website-id="da6760a3-fa2d-4b1f-85f6-14ed18ebdf92" />
        <Scripts />
      </body>
    </html>
  );
}
