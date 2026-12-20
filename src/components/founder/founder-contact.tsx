import { ArrowRight, Mail } from 'lucide-react';
import { XIcon } from '../brand-icons';
import { useAudience } from '@/context/audience-provider';
import { Schedule } from '../hero';

export default function FounderContact() {
  const { setAudience } = useAudience();
  return (
    <section className="wrap chapter split final-call" id="contact">
      <div className="contact-copy">
        <span className="eyebrow">Final call</span>
        <h2>If you’re a founder building something real, <em>let’s talk.</em></h2>
        <p>30 minutes. No deck needed. Just bring the problem and what done looks like. I’ll handle the rest.</p>
      </div>
      <div>
        <h3>Book a 30-min call</h3>
        <p>Tell me what you’re building, where you’re stuck, and what shipping looks like. I’ll tell you exactly how I’d approach it, whether or not we end up working together.</p>
        <ul>
          <li>No sales pitch, no roadmap theatre</li>
          <li>Concrete next steps you can run with</li>
          <li>Honest take on scope, time, and trade-offs</li>
        </ul>
        <div className="actions">
          <Schedule>Schedule on Cal.com</Schedule>
          <a className="text-link" href="/x"><XIcon size={16} />DM me on X</a>
          <a className="text-link" href="mailto:hi@aysh.me"><Mail size={17} />hi@aysh.me</a>
        </div>
        <button className="text-link" onClick={() => { setAudience('engineer'); window.scrollTo({ top: 0, behavior: 'instant' }); }}>
          Want the technical breakdown? Switch to For Engineers <ArrowRight size={16} />
        </button>
      </div>
    </section>
  );
}
