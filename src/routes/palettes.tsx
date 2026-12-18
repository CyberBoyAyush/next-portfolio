import { createFileRoute } from '@tanstack/react-router';
import { ArrowLeft, ArrowUpRight, Check, Moon, Sun } from 'lucide-react';
import Link from '@/components/link';
import { Mark } from '@/components/print';
import { useTheme } from '@/components/theme-provider';
import { palettes, paletteStyle, usePalette } from '@/lib/palettes';
import '@/styles/palettes.css';

export const Route = createFileRoute('/palettes')({
  head: () => ({
    meta: [
      { title: 'Color chart — Ayush Sharma' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: ColorChart,
});

type Palette = (typeof palettes)[number];
const inks = [
  'background', 'foreground', 'accent',
  'panel', 'soft', 'muted',
  'line', 'stamp', 'stamp-ink',
] as const;

function Proof({ entry, mode }: { entry: Palette; mode: 'dark' | 'light' }) {
  const colors = entry[mode];
  const Icon = mode === 'dark' ? Moon : Sun;
  const { selectPalette } = usePalette();
  const { setTheme } = useTheme();
  function applyProof() {
    selectPalette(entry.id);
    setTheme(mode);
  }

  return (
    <figure className="ink-proof" style={paletteStyle(colors)}>
      <figcaption className="caption">
        <Icon size={14} aria-hidden /> {mode} <Mark />
      </figcaption>
      <p className="ink-title">Field <em>notes.</em></p>
      <p>On building software and running it in production.</p>
      <div className="actions">
        <Link href="/" onClick={applyProof} className="pill primary">View site <ArrowUpRight size={15} /></Link>
        <Link href="/blogs" onClick={applyProof} className="pill">Read blogs</Link>
      </div>
      <dl>
        {inks.map((ink) => (
          <div key={ink}>
            <dt>{ink}</dt>
            <dd><span style={{ backgroundColor: colors[ink] }} />{colors[ink]}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

function ColorChart() {
  const { palette, selectPalette } = usePalette();
  const { theme } = useTheme();
  return (
    <div className="wrap ink-chart enter">
      <nav aria-label="Return to site">
        <Link href="/" className="text-link"><ArrowLeft size={16} /> Portfolio</Link>
        <Link href="/blogs" className="text-link">Blogs <ArrowUpRight size={16} /></Link>
      </nav>
      <header className="section-title">
        <div>
          <span className="eyebrow">Print proofs / {palettes.length} palettes</span>
          <h1>Color <em>chart.</em></h1>
        </div>
        <p>Select a palette to try it across the site. Your choice stays on this device.</p>
      </header>
      <div className="ink-strip" role="group" aria-label={`Choose a palette, ${theme} previews`}>
        {palettes.map((entry) => (
          <button
            type="button"
            key={entry.id}
            style={paletteStyle(entry[theme])}
            aria-pressed={entry.id === palette.id}
            onClick={() => selectPalette(entry.id)}
          >
            <Mark />
            {entry.name}
            {entry.id === palette.id && <Check aria-hidden size={16} />}
          </button>
        ))}
      </div>
      {palettes.map((entry, index) => {
        const active = entry.id === palette.id;
        return (
          <section key={entry.id} className="ink-sheet" aria-labelledby={`ink-${entry.id}`}>
            <header>
              <span className="caption">Plate {String(index + 1).padStart(2, '0')}{index === 0 && ' / Default'}</span>
              <h2 id={`ink-${entry.id}`}>{entry.name}</h2>
              <p>{entry.mood}</p>
              <button
                type="button"
                className={active ? 'pill primary' : 'pill'}
                aria-label={`Use ${entry.name}`}
                aria-pressed={active}
                onClick={() => selectPalette(entry.id)}
              >
                {active ? <><Check size={16} /> Active</> : 'Use palette'}
              </button>
            </header>
            <div className="ink-pair">
              <Proof entry={entry} mode="dark" />
              <Proof entry={entry} mode="light" />
            </div>
          </section>
        );
      })}
    </div>
  );
}
