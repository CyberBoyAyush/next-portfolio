import { useState, type ReactNode } from 'react';
import { ArrowLeft, Check, Share2 } from 'lucide-react';
import { motion, useScroll } from 'framer-motion';
import { BlogFontControls, BlogZoomControls } from './blog-content-wrapper';
import ThemeSwitcher from './theme-switcher';
import { TagList } from './print';
import Link from './link';
import type { BlogFrontmatter } from '@/types/blog';

export function BlogPageWrapper({ children }: { children: ReactNode }) {
  const { scrollYProgress } = useScroll();
  return (
    <div className="story">
      <motion.div aria-hidden="true" className="read-line" style={{ scaleX: scrollYProgress }} />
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
  return <img className="story-cover" src={src} alt={`${alt} — Blog cover image`} />;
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
