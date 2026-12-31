import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, RotateCw, SkipBack, SkipForward, X } from 'lucide-react';
import { readingStart } from './reader-position';

type Passage = { element: HTMLElement; text: string; start: number; section: boolean };

// Short utterances work on engines that silently stop in the middle of long text.
function passages(includeCode: boolean) {
  const parts: Passage[] = [];
  let duration = 0;
  const blocks = document.querySelectorAll<HTMLElement>('.blog-content > div > .prose :is(h1,h2,h3,h4,h5,h6,p,li,pre,tr)');
  for (const element of blocks) {
    if (element.matches('pre') && !includeCode) continue;
    const copy = element.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('button,ol,ul,p,pre,table').forEach(node => node.remove());
    const text = element.matches('tr')
      ? Array.from(element.children, c => c.textContent).join(', ')
      : copy.textContent?.trim() ?? '';
    const chunks = text.replace(/\s+/g, ' ').match(/.{1,180}(?:[.!?;] | |$)|.{1,180}/g) ?? [];
    chunks.forEach((chunk, i) => {
      parts.push({ element, text: chunk, start: duration, section: i === 0 && element.matches('h1,h2') });
      duration += Math.max(1, chunk.trim().split(/\s+/).length / 2.6);
    });
  }
  return { parts, duration };
}

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

export default function ArticleListener({ slug, close }: { slug: string; close: () => void }) {
  const key = `reader:audio:${slug}`;
  const [standard] = useState(() => passages(false));
  const [track, setTrack] = useState(standard);
  const [index, setIndex] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(key));
      if (saved > 0 && track.parts[saved]) return saved;
    } catch { /* Session only. */ }
    const start = readingStart();
    const first = track.parts.findIndex(p => p.element.getBoundingClientRect().bottom > start);
    return Math.max(0, first);
  });
  const [speed, setSpeed] = useState(1);
  const [code, setCode] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [error, setError] = useState('');
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const part = track.parts[index];
  const previous = track.parts.findLastIndex((p, i) => p.section && i < index);
  const next = track.parts.findIndex((p, i) => p.section && i > index);
  const seek = (time: number) => setIndex(Math.max(0, track.parts.findLastIndex(p => p.start <= time)));

  useEffect(() => {
    if (!part || !playing) return;
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setError('Read aloud is unavailable in this browser.');
      setPlaying(false);
      return;
    }
    const speech = new SpeechSynthesisUtterance(part.text);
    utterance.current = speech;
    speech.lang = 'en-US';
    speech.rate = speed;
    speech.onstart = () => {
      setError('');
      part.element.classList.add('speaking');
      const rect = part.element.getBoundingClientRect();
      if (rect.top < readingStart() || rect.bottom > innerHeight - 150) part.element.scrollIntoView({ block: 'center' });
      try {
        const defaultIndex = code ? standard.parts.findIndex(p => p.element === part.element) : index;
        if (defaultIndex >= 0) localStorage.setItem(key, String(defaultIndex));
      } catch { /* Session only. */ }
    };
    speech.onend = () => {
      if (utterance.current !== speech) return;
      if (index + 1 < track.parts.length) setIndex(index + 1);
      else {
        setPlaying(false);
        setIndex(0);
        try { localStorage.removeItem(key); } catch { /* Session only. */ }
      }
    };
    speech.onerror = () => {
      if (utterance.current !== speech) return;
      setPlaying(false);
      setError('Unable to play. Check your device’s English voice and press Play.');
    };
    window.speechSynthesis.speak(speech);
    return () => {
      utterance.current = null;
      speech.onstart = speech.onerror = speech.onend = null;
      window.speechSynthesis.cancel();
      part.element.classList.remove('speaking');
    };
  }, [part, track, speed, index, code, playing, key, standard]);

  return (
    <section className="listen-player" aria-label="Read aloud">
      <div className="listen-buttons">
        <button aria-label="Previous section" onClick={() => setIndex(Math.max(0, previous))}><SkipBack /></button>
        <button aria-label="Back about 15 seconds" onClick={() => seek((part?.start ?? 0) - 15 * speed)}><RotateCcw /><small>15</small></button>
        <button className="play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)}>{playing ? <Pause /> : <Play />}</button>
        <button aria-label="Forward about 15 seconds" onClick={() => seek((part?.start ?? 0) + 15 * speed)}><RotateCw /><small>15</small></button>
        <button aria-label="Next section" disabled={next < 0} onClick={() => setIndex(next)}><SkipForward /></button>
        <select aria-label="Reading speed" value={speed} onChange={e => setSpeed(Number(e.target.value))}>
          {[0.75, 1, 1.25, 1.5, 1.75, 2].map(rate => <option value={rate} key={rate}>{rate}×</option>)}
        </select>
        <button aria-label="Close player" onClick={close}><X /></button>
      </div>
      <div className="listen-timeline">
        <label><input type="checkbox" checked={code} onChange={e => {
          const nextTrack = e.target.checked ? passages(true) : standard;
          const at = nextTrack.parts.findIndex(p => p.element === part.element ||
            (part.element.compareDocumentPosition(p.element) & Node.DOCUMENT_POSITION_FOLLOWING));
          setIndex(Math.max(0, at));
          setCode(e.target.checked);
          setTrack(nextTrack);
        }} /> Code</label>
        <input aria-label="Estimated playback position" type="range" min={0} max={track.duration} value={part?.start ?? 0} onChange={e => seek(Number(e.target.value))} />
        <span>≈ {clock((part?.start ?? 0) / speed)} / {clock(track.duration / speed)}</span>
      </div>
      {error && <p role="status">{error}</p>}
    </section>
  );
}
