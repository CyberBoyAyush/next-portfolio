import { ArrowUpRight, BookOpen, Plus, Wrench, Users, HeartHandshake } from 'lucide-react';
import { philosophy, beyondCode, services } from '@/data/founder-content';
import SectionHeading from '../section-heading';
import { Mark, TagList } from '../print';
import Link from '../link';

export function HowIBuild() {
  return (
    <section className="wrap chapter manifesto">
      <div className="print-sheet">
        <SectionHeading subtitle="How I Work" title="This is the deal." description="Four principles. They show up in every project I ship." />
        <Mark />
      </div>
      <div className="principles">
        {philosophy.map((item, index) => (
          <div key={item.id}>
            <span>0{index + 1}</span>
            <h3>{item.headline}</h3>
            <p>{item.body}</p>
            {item.id === 'ai-first' && <TagList tags={['Zenox · OpenCode plugin', 'Plnr · AI CLI', 'MemContext · MCP layer']} />}
          </div>
        ))}
      </div>
    </section>
  );
}

export function BeyondCode() {
  const icons = [Wrench, Users, HeartHandshake];
  return (
    <section className="wrap chapter beyond">
      <SectionHeading subtitle="Beyond the code" title="More than the code." description="The work doesn't end at the IDE. Here's the other half of how I show up." />
      <p className="tldr"><span className="caption">The TL;DR</span> I ship internal tools for the team, and I’m a team player.</p>
      <div className="columns">
        {beyondCode.map((item, i) => {
          const Icon = icons[i] ?? Wrench;
          return <div key={item.id}><Icon /><h3>{item.headline}</h3><p>{item.body}</p></div>;
        })}
      </div>
    </section>
  );
}

export function WhatIDo() {
  return (
    <section className="wrap chapter split">
      <SectionHeading subtitle="Engagements" title="Roles I take." description="Not tasks. Not tickets. The whole engineering function, for as long as you need me there." />
      <div className="services">
        {services.map((item, i) => (
          <details key={item.id} open={!i}>
            <summary><span className="caption">0{i + 1}</span><h3>{item.title}</h3><Plus size={22} /></summary>
            <p>{item.body}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function WritingLink() {
  return (
    <section className="wrap writing">
      <Link href="/blogs"><BookOpen /><div><span className="caption">I also write</span>Notes on agents, AI, and shipping fast.</div><ArrowUpRight /></Link>
    </section>
  );
}
