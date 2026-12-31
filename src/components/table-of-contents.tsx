import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ArrowUp, ArrowDown } from 'lucide-react';
import type { Heading } from '@/types/blog';

export function groupHeadings(headings: Heading[]) {
  const groups: (Heading & { children: Heading[] })[] = [];
  for (const heading of headings) {
    if (heading.level <= 2 || !groups.length) groups.push({ ...heading, children: [] });
    else groups[groups.length - 1].children.push(heading);
  }
  return groups;
}

export default function TableOfContents({ headings, active, remaining, close }: {
  headings: Heading[]; active: string; remaining: string; close?: () => void;
}) {
  const nav = useRef<HTMLElement>(null);
  const groups = useMemo(() => groupHeadings(headings), [headings]);
  const index = groups.findIndex(group => group.id === active || group.children.some(h => h.id === active));
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  useEffect(() => setOverrides({}), [index]);
  useEffect(() => {
    const list = nav.current?.querySelector('ol');
    const link = list?.querySelector('[aria-current]');
    if (!link || !list) return;
    const diff = link.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (diff < 0 || diff + link.clientHeight > list.clientHeight) list.scrollTop += diff - list.clientHeight / 3;
  }, [active]);

  function jump(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const dest = document.getElementById(decodeURIComponent(event.currentTarget.hash.slice(1)));
    if (!dest) return;
    close?.();
    requestAnimationFrame(() => dest.focus({ preventScroll: true }));
  }
  function link(h: Heading) {
    return <a href={`#${h.id}`} onClick={jump} title={h.text} aria-current={h.id === active ? 'location' : undefined}>{h.text}</a>;
  }
  return (
    <nav className="story-index" aria-label="Table of contents" ref={nav}>
      <div className="index-title"><span className="caption">On this page</span><small>{remaining}</small></div>
      <ol>
        {groups.map((group, i) => {
          const expanded = overrides[group.id] ?? i === index;
          return (
            <li key={group.id} data-current={i === index}>
              <div>
                <span aria-hidden>{String(i + 1).padStart(2, '0')}</span>{link(group)}
                {!!group.children.length && <button aria-label={`Subsections of ${group.text}`} aria-expanded={expanded}
                  onClick={() => setOverrides({ ...overrides, [group.id]: !expanded })}><ChevronDown size={15} /></button>}
              </div>
              {!!group.children.length && <ul hidden={!expanded}>
                {group.children.map(child => <li key={child.id}>{link(child)}</li>)}
              </ul>}
            </li>
          );
        })}
      </ol>
      <div className="section-skip">
        {index > 0 ? <a onClick={jump} href={`#${groups[index - 1].id}`}><ArrowUp size={14} />Previous</a> : <span />}
        {groups[index + 1] && <a onClick={jump} href={`#${groups[index + 1].id}`}>Next section<ArrowDown size={14} /></a>}
      </div>
    </nav>
  );
}
