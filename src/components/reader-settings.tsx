import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Minus, Plus, RotateCcw, X } from 'lucide-react';
import { readingStart } from './reader-position';

const choices = {
  Typeface: ['Inter', 'Geist', 'Serif', 'Mono'],
  Spacing: ['Compact', 'Comfortable', 'Relaxed'],
  Width: ['Narrow', 'Standard', 'Wide'],
  Appearance: ['Site', 'Light', 'Sepia', 'Dark', 'System'],
};
type Options = Record<keyof typeof choices, string> & { size: number };
const defaults: Options = { Typeface: 'Inter', Spacing: 'Comfortable', Width: 'Standard', Appearance: 'Site', size: 0 };
const keys = Object.keys(choices) as (keyof typeof choices)[];
const storageKey = 'reader:settings';

// Apply preferences before the first paint of a prerendered article.
export const readerBootstrap = `(() => {
  try {
    const prefs = JSON.parse(localStorage.getItem('${storageKey}'));
    if (!prefs) return;
    const root = document.documentElement;
    for (const field of ${JSON.stringify(keys)}) root.dataset['reader' + field] = prefs[field];
    if (prefs.size >= 14 && prefs.size <= 32) root.style.setProperty('--reader-size', Number(prefs.size)/16+'rem');
  } catch {}
})();`;

export function ReaderDialog({ title, close, children, kind }: {
  title: string; close: () => void; children: ReactNode; kind: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} className={`reader-dialog ${kind}`} aria-label={title} onCancel={close}
      onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div>
        <header><strong>{title}</strong><button aria-label={`Close ${title}`} onClick={close}><X size={18} /></button></header>
        {children}
      </div>
    </dialog>
  );
}

function defaultTextSize() {
  return Number(getComputedStyle(document.querySelector('.story')!).getPropertyValue('--reader-default'));
}

export function ReaderSettings() {
  const [prefs, setPrefs] = useState(() => {
    const root = document.documentElement;
    const initial = { ...defaults };
    for (const key of keys) {
      const value = root.dataset[`reader${key}`];
      if (value && choices[key].includes(value)) initial[key] = value;
    }
    initial.size = parseFloat(root.style.getPropertyValue('--reader-size')) * 16 || 0;
    return initial;
  });
  const [defaultSize, setDefaultSize] = useState(defaultTextSize);
  useEffect(() => {
    const measure = () => setDefaultSize(defaultTextSize());
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  const size = prefs.size || defaultSize;
  function update(next: Options) {
    const root = document.documentElement;
    const start = readingStart();
    const paragraph = Array.from(document.querySelectorAll('.blog-content .prose > *'))
      .find(el => el.getBoundingClientRect().bottom > start);
    const top = paragraph?.getBoundingClientRect().top;
    for (const key of keys) root.dataset[`reader${key}`] = next[key];
    root.style.setProperty('--reader-size', next.size ? `${next.size / 16}rem` : '');
    if (paragraph && top !== undefined && top < innerHeight / 2 && scrollY > 0) {
      window.scrollBy({ top: paragraph.getBoundingClientRect().top - top, behavior: 'instant' });
    }
    setPrefs(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Session only. */ }
  }
  return (
    <div className="settings-grid">
      <div className="text-stepper">
        <span>Text size</span>
        <button disabled={size <= 14} onClick={() => update({ ...prefs, size: size - 1 })} aria-label="Decrease font size"><Minus size={16} /></button>
        <output>{size}px</output>
        <button disabled={size >= 32} onClick={() => update({ ...prefs, size: size + 1 })} aria-label="Increase font size"><Plus size={16} /></button>
      </div>
      {keys.map(key => (
        <fieldset key={key}>
          <legend>{key}</legend>
          <div>{choices[key].map(value => (
            <button key={value} aria-pressed={prefs[key] === value} data-option={value}
              onClick={() => update({ ...prefs, [key]: value })}>{value}</button>
          ))}</div>
        </fieldset>
      ))}
      <button className="reset-reader" onClick={() => update(defaults)}><RotateCcw size={14} />Reset to defaults</button>
    </div>
  );
}
