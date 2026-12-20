'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const SHOW_DELAY_MS = 150;
const CARD_WIDTH = 320;
const CARD_OFFSET = 10;

const COPY_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
const CHECK_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-(--accent)" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

type LinkPreviewState = {
  href: string;
  domain: string;
  top: number;
  left: number;
  faviconIndex: number;
};

function getDomain(href: string): string {
  try {
    return new URL(href).hostname.replace(/^www\./, '');
  } catch {
    return href;
  }
}

function getFaviconCandidates(domain: string): string[] {
  if (!domain) return [];
  return [
    `https://icons.duckduckgo.com/ip3/${domain}.ico`,
    `https://www.google.com/s2/favicons?domain=${domain}&sz=64`,
  ];
}

export default function BlogArticleBody({ html }: { html: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const showTimerRef = useRef<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [preview, setPreview] = useState<LinkPreviewState | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lightbox keyboard & scroll-lock handling
  useEffect(() => {
    if (!lightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKeyDown);
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 40);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(t);
    };
  }, [lightbox]);

  // Dismiss link preview on scroll or resize
  useEffect(() => {
    if (!preview) return;
    const dismiss = () => {
      if (showTimerRef.current !== null) {
        window.clearTimeout(showTimerRef.current);
        showTimerRef.current = null;
      }
      setPreview(null);
    };
    window.addEventListener('scroll', dismiss, { passive: true, capture: true });
    window.addEventListener('resize', dismiss);
    return () => {
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
    };
  }, [preview]);

  const computeLinkPreview = useCallback((anchor: HTMLAnchorElement): LinkPreviewState => {
    const rect = anchor.getBoundingClientRect();
    const estimatedCardHeight = 80;
    const spaceBelow = window.innerHeight - rect.bottom;
    const placement =
      spaceBelow < estimatedCardHeight + CARD_OFFSET + 16 && rect.top > estimatedCardHeight + CARD_OFFSET + 16
        ? 'top'
        : 'bottom';
    const top = placement === 'bottom' ? rect.bottom + CARD_OFFSET : rect.top - CARD_OFFSET - estimatedCardHeight;
    const margin = 12;
    let left = rect.left;
    const maxLeft = window.innerWidth - CARD_WIDTH - margin;
    if (left > maxLeft) left = maxLeft;
    if (left < margin) left = margin;
    return {
      href: anchor.href,
      domain: getDomain(anchor.href),
      top,
      left,
      faviconIndex: 0,
    };
  }, []);

  // Single delegated event handler on article container for code copy, image zoom, and external link preview
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const copyBtn = target.closest<HTMLButtonElement>('button[data-copy-code]');
      if (copyBtn) {
        const sample = copyBtn.closest('.code-sample');
        const codeEl = sample?.querySelector('pre code');
        if (codeEl) {
          void navigator.clipboard.writeText(codeEl.textContent || '').then(() => {
            copyBtn.innerHTML = CHECK_SVG;
            copyBtn.setAttribute('aria-label', 'Code copied');
            window.setTimeout(() => {
              copyBtn.innerHTML = COPY_SVG;
              copyBtn.setAttribute('aria-label', 'Copy code');
            }, 2000);
          });
        }
        return;
      }

      const img = target.closest<HTMLImageElement>('img[data-zoomable]');
      if (img) {
        setLightbox({ src: img.src, alt: img.alt || '' });
      }
    };

    const onPointerOver = (e: MouseEvent) => {
      if (!canHover()) return;
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[data-external-preview]');
      if (!anchor || anchor.closest('pre, code')) return;
      if (showTimerRef.current !== null) window.clearTimeout(showTimerRef.current);
      showTimerRef.current = window.setTimeout(() => {
        setPreview(computeLinkPreview(anchor));
      }, SHOW_DELAY_MS);
    };

    const onPointerOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[data-external-preview]');
      if (!anchor) return;
      if (anchor.contains(e.relatedTarget as Node | null)) return;
      if (showTimerRef.current !== null) {
        window.clearTimeout(showTimerRef.current);
        showTimerRef.current = null;
      }
      setPreview(null);
    };

    const onFocusIn = (e: FocusEvent) => {
      if (!canHover()) return;
      const anchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[data-external-preview]');
      if (!anchor || anchor.closest('pre, code')) return;
      setPreview(computeLinkPreview(anchor));
    };

    const onFocusOut = (e: FocusEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[data-external-preview]');
      if (!anchor) return;
      setPreview(null);
    };

    root.addEventListener('click', onClick);
    root.addEventListener('mouseover', onPointerOver);
    root.addEventListener('mouseout', onPointerOut);
    root.addEventListener('focusin', onFocusIn);
    root.addEventListener('focusout', onFocusOut);

    return () => {
      if (showTimerRef.current !== null) window.clearTimeout(showTimerRef.current);
      root.removeEventListener('click', onClick);
      root.removeEventListener('mouseover', onPointerOver);
      root.removeEventListener('mouseout', onPointerOut);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
    };
  }, [computeLinkPreview]);

  const faviconCandidates = preview ? getFaviconCandidates(preview.domain) : [];
  const faviconUrl =
    preview && preview.faviconIndex < faviconCandidates.length ? faviconCandidates[preview.faviconIndex] : '';

  return (
    <>
      <div
        ref={containerRef}
        className="prose prose-invert prose-base sm:prose-lg max-w-none"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {mounted &&
        preview &&
        createPortal(
          <div
            role="tooltip"
            style={{
              position: 'fixed',
              top: preview.top,
              left: preview.left,
              width: CARD_WIDTH,
              maxWidth: 'calc(100vw - 24px)',
              zIndex: 9999,
              pointerEvents: 'none',
            }}
            className="link-preview-card enter"
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 14px',
                borderRadius: 12,
                backdropFilter: 'blur(14px) saturate(160%)',
                WebkitBackdropFilter: 'blur(14px) saturate(160%)',
              }}
              className="link-preview-card__inner"
            >
              <div
                style={{
                  flex: '0 0 auto',
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
                className="link-preview-card__favicon"
              >
                {faviconUrl ? (
                  <img
                    src={faviconUrl}
                    alt=""
                    width={28}
                    height={28}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setPreview((p) => (p ? { ...p, faviconIndex: p.faviconIndex + 1 } : null))
                    }
                    style={{ width: 28, height: 28, display: 'block' }}
                  />
                ) : (
                  <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.85 }}>
                    {preview.domain.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  className="link-preview-card__domain"
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    letterSpacing: '-0.005em',
                    lineHeight: 1.2,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {preview.domain}
                </div>
                <div
                  className="link-preview-card__url"
                  style={{
                    marginTop: 3,
                    fontSize: 11.5,
                    lineHeight: 1.35,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {preview.href}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {mounted &&
        lightbox &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Image preview"
            onClick={() => setLightbox(null)}
            className="enter"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'color-mix(in srgb, var(--background) 92%, transparent)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              padding: '2rem',
            }}
          >
            <img
              src={lightbox.src}
              alt={lightbox.alt}
              onClick={(e) => {
                e.stopPropagation();
                setLightbox(null);
              }}
              style={{
                maxWidth: '95vw',
                maxHeight: '90vh',
                objectFit: 'contain',
                borderRadius: '0.75rem',
                cursor: 'zoom-out',
                boxShadow: '0 0 0 1px var(--line)',
              }}
            />
            <button
              ref={closeBtnRef}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightbox(null);
              }}
              aria-label="Close image preview"
              className="blog-image-lightbox__close"
              style={{
                position: 'fixed',
                top: 16,
                right: 16,
                width: 40,
                height: 40,
                borderRadius: '9999px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 10000,
              }}
            >
              <X size={20} strokeWidth={2.25} />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              className="blog-image-lightbox__hint"
              style={{
                position: 'fixed',
                bottom: 'max(env(safe-area-inset-bottom, 0px), 16px)',
                left: 16,
                right: 16,
                color: 'var(--soft)',
                fontFamily: 'var(--font-jetbrains-mono)',
                pointerEvents: 'none',
                userSelect: 'none',
                textAlign: 'center',
                letterSpacing: '0.04em',
              }}
            >
              <span className="blog-image-lightbox__hint--desktop">
                Press ESC or click anywhere to close
              </span>
              <span className="blog-image-lightbox__hint--mobile">
                Tap anywhere to close
              </span>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
