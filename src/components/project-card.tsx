import { useRef } from 'react';
import { ArrowUpRight, Github, Globe, X, Expand } from 'lucide-react';
import type { Project } from '@/data/projects';
import Link from './link';
import { TagList } from './print';

// Versioned because these screenshots were replaced in place and images are cached for 30 days
const updatedImages = ['bucket-buddy', 'tuduai'];

function workImage(slug: string) {
  return `/images/work/${slug}.webp${updatedImages.includes(slug) ? '?v=cf3be8f' : ''}`;
}

export function ProjectArt({ slug, title, eager = false }: Pick<Project, 'slug' | 'title'> & { eager?: boolean }) {
  return (
    <span className="mat" data-work={slug}>
      <img
        src={workImage(slug)}
        width="1200"
        height="675"
        alt={`${title} screenshot`}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : undefined}
      />
    </span>
  );
}

export function Proof({ proof }: { proof: NonNullable<Project['impact']> }) {
  return (
    <aside className="proof">
      <div><strong>{proof.metric}</strong><span>{proof.metricLabel}</span></div>
      <p><b>{proof.kicker}</b>{proof.body}</p>
    </aside>
  );
}

export function ProjectLinks({ project, compact }: { project: Project; compact?: boolean }) {
  return (
    <div className="actions">
      {project.demoLink && (
        <a href={project.demoLink} target="_blank" rel="noreferrer" className={compact ? '' : 'pill primary'} aria-label="Live Demo" title="Live Demo">
          <Globe size={18} />{!compact && 'Live Demo'}
        </a>
      )}
      {project.githubLink && (
        <a href={project.githubLink} target="_blank" rel="noreferrer" className={compact ? '' : 'pill'} aria-label="Source Code" title="Source Code">
          <Github size={18} />{!compact && 'Source Code'}
        </a>
      )}
    </div>
  );
}

export default function ProjectCard({ project, eager = false }: { project: Project; eager?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const href = `/projects/${project.slug}`;
  const label = `${project.year}${project.featured ? ' / Featured' : ''}${project.isHackathonProject ? ' / Hackathon winner' : ''}`;
  return (
    <article className="work enter">
      <button className="preview" aria-label={`Preview ${project.title}`} aria-haspopup="dialog" onClick={event => {
        event.currentTarget.focus({ preventScroll: true });
        dialog.current?.showModal();
        dialog.current?.scrollTo(0, 0);
      }}>
        <ProjectArt {...project} eager={eager} />
        <span className="expand"><Expand size={17} /></span>
      </button>
      <div className="work-title">
        <h2><Link href={href}>{project.title}<ArrowUpRight /></Link></h2>
        <ProjectLinks project={project} compact />
      </div>
      <div className="caption">{label}</div>
      <p>{project.description}</p>
      <TagList tags={project.tags.slice(0, 4)} />
      <dialog className="project-dialog" aria-label={project.title} ref={dialog} onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
        <div className="preview-sheet">
          <header>
            <div>
              <span className="caption">{label}</span>
              <h3>{project.title}</h3>
            </div>
            <button type="button" aria-label="Close preview" onClick={() => dialog.current?.close()}><X size={18} /></button>
          </header>
          <img src={workImage(project.slug)} width="1200" height="675" loading="lazy" decoding="async" alt={`${project.title} screenshot`} />
          <p>{project.description}</p>
          <ul aria-label="Selected technologies">
            {project.tags.slice(0, 4).map(tag => <li key={tag}>{tag}</li>)}
          </ul>
          <footer>
            <Link href={href} className="pill primary" onClick={() => dialog.current?.close()}>View case study <ArrowUpRight size={18} /></Link>
            <ProjectLinks project={project} compact />
          </footer>
        </div>
      </dialog>
    </article>
  );
}
