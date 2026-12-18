import { useHydrated, useLocation, useRouter } from '@tanstack/react-router';
import type { ReactElement } from 'react';
import { signatures } from '@/components/identity/signatures';
import { symbols } from '@/components/identity/symbols';

export interface LogoConcept {
  id: number;
  name: string;
  story: string;
  glyph: ReactElement;
}

export const logos: readonly LogoConcept[] = [...signatures, ...symbols];
const publishedLogo = logos.find(logo => logo.id === 3) ?? logos[0];

function useSelectedLogo() {
  const hydrated = useHydrated();
  const gallery = useLocation({ select: location => location.pathname === '/logos' });
  const query = useLocation({ select: location => location.searchStr });
  // Prerendered HTML always contains the default mark, even on shared preview links.
  if (!hydrated) return publishedLogo;
  const id = new URLSearchParams(query).get('logo');
  const choice = logos.find(logo => String(logo.id) === id);
  if (choice || !gallery) return choice ?? publishedLogo;
  try {
    const saved = sessionStorage.getItem('portfolio-logo-preview');
    return logos.find(logo => String(logo.id) === saved) ?? publishedLogo;
  } catch {
    return publishedLogo;
  }
}

export function useIdentityGlyph() {
  return useSelectedLogo().glyph;
}

export function useLogoPreview() {
  const selected = useSelectedLogo();
  const router = useRouter();
  function select(id: number) {
    if (!logos.some(logo => logo.id === id)) return;
    try {
      sessionStorage.setItem('portfolio-logo-preview', String(id));
    } catch {
      // The URL still preserves the selection without browser storage.
    }
    void router.navigate({
      to: '.',
      search: prev => ({ ...prev, logo: id }),
      replace: true,
      resetScroll: false,
      hash: true,
    });
  }
  return { selected, select };
}
