import { ArrowUpRight } from 'lucide-react';
import { shippedItems } from '@/data/founder-content';
import Link from '../link';
import SectionHeading from '../section-heading';
import { TagList } from '../print';
import { ProjectArt, Proof } from '../project-card';

export default function ShippedFast() {
  return (
    <section className="wrap chapter">
      <SectionHeading subtitle="What I Ship" title="Shipped fast. Still running." description="MemContext is the flagship — used by enterprises in production. The rest are real plugins and production-ready apps. Built end-to-end, all live." />
      <div className="columns shipped">
        {shippedItems.map(item => (
          <Link key={item.id} href={item.href} className={item.flagship ? 'flagship' : ''}>
            <ProjectArt slug={item.id} title={item.title} />
            <div>
              <span className="caption">{item.timeToShip} / {item.kind === 'plugin' ? 'Custom plugin' : 'Full product'}</span>
              <h3>{item.title} <ArrowUpRight /></h3>
              <small>{item.channel} · {item.statusLabel}</small>
              <p>{item.outcome}</p>
              {item.proof && <Proof proof={item.proof} />}
              <TagList tags={item.highlights} />
            </div>
          </Link>
        ))}
      </div>
      <Link href="/projects" className="pill all">See every project <ArrowUpRight size={18} /></Link>
    </section>
  );
}
