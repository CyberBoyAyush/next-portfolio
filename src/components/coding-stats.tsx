import SectionHeading from './section-heading';
import {
  ContributionGraphTile,
  GitHubStatsCard,
  GitHubStatsLoadingSkeleton,
  useGitHubStats,
  useNearViewport,
} from './github-stats-card';

export default function CodingStats({ founder }: { founder?: boolean }) {
  const { ref, near } = useNearViewport('400px');
  const { stats, errored } = useGitHubStats(near);
  return (
    <section id="coding-stats" ref={ref} className="wrap chapter">
      <SectionHeading subtitle={founder ? 'Public Receipts' : 'My Progress'} title={founder ? 'I ship every day.' : 'Coding Stats'}
        description={founder ? 'What I actually shipped. Live, public, every day.' : 'A live snapshot of my work on GitHub.'} />
      <div className="stats">
        {stats && <GitHubStatsCard stats={stats} />}
        {!stats && !errored && <GitHubStatsLoadingSkeleton />}
        <ContributionGraphTile active={near} />
      </div>
    </section>
  );
}
