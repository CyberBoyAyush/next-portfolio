import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { getAllProjects, getFeaturedProjects } from '@/data/projects';
import { ArchiveHeader } from './print';
import ProjectCard from './project-card';
import SectionHeading from './section-heading';
import Link from './link';

export default function ProjectsClient({ featured = false }: { featured?: boolean }) {
  const [filter, setFilter] = useState('All');
  const projects = featured ? getFeaturedProjects() : getAllProjects();
  const shown = projects.filter(project => filter === 'All' || project.category === filter);
  return (
    <section className={`wrap ${featured ? 'chapter' : 'archive enter'}`} id="portfolio">
      {featured ? <SectionHeading subtitle="Featured Work" title="Selected Projects" /> : <ArchiveHeader count={projects.length} />}
      <div className="filters">
        {['All', 'AI', 'Others'].map(name => (
          <button key={name} aria-pressed={name === filter} onClick={() => setFilter(name)}>{name}</button>
        ))}
        <span className="caption" aria-live="polite">{String(shown.length).padStart(2, '0')} projects</span>
      </div>
      <div className="work-grid" key={filter}>
        {shown.map((project, index) => <ProjectCard key={project.id} project={project} eager={!featured && index < 2} />)}
      </div>
      {featured && <Link className="pill all" href="/projects">View All Projects <ArrowUpRight size={18} /></Link>}
    </section>
  );
}
