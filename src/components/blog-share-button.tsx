import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Link2, Mail, Share2 } from 'lucide-react';
import type { BlogFrontmatter } from '@/types/blog';
import { XIcon, LinkedInIcon } from './brand-icons';
import { ReaderDialog } from './reader-settings';
import BlogCover from './blog-cover';

function SharePanel({ article, url }: { article: BlogFrontmatter; url: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef(0);
  const encoded = encodeURIComponent(url);
  const title = encodeURIComponent(article.title);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(url);
      setStatus('copied');
      timer.current = window.setTimeout(() => setStatus('idle'), 2200);
    } catch {
      input.current?.select();
      setStatus('manual');
    }
  }

  return (
    <>
      <div className="share-preview">
        {article.imageUrl && <BlogCover variant="share" src={article.imageUrl} />}
        <div>
          <h2>{article.title}</h2>
          <p>{article.author} · {article.readingTime}</p>
        </div>
      </div>
      <div className="share-url">
        <Link2 size={17} />
        <input ref={input} value={url} readOnly aria-label="Article URL" onFocus={e => e.target.select()} />
        <button onClick={copy} aria-live="polite">
          {status === 'copied' ? <><Check size={16} />Copied</> : <><Copy size={15} />Copy link</>}
        </button>
      </div>
      {status === 'manual' && <p className="share-help" role="status">Copy the selected link using your device’s copy command.</p>}
      <div className="share-options">
        <a href={`https://twitter.com/intent/tweet?text=${title}&url=${encoded}`} target="_blank" rel="noopener noreferrer">
          <XIcon size={15} />Post on X
        </a>
        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`} target="_blank" rel="noopener noreferrer">
          <LinkedInIcon size={17} />LinkedIn
        </a>
        <a href={`mailto:?subject=${title}&body=${encoded}`}><Mail size={17} />Email</a>
      </div>
    </>
  );
}

export default function BlogShareButton({ article }: { article: BlogFrontmatter }) {
  const [url, setUrl] = useState('');
  return (
    <>
      <button className="article-action share-trigger" aria-haspopup="dialog" onClick={() => setUrl(location.href)}>
        <Share2 size={16} />Share
      </button>
      {url && <ReaderDialog title="Share article" kind="story-share" close={() => setUrl('')}>
        <SharePanel article={article} url={url} />
      </ReaderDialog>}
    </>
  );
}
