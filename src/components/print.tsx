import { Github, Linkedin, Mail } from 'lucide-react';
import { SiX } from 'react-icons/si';
import { useIdentityGlyph } from '@/lib/logos';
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

export function Identity() {
  const glyph = useIdentityGlyph();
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
      <a href="/x" aria-label="X (Twitter)"><SiX /></a>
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
