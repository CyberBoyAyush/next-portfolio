import { memo, useEffect, useRef, useState, type PointerEvent } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { ReaderDialog } from './reader-settings';

function DiagramViewer({ src, alt }: { src: string; alt: string }) {
  const [scale, setScale] = useState(1);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const zoom = (n: number) => setScale(Math.min(6, Math.max(1, n)));
  const distance = () => {
    const [a, b] = fingers.current.values();
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  function move(e: PointerEvent<HTMLDivElement>) {
    const last = fingers.current.get(e.pointerId);
    if (!last) return;
    const before = distance();
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (before) zoom(scale * distance() / before);
    else e.currentTarget.scrollBy(last.x - e.clientX, last.y - e.clientY);
  }
  return (
    <>
      <div className="image-stage" tabIndex={0} onPointerDown={e => {
        e.currentTarget.setPointerCapture(e.pointerId);
        fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }} onPointerMove={move} onLostPointerCapture={e => fingers.current.delete(e.pointerId)}
        onDoubleClick={() => zoom(scale === 1 ? 2 : 1)}>
        <div style={{ width: `${scale * 100}%`, height: `${scale * 100}%` }}>
          <img src={src} alt={alt} draggable={false} />
        </div>
      </div>
      <div className="image-zoom">
        <button aria-label="Zoom out" disabled={scale <= 1} onClick={() => zoom(scale - .5)}><Minus size={18} /></button>
        <button aria-label="Reset zoom" onClick={() => zoom(1)}><RotateCcw size={14} />{Math.round(scale * 100)}%</button>
        <button aria-label="Zoom in" disabled={scale >= 6} onClick={() => zoom(scale + .5)}><Plus size={18} /></button>
      </div>
    </>
  );
}

// Keep the server-rendered article intact while the player and progress UI update.
const Markup = memo(function Markup({ html }: { html: string }) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
});

type Preview = { url: URL; left: number; top: number };
type Expanded = { title: string; markup: string } | { title: string; image: HTMLImageElement };

export default memo(function BlogArticleBody({ html }: { html: string }) {
  const [expanded, setExpanded] = useState<Expanded>();
  const [preview, setPreview] = useState<Preview>();
  const [notice, setNotice] = useState('');
  const timeout = useRef(0);
  const hover = useRef(0);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function dismiss() {
      clearTimeout(hover.current);
      setPreview(undefined);
    }
    const tables = root.current!.querySelectorAll<HTMLElement>('.table-scroll');
    const article = root.current!;
    const narrow = matchMedia('(width < 768px)');
    function syncWrap() {
      for (const button of article.querySelectorAll('[data-auto-wrap] [data-wrap]')) {
        button.setAttribute('aria-pressed', String(narrow.matches));
      }
    }
    syncWrap();
    narrow.addEventListener('change', syncWrap);
    const observer = new ResizeObserver(() => {
      tables.forEach(el => el.parentElement?.toggleAttribute('data-overflow', el.scrollWidth > el.clientWidth));
    });
    tables.forEach(el => observer.observe(el));
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    return () => {
      clearTimeout(hover.current);
      clearTimeout(timeout.current);
      observer.disconnect();
      narrow.removeEventListener('change', syncWrap);
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
    };
  }, [html]);

  function showLink(e: React.SyntheticEvent) {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[data-external-preview]');
    if (!link) return;
    clearTimeout(hover.current);
    hover.current = window.setTimeout(() => {
      const rect = link.getBoundingClientRect();
      const left = Math.max(12, Math.min(rect.left, innerWidth - 332));
      const top = rect.bottom + 100 > innerHeight ? rect.top - 88 : rect.bottom + 10;
      setPreview({ url: new URL(link.href), left, top });
    }, 150);
  }
  function hideLink() {
    clearTimeout(hover.current);
    setPreview(undefined);
  }
  async function copy(text: string, success: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(success);
    } catch { setNotice('Clipboard access unavailable'); }
    clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => setNotice(''), 1800);
  }
  function click(e: React.MouseEvent) {
    const button = (e.target as Element).closest('button');
    if (!button) return;
    const img = button.querySelector('img');
    if (img) setExpanded({ title: 'Diagram', image: img });
    if (button.dataset.section) {
      const url = new URL(location.href);
      url.hash = button.dataset.section;
      void copy(url.href, 'Section link copied');
    }
    const sample = button.closest<HTMLElement>('.code-sample,.table-sample');
    if (!sample) return;
    if (button.hasAttribute('data-copy-code')) void copy(sample.querySelector('pre')!.textContent ?? '', 'Code copied');
    if (button.hasAttribute('data-expand')) {
      setExpanded({ title: sample.matches('.table-sample') ? 'Table' : 'Code', markup: sample.outerHTML });
    }
    if (button.matches('[data-lines],[data-wrap]')) {
      if (button.hasAttribute('data-wrap')) sample.removeAttribute('data-auto-wrap');
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    }
  }
  const feedback = <div className="reader-notice" role="status">{notice}</div>;
  return (
    <div ref={root} onClick={click} onFocus={showLink} onBlur={hideLink} onMouseOver={showLink} onMouseOut={hideLink}>
      <Markup html={html} />
      {!expanded && feedback}
      {preview && <div className="link-preview-card" role="tooltip" style={{ left: preview.left, top: preview.top }}>
        <img alt="" src={`https://icons.duckduckgo.com/ip3/${preview.url.hostname}.ico`} referrerPolicy="no-referrer" width="22" height="22" />
        <div><strong>{preview.url.hostname}</strong><p>{preview.url.href}</p></div>
      </div>}
      {expanded && <ReaderDialog title={expanded.title} kind="expanded" close={() => setExpanded(undefined)}>
        {'image' in expanded
          ? <DiagramViewer src={expanded.image.src} alt={expanded.image.alt} />
          : <Markup html={expanded.markup} />}
        {feedback}
      </ReaderDialog>}
    </div>
  );
});
