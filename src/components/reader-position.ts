import { useEffect, useRef, useState } from 'react';
import type { Heading } from '@/types/blog';

type Position = { id: string; fraction: number; percent: number };
const clamp = (value: number) => Math.max(0, Math.min(1, value));

// Match the sticky header and the heading's scroll-margin-top.
export function readingStart() {
  return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 18;
}

export function useReaderPosition(slug: string, headings: Heading[]) {
  const bar = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState<Position>();
  const [active, setActive] = useState('');
  const [percent, setPercent] = useState(0);
  const key = `reader:position:${slug}`;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let initial = true;
    function focusHash() {
      const target = document.querySelector<HTMLElement>('.blog-content :target');
      if (target) target.focus({ preventScroll: true });
    }
    function cancel() { initial = false; }
    window.addEventListener('hashchange', focusHash, { signal });
    if (location.hash) {
      // A font swap above a deep link can move it after the native fragment jump.
      for (const event of ['wheel', 'pointerdown', 'touchstart', 'keydown', 'hashchange']) {
        window.addEventListener(event, cancel, { signal, once: true, passive: true });
      }
      void document.fonts.ready.then(() => requestAnimationFrame(() => {
        if (!initial || signal.aborted) return;
        const target = document.querySelector<HTMLElement>('.blog-content :target');
        target?.scrollIntoView({ behavior: 'instant' });
        focusHash();
      }));
    }
    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    const article = document.querySelector<HTMLElement>('.blog-content')!;
    const sections = Array.from(article.querySelectorAll<HTMLElement>('h1[id],h2[id],h3[id],h4[id],h5[id],h6[id]'));
    const mast = document.querySelector<HTMLElement>('.masthead')!;
    const tools = document.querySelector<HTMLElement>('.reader-tools')!;
    const blocks = Array.from(article.querySelectorAll('.prose > *'));
    let blockOffsets: number[] = [];
    let lastOffset = -1;
    let width = innerWidth;
    let offsets: number[] = [];
    let start = 0;
    let frame = 0;
    let timer = 0;
    let position: Position | undefined;
    try {
      const last: Position | null = JSON.parse(localStorage.getItem(key) || 'null');
      if (last && !location.hash && window.scrollY < 5 && Number.isFinite(last.fraction) &&
        (!last.id || headings.some(h => h.id === last.id))) setSaved(last);
    } catch { /* Storage can be disabled. */ }

    function save() {
      if (!position) return;
      try {
        if (position.percent >= 99) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(position));
      } catch { /* Optional local progress. */ }
    }
    function update() {
      frame = 0;
      const { top, height } = article.getBoundingClientRect();
      const offset = start - top;
      lastOffset = offset;
      const ratio = clamp(offset / Math.max(1, height - innerHeight + start));
      const index = offsets.findLastIndex(y => y <= offset + 4);
      const id = headings[index]?.id ?? '';
      const rounded = Math.floor(ratio * 100);
      if (bar.current) bar.current.style.transform = `scaleX(${ratio})`;
      setPercent(rounded);
      setActive(id);
      if (offset > 80) setSaved(undefined);
      if (rounded < 2) {
        if (position) {
          clearTimeout(timer);
          position = undefined;
          try { localStorage.removeItem(key); } catch { /* Storage is optional. */ }
        }
        return;
      }
      const from = offsets[index] ?? 0;
      const to = offsets[index + 1] ?? height;
      position = { id, fraction: clamp((offset - from) / Math.max(1, to - from)), percent: rounded };
      clearTimeout(timer);
      timer = window.setTimeout(save, 400);
    }
    function measure() {
      // Rotation and browser zoom can move a long article by thousands of pixels.
      // Keep the same point within the block at the top of the reading area.
      const reflow = width !== innerWidth && lastOffset >= 0 && lastOffset < blockOffsets[blocks.length];
      const previous = blockOffsets;
      width = innerWidth;
      start = readingStart();
      const { top, height } = article.getBoundingClientRect();
      offsets = sections.map(el => el.getBoundingClientRect().top - top);
      blockOffsets = [...blocks.map(el => el.getBoundingClientRect().top - top), height];
      if (reflow) {
        const i = Math.max(0, previous.findLastIndex(y => y <= lastOffset));
        const fraction = clamp((lastOffset - previous[i]) / Math.max(1, previous[i + 1] - previous[i]));
        lastOffset = blockOffsets[i] + fraction * (blockOffsets[i + 1] - blockOffsets[i]);
        window.scrollBy({ top: top + lastOffset - start, behavior: 'instant' });
      }
      schedule();
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(article);
    observer.observe(mast);
    observer.observe(tools);
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('pagehide', save);
    return () => {
      save();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      window.removeEventListener('pagehide', save);
    };
  }, [headings, key]);

  function resume() {
    if (!saved) return;
    const article = document.querySelector('.blog-content')!;
    const next = headings[headings.findIndex(h => h.id === saved.id) + 1];
    const from = (document.getElementById(saved.id) ?? article).getBoundingClientRect().top;
    const to = document.getElementById(next?.id)?.getBoundingClientRect().top ?? article.getBoundingClientRect().bottom;
    window.scrollBy({ top: from + (to - from) * clamp(saved.fraction) - readingStart(), behavior: 'instant' });
    setSaved(undefined);
  }
  function forget() {
    setSaved(undefined);
    try { localStorage.removeItem(key); } catch { /* Optional local progress. */ }
  }
  return { bar, active, percent, saved, resume, forget };
}
