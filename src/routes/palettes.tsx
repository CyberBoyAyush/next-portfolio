import { lazy, Suspense } from 'react';
import { createFileRoute } from '@tanstack/react-router';

const ColorChartView = lazy(() => import('@/components/palettes-page'));

export const Route = createFileRoute('/palettes')({
  head: () => ({
    meta: [
      { title: 'Color chart — Ayush Sharma' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: ColorChart,
});

function ColorChart() {
  return (
    <Suspense fallback={<div className="wrap" style={{ minHeight: '60vh' }} />}>
      <ColorChartView />
    </Suspense>
  );
}
