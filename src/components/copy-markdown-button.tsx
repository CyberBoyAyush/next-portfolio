"use client";

import { useEffect, useRef, useState } from "react";
import { FileCode2, Check, AlertCircle } from "lucide-react";
import { getBlogMarkdownServer } from "@/lib/blog-functions";

interface CopyMarkdownButtonProps {
  slug: string;
  content?: string;
  frontmatter: {
    title: string;
    description: string;
    date: string;
    author: string;
    tags: string[];
  };
}

export default function CopyMarkdownButton({
  slug,
  content,
  frontmatter,
}: CopyMarkdownButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'error'>('idle');
  const timer = useRef(0);
  const cachedContentRef = useRef<string | undefined>(content);
  useEffect(() => () => clearTimeout(timer.current), []);

  const markdown = async () => {
    cachedContentRef.current ??= (await getBlogMarkdownServer({ data: { slug } })).content;
    return `# ${frontmatter.title}

**Author:** ${frontmatter.author}
**Date:** ${frontmatter.date}
**Tags:** ${frontmatter.tags.join(", ")}

${frontmatter.description}

---

${cachedContentRef.current}`;
  };

  const handleCopy = async () => {
    clearTimeout(timer.current);
    setStatus('copying');
    try {
      // Safari needs the clipboard request to start during the user gesture.
      if (window.ClipboardItem && navigator.clipboard?.write) {
        const text = markdown().then(value => new Blob([value], { type: 'text/plain' }));
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text })]);
      } else {
        await navigator.clipboard.writeText(await markdown());
      }
      setStatus('copied');
    } catch {
      setStatus('error');
    }
    timer.current = window.setTimeout(() => setStatus('idle'), 2400);
  };

  const Icon = status === 'copied' ? Check : status === 'error' ? AlertCircle : FileCode2;
  return (
    <button type="button" className="article-action markdown-copy" onClick={handleCopy}
      aria-label="Copy as Markdown" disabled={status === 'copying'} data-status={status}>
      <Icon size={16} />
      <span aria-live="polite">{status === 'idle' ? <>Copy <span>Markdown</span><abbr>MD</abbr></>
        : status === 'copied' ? 'Copied' : status === 'copying' ? 'Copying…' : 'Copy failed'}</span>
    </button>
  );
}
