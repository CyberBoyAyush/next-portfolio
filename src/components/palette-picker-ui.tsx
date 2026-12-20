import { ArrowUpRight, Check, Moon, Palette, Sun, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import Link from '@/components/link';
import { useTheme } from '@/components/theme-provider';
import { palettes, usePalette } from '@/lib/palettes';
import '@/styles/palettes.css';

interface PalettePickerUIProps {
  autoOpen?: boolean;
  onAutoOpenHandled?: () => void;
  onHide: () => void;
}

export default function PalettePickerUI({ autoOpen, onAutoOpenHandled, onHide }: PalettePickerUIProps) {
  const { palette, selectPalette } = usePalette();
  const { theme, toggleTheme } = useTheme();
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const ThemeIcon = theme === 'dark' ? Sun : Moon;

  useEffect(() => {
    if (autoOpen) {
      trigger.current?.focus({ preventScroll: true });
      trigger.current?.click();
      onAutoOpenHandled?.();
    }
  }, [autoOpen, onAutoOpenHandled]);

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
          <button type="button" onClick={onHide}>Hide</button>
        </footer>
      </div>
    </aside>
  );
}
