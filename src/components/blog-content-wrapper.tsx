import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpen, ChevronDown, Headphones, List, Minimize, Scan } from 'lucide-react';
import type { BlogFrontmatter, Heading } from '@/types/blog';
import BlogArticleBody from './blog-interactive';
import BlogShareButton from './blog-share-button';
import CopyMarkdownButton from './copy-markdown-button';
import { BlogBackButton, BlogHeader } from './blog-page-wrapper';
import BlogCover from './blog-cover';
import { ReaderDialog, ReaderSettings } from './reader-settings';
import TableOfContents from './table-of-contents';
import { readingStart, useReaderPosition } from './reader-position';
import ArticleListener from './article-listener';

export function Tooltip({ children, content, orientation }: {
  children: ReactNode; content: string; orientation?: 'horizontal' | 'vertical';
}) {
  return (
    <div className="relative flex items-center justify-center">
      {children}
      <span className={`reader-hint ${orientation === 'vertical' ? 'left-full ml-2' : 'bottom-full mb-2'}`}>{content}</span>
    </div>
  );
}

export default function BlogReader({ slug, frontmatter, html, headings, children }: {
  slug: string; frontmatter: BlogFrontmatter; html: string; headings: Heading[]; children: ReactNode;
}) {
  const [panel, setPanel] = useState<'contents' | 'settings'>();
  const [focus, setFocus] = useState(false);
  const [listen, setListen] = useState(false);
  const { bar, active, percent, saved, resume, forget } = useReaderPosition(slug, headings);
  const remaining = percent === 100 ? 'Finished' : `${Math.ceil(parseInt(frontmatter.readingTime) * (100 - percent) / 100)} min left`;
  const current = headings.find(h => h.id === active);
  const contents = { headings, active, remaining };
  const exit = useRef<HTMLButtonElement>(null);
  const focusButton = useRef<HTMLButtonElement>(null);
  const anchor = useRef<{ el: Element; offset: number } | null>(null);
  function toggleFocus() {
    const article = document.querySelector('.blog-content')!;
    const start = readingStart();
    const el = Array.from(article.querySelectorAll('.prose > *')).find(node => node.getBoundingClientRect().bottom > start) ?? article;
    anchor.current = { el, offset: el.getBoundingClientRect().top - start };
    setFocus(value => !value);
  }
  useLayoutEffect(() => {
    if (anchor.current) {
      const { el, offset } = anchor.current;
      if (window.scrollY === 0 || offset > innerHeight / 2) window.scrollTo({ top: 0, behavior: 'instant' });
      else window.scrollBy({ top: el.getBoundingClientRect().top - readingStart() - offset, behavior: 'instant' });
      (focus ? exit : focusButton).current?.focus({ preventScroll: true });
      anchor.current = null;
    }
    if (!focus) return;
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) toggleFocus();
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [focus]);

  return (
    <div className="story" data-focus={focus} data-listening={listen}>
      <div className="read-line" ref={bar} aria-hidden style={{ transform: 'scaleX(0)' }} />
      {focus && <div className="focus-bar">
        <div role="group" aria-label="Focus controls">
          <button className="focus-chapter" aria-label="Open contents" aria-haspopup="dialog" onClick={() => setPanel('contents')}>
            <BookOpen size={18} /><span>{current?.text ?? 'Introduction'}</span><ChevronDown size={14} />
          </button>
          <span className="focus-progress">{percent}%<span> · {remaining}</span></span>
          <button onClick={() => setPanel('settings')} aria-label="Reading preferences" title="Reading preferences">Aa</button>
          <button aria-label={listen ? 'Stop listening' : 'Listen to article'} title="Listen to article" aria-pressed={listen} onClick={() => setListen(!listen)}>
            <Headphones size={17} />
          </button>
          <button ref={exit} className="exit-focus" onClick={toggleFocus} aria-label="Exit focus" title="Exit focus (Esc)">
            <Minimize size={16} /><span>Exit focus</span><kbd>Esc</kbd>
          </button>
        </div>
      </div>}
      <article className="blog-font-wrapper">
        <div className="wrap story-top">
          <BlogBackButton href="/blogs" />
          <CopyMarkdownButton slug={slug} frontmatter={frontmatter} />
          <BlogShareButton article={frontmatter} />
        </div>
        <div className="wrap story-intro">
          <BlogHeader {...frontmatter}>
            <button className="listen-trigger" onClick={() => setListen(!listen)}><Headphones size={16} />{listen ? 'Stop listening' : 'Listen'}</button>
          </BlogHeader>
          {frontmatter.imageUrl && <BlogCover variant="article" src={frontmatter.imageUrl} alt={`${frontmatter.title} — Blog cover image`} />}
        </div>
        {saved && <div className="resume-strip">
          <BookOpen size={18} />
          <span>{headings.find(h => h.id === saved.id)?.text ?? 'Introduction'} · {saved.percent}%</span>
          <button onClick={resume}>Resume</button><button onClick={forget}>Start over</button>
        </div>}
        <div className="reader-layout">
          <div className="reader-tools" role="group" aria-label="Reading tools">
            <button className="index-trigger" onClick={() => setPanel('contents')} aria-label="Open contents" title="Open contents" aria-haspopup="dialog">
              <List size={19} /><span>{current?.text ?? 'Contents'}</span><ChevronDown size={14} />
            </button>
            <span className="reader-progress">{percent}%<span> · {remaining}</span></span>
            <button onClick={() => setPanel('settings')} aria-label="Reading preferences" title="Reading preferences" aria-haspopup="dialog">Aa</button>
            <button ref={focusButton} onClick={toggleFocus} aria-label="Focus mode" title="Focus mode"><Scan size={19} /></button>
            <button aria-label={listen ? 'Stop listening' : 'Listen to article'} title="Listen to article" aria-pressed={listen} onClick={() => setListen(!listen)}><Headphones size={18} /></button>
          </div>
          <div className="blog-content"><BlogArticleBody html={html} /></div>
        </div>
      </article>
      {focus && <div className="focus-end"><button onClick={toggleFocus}><Minimize size={16} />Return to article</button></div>}
      {panel && <ReaderDialog title={panel === 'settings' ? 'Reading preferences' : 'Contents'} kind={panel} close={() => setPanel(undefined)}>
        {panel === 'settings' ? <ReaderSettings /> : <TableOfContents {...contents} close={() => setPanel(undefined)} />}
      </ReaderDialog>}
      {listen && <ArticleListener slug={slug} close={() => setListen(false)} />}
      <div className="wrap story-end">{children}</div>
    </div>
  );
}
