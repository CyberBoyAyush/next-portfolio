import { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';

const SITE_DOMAIN = 'ayushsharma.in';
const compiledHtmlCache = new Map<string, string>();

function isExternalLink(href: string): boolean {
  if (!href) return false;
  if (href.startsWith('#') || href.startsWith('/') || href.startsWith('?')) return false;
  if (href.startsWith('mailto:') || href.startsWith('tel:')) return false;
  if (!/^https?:\/\//i.test(href)) return false;
  try {
    const url = new URL(href);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    return host !== SITE_DOMAIN && !host.endsWith(`.${SITE_DOMAIN}`);
  } catch {
    return false;
  }
}

function extractLanguage(children: ReactNode): string {
  if (isValidElement<{ className?: string }>(children)) {
    const cls = children.props?.className ?? '';
    const langClass = cls.split(/\s+/).find((c) => c.startsWith('language-'));
    if (langClass) return langClass.replace('language-', '');
  }
  return '';
}

export function compileBlogMarkdownToHtml(slug: string, content: string): string {
  const cached = compiledHtmlCache.get(slug);
  if (cached !== undefined) return cached;

  const html = renderToStaticMarkup(
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeHighlight, rehypeSlug]}
      components={{
        pre: ({ node: _node, children, ...props }) => {
          const language = extractLanguage(children);
          return (
            <div className="code-sample">
              <header>
                <span className="caption">{language || 'Code'}</span>
                <button type="button" data-copy-code="true" aria-label="Copy code">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                </button>
              </header>
              <pre {...props}>{children}</pre>
            </div>
          );
        },
        a: ({ node: _node, href, children, ...props }) => {
          const safeHref = href ?? '#';
          if (!isExternalLink(safeHref)) {
            return (
              <a href={safeHref} {...props}>
                {children}
              </a>
            );
          }
          return (
            <a
              {...props}
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              data-external-preview="true"
            >
              {children}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{
                  display: 'inline-block',
                  width: '0.85em',
                  height: '0.85em',
                  verticalAlign: '-0.08em',
                  marginLeft: '0.15em',
                  opacity: 0.75,
                }}
              >
                <path d="M7 7h10v10" />
                <path d="M7 17 17 7" />
              </svg>
            </a>
          );
        },
        img: ({ node: _node, src, alt, ...props }) => {
          const safeSrc = typeof src === 'string' ? src : '';
          if (!safeSrc) return null;
          return (
            <img
              {...props}
              src={safeSrc}
              alt={alt ?? ''}
              loading="lazy"
              decoding="async"
              data-zoomable="true"
              style={{ cursor: 'zoom-in' }}
            />
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );

  compiledHtmlCache.set(slug, html);
  return html;
}
