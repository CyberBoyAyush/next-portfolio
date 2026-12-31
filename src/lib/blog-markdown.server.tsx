import { renderToStaticMarkup } from 'react-dom/server';
import type { Root } from 'hast';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';
import { ArrowUpRight, Copy, Expand, Hash, Link2, WrapText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import remarkAlert from 'remark-github-blockquote-alert';
import { createCssVariablesTheme, createHighlighterCore } from '@shikijs/core';
import { createJavaScriptRegexEngine } from '@shikijs/engine-javascript';
import dimensions from '@/data/blog-image-sizes.json';
import type { Heading } from '@/types/blog';

const sizes: Record<string, number[]> = dimensions;
const cache = new Map<string, { html: string; headings: Heading[] }>();
const highlighter = createHighlighterCore({
  engine: createJavaScriptRegexEngine(),
  themes: [createCssVariablesTheme()],
  langs: [
    import('@shikijs/langs/tsx'), import('@shikijs/langs/typescript'),
    import('@shikijs/langs/javascript'), import('@shikijs/langs/markdown'),
    import('@shikijs/langs/sql'), import('@shikijs/langs/prisma'),
    import('@shikijs/langs/shellscript'), import('@shikijs/langs/json'), import('@shikijs/langs/xml'),
  ],
});

function highlighted(meta: unknown, line: number) {
  const ranges = typeof meta === 'string' && meta.match(/\{([\d,\s-]+)\}/)?.[1];
  return ranges && ranges.split(',').some(range => {
    const [start, end = start] = range.split('-').map(Number);
    return line >= start && line <= end;
  });
}

export async function compileBlogMarkdownToHtml(slug: string, content: string) {
  const cached = cache.get(slug);
  if (cached) return cached;
  const syntax = await highlighter;
  const headings: Heading[] = [];
  function indexArticle() {
    return (tree: Root) => visit(tree, 'element', node => {
      if (!/^h[1-6]$/.test(node.tagName) || !node.properties.id) return;
      const id = String(node.properties.id);
      const text = toString(node);
      headings.push({ id, level: Number(node.tagName[1]), text });
      node.properties.tabIndex = -1;
      node.children.push({
        type: 'element', tagName: 'button', children: [],
        properties: { 'data-section': id, ariaLabel: `Copy link to ${text}` },
      });
    });
  }

  const html = renderToStaticMarkup(
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkAlert]}
      rehypePlugins={[rehypeSlug, indexArticle]}
      components={{
        button: ({ node: _node, ...props }) => <button {...props} title="Copy section link"><Link2 size={17} /></button>,
        table: ({ node: _node, ...props }) => (
          <div className="table-sample">
            <header><span className="caption">Table</span><button data-expand title="Expand table" aria-label="Expand table"><Expand size={16} /></button></header>
            <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table"><table {...props} /></div>
          </div>
        ),
        pre: ({ node, children }) => {
          const code = node?.children[0];
          if (code?.type !== 'element' || code.tagName !== 'code') return <pre>{children}</pre>;
          const language = String(code.properties.className ?? '').match(/language-([\w+-]+)/)?.[1] ?? '';
          const lang = syntax.getLoadedLanguages().includes(language) ? language : 'text';
          const source = toString(code).replace(/\n$/, '');
          const { tokens } = syntax.codeToTokens(source, { lang, theme: 'css-variables' });
          return (
            <div className="code-sample" data-auto-wrap={lang !== 'text' ? '' : undefined}>
              <header>
                <span className="caption">{language || 'Code'}</span>
                <button data-lines aria-pressed="false" title="Line numbers" aria-label="Line numbers"><Hash size={16} /></button>
                <button data-wrap aria-pressed="false" title="Wrap lines" aria-label="Wrap lines"><WrapText size={16} /></button>
                <button data-expand title="Expand code" aria-label="Expand code"><Expand size={16} /></button>
                <button data-copy-code title="Copy code" aria-label="Copy code"><Copy size={16} /></button>
              </header>
              <pre tabIndex={0}><code>{tokens.map((line, index) => (
                <span key={index} className={highlighted(code.data?.meta, index + 1) ? 'line marked' : 'line'}>
                  {line.map(({ color, content }, i) => {
                    const token = color?.match(/--shiki-token-([\w-]+)/)?.[1];
                    return token ? <span key={i} className={`tok-${token}`}>{content}</span> : content;
                  })}
                  {'\n'}
                </span>
              ))}</code></pre>
            </div>
          );
        },
        a: ({ node: _node, href, children, ...props }) => {
          if (!href || !/^https?:\/\//i.test(href) || /^https?:\/\/(?:www\.)?aysh\.me(?:\/|$)/i.test(href)) {
            return <a href={href} {...props}>{children}</a>;
          }
          return (
            <a {...props} href={href} target="_blank" rel="noopener noreferrer" data-external-preview>
              {children}<ArrowUpRight size="0.85em" className="inline-block ml-0.5" />
            </a>
          );
        },
        img: ({ node: _node, src, alt, ...props }) => {
          if (typeof src !== 'string' || !src) return null;
          const [width, height] = sizes[src] ?? [];
          return (
            <button className="diagram" aria-label={`Enlarge: ${alt || 'diagram'}`}>
              <img {...props} src={src} width={width} height={height} alt={alt ?? ''} loading="lazy" decoding="async" />
            </button>
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );
  const result = { html, headings };
  cache.set(slug, result);
  return result;
}
