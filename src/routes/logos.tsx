import { lazy, Suspense } from 'react';
import { createFileRoute } from '@tanstack/react-router';

const LogoProofsView = lazy(() => import('@/components/logos-page'));

export const Route = createFileRoute('/logos')({
  head: () => ({
    meta: [
      { title: 'Logo proofs — Ayush Sharma' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: LogoProofs,
});

function LogoProofs() {
  return (
    <Suspense fallback={<div className="wrap" style={{ minHeight: '60vh' }} />}>
      <LogoProofsView />
    </Suspense>
  );
}
