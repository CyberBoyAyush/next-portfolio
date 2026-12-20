import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, Check, Share2 } from 'lucide-react';
import { BlogFontControls, BlogZoomControls } from './blog-content-wrapper';
import ThemeSwitcher from './theme-switcher';
import { TagList } from './print';
import Link from './link';
import type { BlogFrontmatter } from '@/types/blog';
import '@/styles/blog-content.css';

export function BlogPageWrapper({ children }: { children: ReactNode }) {
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="story">
      <div
        ref={lineRef}
        aria-hidden="true"
        className="read-line"
        style={{ transform: 'scaleX(0)', willChange: 'transform' }}
      />
      {children}
    </div>
  );
}

export function BlogHeader({ title, description, date, readingTime, author, tags, children }: BlogFrontmatter & { children: ReactNode }) {
  const split = title.indexOf(': ') + 1;
  return (
    <header className="story-head">
      <div className="byline">
        <span className="caption">
          <time dateTime={date}>{new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</time>
          <span>/</span>{readingTime}<span>/</span>By {author}
        </span>
        {children}
      </div>
      <h1>{split ? <>{title.slice(0, split)} <em>{title.slice(split).trim()}</em></> : title}</h1>
      <p>{description}</p>
      <TagList tags={tags} />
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

export function BlogMobileBottomBar() {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url: window.location.href });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="reader-tools xl:hidden">
      <ThemeSwitcher />
      <BlogFontControls openDirection="up" />
      <BlogZoomControls />
      <button onClick={share} aria-label={copied ? 'Link copied' : 'Share article'}>{copied ? <Check size={19} /> : <Share2 size={19} />}</button>
    </div>
  );
}
