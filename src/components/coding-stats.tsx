import SectionHeading from './section-heading';
import {
  ContributionGraphTile,
  GitHubStatsCard,
  GitHubStatsLoadingSkeleton,
  useGitHubStats,
} from './github-stats-card';

export default function CodingStats({ founder }: { founder?: boolean }) {
  const { stats, errored } = useGitHubStats();
  return (
    <section id="coding-stats" className="wrap chapter">
      <SectionHeading subtitle={founder ? 'Public Receipts' : 'My Progress'} title={founder ? 'I ship every day.' : 'Coding Stats'}
        description={founder ? 'What I actually shipped. Live, public, every day.' : 'A live snapshot of my work on GitHub.'} />
      <div className="stats">
        {stats && <GitHubStatsCard stats={stats} />}
        {!stats && !errored && <GitHubStatsLoadingSkeleton />}
        <ContributionGraphTile />
      </div>
    </section>
  );
}
