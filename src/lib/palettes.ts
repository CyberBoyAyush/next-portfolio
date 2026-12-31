import { useSyncExternalStore, type CSSProperties } from 'react';
import { useRouter } from '@tanstack/react-router';

export interface PaletteColors {
  background: string;
  panel: string;
  line: string;
  foreground: string;
  soft: string;
  muted: string;
  accent: string;
  stamp: string;
  'stamp-ink': string;
}

export interface Palette {
  id: string;
  name: string;
  mood: string;
  dark: PaletteColors;
  light: PaletteColors;
}

export const palettes: readonly Palette[] = [
  {
    id: 'blueprint', name: 'Blueprint', mood: 'Cool black and saturated ultramarine.',
    dark: {
      background: '#0c0f17', panel: '#171c29', line: '#31394d', foreground: '#f2f5ff',
      soft: '#c2cbe1', muted: '#9caac6', accent: '#85a5ff', stamp: '#3157e5', 'stamp-ink': '#ffffff',
    },
    light: {
      background: '#f5f7ff', panel: '#e7ebfb', line: '#c7cfe8', foreground: '#111931',
      soft: '#354261', muted: '#515e7d', accent: '#2246c0', stamp: '#3157e5', 'stamp-ink': '#ffffff',
    },
  },
  {
    id: 'rose', name: 'Rose Ink', mood: 'Charcoal and rose, the original print.',
    dark: {
      background: '#131215', panel: '#1e1c20', line: '#38363a', foreground: '#faf5ec',
      soft: '#c4c0c1', muted: '#aaa5ab', accent: '#ffabc7', stamp: '#ffadc7', 'stamp-ink': '#21161b',
    },
    light: {
      background: '#faf6ee', panel: '#f1ebe4', line: '#d6cfc9', foreground: '#211d20',
      soft: '#494146', muted: '#665e64', accent: '#af2856', stamp: '#ffadc7', 'stamp-ink': '#21161b',
    },
  },
  {
    id: 'lagoon', name: 'Lagoon', mood: 'Deep green ink with a crisp jade edge.',
    dark: {
      background: '#071c1b', panel: '#102a28', line: '#2a4944', foreground: '#f2f8ed',
      soft: '#bed7d0', muted: '#97b8b0', accent: '#42e8bc', stamp: '#22d5a7', 'stamp-ink': '#052721',
    },
    light: {
      background: '#eef6ef', panel: '#deeee5', line: '#b5d1c3', foreground: '#092a24',
      soft: '#294d44', muted: '#44645c', accent: '#006952', stamp: '#24d3a3', 'stamp-ink': '#052721',
    },
  },
  {
    id: 'signal', name: 'Signal Orange', mood: 'Midnight navy with a punch of orange.',
    dark: {
      background: '#091526', panel: '#132238', line: '#30445b', foreground: '#fff7eb',
      soft: '#c7d1df', muted: '#9faec3', accent: '#ff914e', stamp: '#ff7836', 'stamp-ink': '#271509',
    },
    light: {
      background: '#f3f6fc', panel: '#e6ecf6', line: '#c5cfdd', foreground: '#0a1a31',
      soft: '#364962', muted: '#50617b', accent: '#ab3a00', stamp: '#ff7836', 'stamp-ink': '#271509',
    },
  },
  {
    id: 'kiln', name: 'Kiln', mood: 'Espresso, fired clay and warm paper.',
    dark: {
      background: '#221711', panel: '#30211a', line: '#503a2e', foreground: '#fff2dd',
      soft: '#e0c9b5', muted: '#c1a894', accent: '#ffab7f', stamp: '#ed8c5c', 'stamp-ink': '#30170c',
    },
    light: {
      background: '#fbf2e2', panel: '#f2e4ce', line: '#d9c3aa', foreground: '#362117',
      soft: '#573b2a', muted: '#745644', accent: '#963f1c', stamp: '#ed8c5c', 'stamp-ink': '#30170c',
    },
  },
  {
    id: 'volt', name: 'Volt', mood: 'Graphite and sharp highlighter lime.',
    dark: {
      background: '#141610', panel: '#20231b', line: '#3b4232', foreground: '#f6f8ed',
      soft: '#cdd2bd', muted: '#a6b098', accent: '#cbf64a', stamp: '#c2ef33', 'stamp-ink': '#182008',
    },
    light: {
      background: '#f5f7eb', panel: '#e9eed9', line: '#cdd6b7', foreground: '#202612',
      soft: '#404b30', muted: '#596444', accent: '#466600', stamp: '#c2ef33', 'stamp-ink': '#182008',
    },
  },
  {
    id: 'saffron', name: 'Saffron', mood: 'Oxblood and gold, like a clothbound book.',
    dark: {
      background: '#260f19', panel: '#361823', line: '#573340', foreground: '#fff4dc',
      soft: '#e2c8c5', muted: '#c6a3aa', accent: '#ffcb55', stamp: '#f7b732', 'stamp-ink': '#341606',
    },
    light: {
      background: '#fff7e5', panel: '#f4e9cd', line: '#ddc9a4', foreground: '#39131d',
      soft: '#60313a', muted: '#76505a', accent: '#8a4a00', stamp: '#f7b732', 'stamp-ink': '#341606',
    },
  },
];

