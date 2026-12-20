"use client";

import { useRef, useState } from "react";
import { ClipboardCopy, ClipboardCheck } from "lucide-react";
import { Tooltip } from "./blog-content-wrapper";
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
  orientation?: 'horizontal' | 'vertical';
}

export default function CopyMarkdownButton({
  slug,
  content,
  frontmatter,
  orientation = 'horizontal',
}: CopyMarkdownButtonProps) {
  const [copied, setCopied] = useState(false);
  const cachedContentRef = useRef<string | undefined>(content);

  const handleCopy = async () => {
    try {
      let markdownBody = cachedContentRef.current;
      if (markdownBody === undefined) {
        const result = await getBlogMarkdownServer({ data: { slug } });
        markdownBody = result.content;
        cachedContentRef.current = markdownBody;
      }

      const fullMarkdown = `# ${frontmatter.title}

**Author:** ${frontmatter.author}
**Date:** ${frontmatter.date}
**Tags:** ${frontmatter.tags.join(", ")}

${frontmatter.description}

---

${markdownBody}`;

      await navigator.clipboard.writeText(fullMarkdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <Tooltip content={copied ? "Copied!" : "Copy Markdown"} orientation={orientation}>
      <button
        type="button"
        onClick={handleCopy}
        className="story-button size-[38px]"
        aria-label="Copy as Markdown"
      >
        {copied ? (
          <ClipboardCheck size={18} className="text-(--accent) transition-transform duration-200" />
        ) : (
          <ClipboardCopy size={18} className="transition-transform duration-200" />
        )}
      </button>
    </Tooltip>
  );
}
