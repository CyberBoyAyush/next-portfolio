import { useEffect, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { ArrowUpRight, Check, Link2 } from 'lucide-react';
import { logos, useLogoPreview } from '@/lib/logos';
import '@/styles/logos.css';

export const Route = createFileRoute('/logos')({
  head: () => ({
    meta: [
      { title: 'Logo proofs — Ayush Sharma' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: LogoProofs,
});

type Logo = (typeof logos)[number];
const number = (id: number) => String(id).padStart(2, '0');

function Sample({ item, size }: { item: Logo; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
      {item.glyph}
    </svg>
  );
}

function CopyLink({ id }: { id: number }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    const url = `${window.location.origin}/logos?logo=${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt('Copy this preview link:', url);
    }
  }

  const Icon = copied ? Check : Link2;
  return (
    <button type="button" className="pill" onClick={copy}>
      <Icon size={15} aria-hidden />
      <span aria-live="polite">{copied ? 'Copied' : 'Copy link'}</span>
    </button>
  );
}

function LogoProofs() {
  const { selected, select } = useLogoPreview();
  return (
    <div className="wrap logo-sheet enter">
      <header>
        <div>
          <span className="eyebrow">Identity studies / {logos.length} marks</span>
          <h1>Logo proofs<span>.</span></h1>
        </div>
        <p>Choose a mark to try it in the navigation. Your preview won’t change the public site.</p>
      </header>

      <fieldset className="logo-grid">
        <legend className="sr-only">Choose a logo to preview</legend>
        {logos.map((item) => (
          <label key={item.id}>
            <input
              type="radio"
              name="logo"
              value={item.id}
              checked={selected.id === item.id}
              onChange={() => select(item.id)}
            />
            <span className="caption">{number(item.id)}</span>
            {selected.id === item.id && <Check size={16} aria-hidden />}
            <Sample item={item} />
            <span className="logo-name">{item.name}</span>
          </label>
        ))}
      </fieldset>

      <section className="logo-preview" aria-labelledby="logo-heading">
        <div className="logo-pair" aria-label="Positive and reversed marks" role="img">
          <Sample item={selected} />
          <Sample item={selected} />
        </div>
        <div className="logo-applications">
          <div><Sample item={selected} size={34} />Ayush Sharma</div>
          <div>
            {[16, 24, 32].map((size) => (
              <span className="caption" key={size}>
                <Sample item={selected} size={size} />{size}px
              </span>
            ))}
          </div>
        </div>
        <div className="logo-details">
          <div aria-live="polite" aria-atomic="true">
            <h2 id="logo-heading"><span>{number(selected.id)}</span>{selected.name}</h2>
            <p>{selected.story}</p>
          </div>
          <div className="actions">
            <CopyLink key={selected.id} id={selected.id} />
            <a href={`/?logo=${selected.id}`} className="text-link">
              Preview on site <ArrowUpRight size={16} aria-hidden />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
