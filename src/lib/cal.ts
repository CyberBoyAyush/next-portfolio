type CalTheme = 'dark' | 'light';

let calPromise: Promise<Awaited<ReturnType<typeof import('@calcom/embed-react')['getCalApi']>>> | null = null;
let configuredTheme: CalTheme | null = null;

async function ensureCal(theme: CalTheme) {
  if (!calPromise) {
    calPromise = import('@calcom/embed-react').then(({ getCalApi }) =>
      getCalApi({ namespace: '30min' })
    );
  }
  const cal = await calPromise;
  if (configuredTheme !== theme) {
    cal('ui', { theme, hideEventTypeDetails: false, layout: 'month_view' });
    configuredTheme = theme;
  }
  return cal;
}

export function prefetchCal(theme: CalTheme) {
  if (typeof window === 'undefined') return;
  void ensureCal(theme).catch(() => {
    calPromise = null;
  });
}

export async function openCalModal(theme: CalTheme) {
  try {
    const cal = await ensureCal(theme);
    cal('modal', {
      calLink: 'cyberboyayush/30min',
      config: { layout: 'month_view', theme },
    });
  } catch {
    calPromise = null;
    window.open('https://cal.com/cyberboyayush/30min', '_blank', 'noopener,noreferrer');
  }
}
