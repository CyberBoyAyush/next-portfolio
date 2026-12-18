import { useLocation } from '@tanstack/react-router';
import { ArrowUpRight, Check, Moon, Palette, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from '@/components/link';
import { useTheme } from '@/components/theme-provider';
import { palettes, usePalette } from '@/lib/palettes';
import '@/styles/palettes.css';

const storageKey = 'portfolio-palette-picker';

function remember(enabled: boolean) {
  try {
    localStorage.setItem(storageKey, enabled ? 'on' : 'off');
  } catch {
    // The picker still works when storage is blocked.
  }
}

export function PalettePicker() {
  const { palette, selectPalette } = usePalette();
  const { theme, toggleTheme } = useTheme();
  const requested = useLocation({
    select: ({ pathname, searchStr }) => {
      const params = new URLSearchParams(searchStr);
      return pathname === '/palettes' || params.has('debug') || params.has('palette');
    },
  });
  const [visible, setVisible] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const ThemeIcon = theme === 'dark' ? Sun : Moon;

  useEffect(() => {
    if (requested) {
      remember(true);
      setVisible(true);
      return;
    }
    try {
      const saved = localStorage.getItem(storageKey);
      setVisible(saved === 'on' || (saved !== 'off' && import.meta.env.DEV));
    } catch {
      if (import.meta.env.DEV) setVisible(true);
    }
  }, [requested]);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.ctrlKey || event.metaKey || event.altKey ||
        !event.shiftKey || event.key.toLowerCase() !== 'p') return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select, [role="textbox"]'))) return;
      event.preventDefault();
      if (!visible) {
        remember(true);
        flushSync(() => setVisible(true));
      }
      trigger.current?.focus({ preventScroll: true });
      trigger.current?.click();
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [visible]);

  if (!visible) return null;
  return (
    <aside className="ink-picker" aria-label="Palette tools">
      <button
        type="button"
        className="ink-trigger"
        ref={trigger}
        popoverTarget="ink-picker-panel"
        aria-label={`Color palette: ${palette.name}`}
        aria-keyshortcuts="Shift+P"
        title={`${palette.name} · Shift+P`}
      >
        <Palette size={20} />
      </button>
      <div id="ink-picker-panel" ref={panel} popover="auto" className="ink-panel">
        <header>
          <strong>Palettes</strong>
          <kbd>Shift + P</kbd>
          <button type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            <ThemeIcon size={17} />
          </button>
          <button type="button" popoverTarget="ink-picker-panel" popoverTargetAction="hide" aria-label="Close picker">
            <X size={18} />
          </button>
        </header>
        {palettes.map((entry) => {
          const active = palette.id === entry.id;
          return (
            <button
              type="button"
              className="ink-option"
              key={entry.id}
              aria-pressed={active}
              onClick={() => selectPalette(entry.id)}
            >
              <span aria-hidden>
                {(['background', 'muted', 'accent', 'foreground'] as const).map((key) => (
                  <i key={key} style={{ backgroundColor: entry[theme][key] }} />
                ))}
              </span>
              {entry.name}
              {active && <Check size={16} />}
            </button>
          );
        })}
        <footer>
          <Link href="/palettes" onClick={() => panel.current?.hidePopover()}>Color chart <ArrowUpRight size={14} /></Link>
          <button type="button" onClick={() => selectPalette(palettes[0].id)}>Reset</button>
          <button type="button" onClick={() => { remember(false); setVisible(false); }}>Hide</button>
        </footer>
      </div>
    </aside>
  );
}
