import { useLocation } from '@tanstack/react-router';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';

const PalettePickerUI = lazy(() => import('./palette-picker-ui'));

const storageKey = 'portfolio-palette-picker';

function remember(enabled: boolean) {
  try {
    localStorage.setItem(storageKey, enabled ? 'on' : 'off');
  } catch {
    // The picker still works when storage is blocked.
  }
}

export function PalettePicker() {
  const requested = useLocation({
    select: ({ pathname, searchStr }) => {
      const params = new URLSearchParams(searchStr);
      return pathname === '/palettes' || params.has('debug') || params.has('palette');
    },
  });
  const [visible, setVisible] = useState(false);
  const [autoOpen, setAutoOpen] = useState(false);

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
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        !event.shiftKey ||
        event.key.toLowerCase() !== 'p'
      ) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select, [role="textbox"]'))) return;
      event.preventDefault();
      remember(true);
      setVisible(true);
      setAutoOpen(true);
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);

  const handleAutoOpenHandled = useCallback(() => setAutoOpen(false), []);
  const handleHide = useCallback(() => {
    remember(false);
    setVisible(false);
  }, []);

  if (!visible) return null;

  return (
    <Suspense fallback={null}>
      <PalettePickerUI
        autoOpen={autoOpen}
        onAutoOpenHandled={handleAutoOpenHandled}
        onHide={handleHide}
      />
    </Suspense>
  );
}
