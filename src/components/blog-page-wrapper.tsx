import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import Link from './link';
import type { BlogFrontmatter } from '@/types/blog';
import '@/styles/blog-content.css';

export function BlogHeader({ title, description, date, readingTime, author, children }: BlogFrontmatter & { children: ReactNode }) {
  const split = title.indexOf(': ') + 1;
  return (
    <header className="story-head">
      <div className="byline">
        <span className="caption">
          <time dateTime={date}>{new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</time>
          <span>/</span>{readingTime}<span className="byline-author">By {author}</span>
        </span>
        {children}
      </div>
      <h1>{split ? <>{title.slice(0, split)} <em>{title.slice(split).trim()}</em></> : title}</h1>
      <p>{description}</p>
    </header>
  );
}

export function BlogBackButton({ href }: { href: string }) {
  return <Link href={href} className="text-link text-sm"><ArrowLeft size={17} /> Back to Blogs</Link>;
}

export function BlogRelatedSection({ children }: { children: ReactNode }) {
  return (
    <section className="related">
      <h2>Related Articles</h2>
      {children}
    </section>
  );
}

export function BlogFooterSection() {
  return <Link href="/blogs" className="pill all"><ArrowLeft size={18} />Back to all articles</Link>;
}

export function BlogCoverImage({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      className="story-cover"
      src={src}
      width="1200"
      height="655"
      fetchPriority="high"
      decoding="sync"
      alt={`${alt} — Blog cover image`}
    />
  );
}
