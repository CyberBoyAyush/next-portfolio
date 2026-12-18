import { Plus } from 'lucide-react';
import { outcomeTiles } from '@/data/founder-content';
import SectionHeading from '../section-heading';
import { TagList } from '../print';

export default function OutcomesWall() {
  return (
    <section id="receipts" className="wrap chapter">
      <SectionHeading subtitle="Receipts" title="Numbers, not narratives." description="What changed at Kakiyo — traffic, latency, reliability, cost — and what I still ship." />
      <div className="metrics">
        {outcomeTiles.map(tile => (
          <details key={tile.id}>
            <summary>
              <span className="caption">{tile.tag}<Plus size={17} /></span>
              <strong className={tile.id === 'cost' ? 'long cost' : tile.metric.length > 8 ? 'long' : ''}>{tile.metric}</strong>
              {tile.caption}
            </summary>
            <p>{tile.detail}</p>
            <TagList tags={tile.chips} />
          </details>
        ))}
      </div>
    </section>
  );
}