export function paletteStyle(colors: PaletteColors): CSSProperties {
  return Object.fromEntries(Object.entries(colors).map(([key, value]) => [`--${key}`, value]));
}

function declarations(colors: PaletteColors) {
  return Object.entries(paletteStyle(colors)).map(([key, value]) => `${key}:${value}`).join(';');
}

export const paletteCSS = palettes.map(({ id, dark, light }, index) => {
  const selector = index === 0 ? ':root' : `:root[data-palette="${id}"]`;
  const reader = (mode: string) => `${selector}[data-reader-appearance="${mode}"] body:has(.story)`;
  return `${selector}{${declarations(dark)}}${selector}[data-theme="light"]{${declarations(light)}}
    ${reader('Dark')},${reader('System')}{color-scheme:dark;${declarations(dark)}}
    ${reader('Light')}{color-scheme:light;${declarations(light)}}
    @media(prefers-color-scheme:light){${reader('System')}{color-scheme:light;${declarations(light)}}}`;
}).join('');

const storageKey = 'portfolio-palette';
const paletteEvent = 'portfolio:palette';

// Only IDs from the bundled chart can be applied, including on prerendered pages.
export const paletteBootstrap = `(() => {
  const root = document.documentElement;
  const ids = ${JSON.stringify(palettes.map(p => p.id))};
  const query = new URLSearchParams(location.search).get('palette');
  let id = ids.includes(query) ? query : null;
  try {
    if (localStorage.getItem('portfolio-theme') === 'light') root.dataset.theme = 'light';
    if (id) localStorage.setItem('${storageKey}', id);
    else id = localStorage.getItem('${storageKey}');
  } catch {}
  root.dataset.palette = ids.includes(id) ? id : ids[0];
})();`;

function subscribe(notify: () => void) {
  window.addEventListener(paletteEvent, notify);
  return () => window.removeEventListener(paletteEvent, notify);
}

function currentPalette() {
  return palettes.find(p => p.id === document.documentElement.dataset.palette) ?? palettes[0];
}

export function usePalette() {
  const router = useRouter();
  const palette = useSyncExternalStore(subscribe, currentPalette, () => palettes[0]);
  function selectPalette(id: string) {
    if (!palettes.some(p => p.id === id)) return;
    document.documentElement.dataset.palette = id;
    try {
      localStorage.setItem(storageKey, id);
    } catch {
      // Private browsers can still preview a palette for this page.
    }
    window.dispatchEvent(new Event(paletteEvent));
    if (new URLSearchParams(location.search).has('palette')) {
      void router.navigate({
        to: '.',
        search: prev => ({ ...prev, palette: id }),
        hash: true,
        replace: true,
        resetScroll: false,
      });
    }
  }
  return { palette, selectPalette };
}
