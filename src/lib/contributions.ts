import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

const calendar = z.object({
  contributions: z.array(z.object({
    date: z.iso.date(),
    count: z.int().nonnegative(),
    level: z.int().min(0).max(4),
  })).min(365).max(372),
  total: z.object({ lastYear: z.int().nonnegative() }),
});

export type ContributionDays = z.infer<typeof calendar>['contributions'];

let cached: ContributionDays | null = null;
let refreshAfter = 0;
let pending: Promise<ContributionDays | null> | undefined;

async function refreshCalendar() {
  try {
    const response = await fetch('https://github-contributions-api.jogruber.de/v4/cyberboyayush?y=last', {
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) throw new Error(`Contribution API: ${response.status}`);
    const { contributions, total } = calendar.parse(await response.json());
    const start = Date.parse(contributions[0].date);
    if (contributions.some(({ date }, i) => Date.parse(date) !== start + i * 86400000)
      || contributions.reduce((sum, day) => sum + day.count, 0) !== total.lastYear) {
      throw new Error('Inconsistent contribution calendar');
    }
    cached = contributions;
    refreshAfter = Date.now() + 15 * 60_000;
  } catch {
    // Keep the last verified calendar during upstream outages.
    refreshAfter = Date.now() + 60_000;
  } finally {
    pending = undefined;
  }
  return cached;
}

export const getContributions = createServerFn({ method: 'GET' }).handler(async () => {
  if (Date.now() < refreshAfter) return cached;
  return pending ??= refreshCalendar();
});
