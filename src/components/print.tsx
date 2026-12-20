import { useEffect, useState, type ReactElement } from 'react';
import { useLocation } from '@tanstack/react-router';
import { Github, Linkedin, Mail } from 'lucide-react';
import { XIcon } from './brand-icons';
import { publishedLogoGlyph } from './identity/published-logo';
import Link from './link';

export function Mark() {
  return (
    <svg className="mark" viewBox="-24 -24 48 48" aria-hidden="true" fill="currentColor">
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x="-3.4" y="-23" width="6.8" height="24" transform={`rotate(${i * 30})`} />
      ))}
    </svg>
  );
}

function useIdentityGlyphLazy(): ReactElement {
  const [glyph, setGlyph] = useState<ReactElement>(publishedLogoGlyph);
  const { pathname, searchStr } = useLocation({
    select: (location) => ({ pathname: location.pathname, searchStr: location.searchStr }),
  });

  useEffect(() => {
    const gallery = pathname === '/logos';
    const paramId = new URLSearchParams(searchStr).get('logo');
    let targetId = paramId;
    if (!targetId && gallery) {
      try {
        targetId = sessionStorage.getItem('portfolio-logo-preview');
      } catch {
        // Ignore storage errors
      }
    }

    if (!targetId || targetId === '3') {
      setGlyph(publishedLogoGlyph);
      return;
    }

    let cancelled = false;
    void import('@/lib/logos').then(({ logos }) => {
      if (cancelled) return;
      const choice = logos.find((logo) => String(logo.id) === targetId);
      setGlyph(choice ? choice.glyph : publishedLogoGlyph);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname, searchStr]);

  return glyph;
}

export function Identity() {
  const glyph = useIdentityGlyphLazy();
  return (
    <Link href="/" className="identity">
      <svg className="mark" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">{glyph}</svg>
      Ayush Sharma
    </Link>
  );
}

export function Socials() {
  return (
    <div className="socials">
      <a href="https://github.com/cyberboyayush" aria-label="GitHub" target="_blank" rel="noreferrer"><Github /></a>
      <a href="https://linkedin.com/in/cyberboyayush" aria-label="LinkedIn" target="_blank" rel="noreferrer"><Linkedin /></a>
      <a href="/x" aria-label="X (Twitter)"><XIcon size={17} /></a>
      <a href="mailto:hi@aysh.me" aria-label="Email"><Mail /></a>
    </div>
  );
}

export function TagList({ tags }: { tags?: string[] }) {
  return tags?.length ? <div className="tags">{tags.map(tag => <span key={tag}>{tag}</span>)}</div> : null;
}

export function ArchiveHeader({ writing, count }: { writing?: boolean; count: number }) {
  return (
    <header className="archive-head">
      <div>
        <span className="eyebrow">{writing ? 'Blog' : 'Portfolio'} / {String(count).padStart(2, '0')} {writing ? 'Articles published' : 'Projects showcased'}</span>
        <h1>{writing ? <>Articles &amp; <em>Insights</em></> : <>All <em>Projects</em></>}</h1>
        <p>{writing ? 'Exploring the world of web development, AI, and modern technology' : 'Explore my complete collection of projects and experiments'}</p>
      </div>
      <div className="imprint" aria-hidden="true"><Mark /><Mark /><Mark /></div>
    </header>
  );
}
