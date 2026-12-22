import { useRef, useState, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, Globe, X, Expand } from 'lucide-react';
import { getProjectBySlug, type Project } from '@/data/projects';
import Link from './link';
import { TagList } from './print';

type Screenshots = NonNullable<Project['screenshots']>;

export function ProjectArt({ slug, title, screenshots, eager = false }: Pick<Project, 'slug' | 'title' | 'screenshots'> & { eager?: boolean }) {
  const cover = (screenshots ?? getProjectBySlug(slug)?.screenshots)?.[0];
  return (
    <span className="mat" data-work={slug}>
      <img
        src={cover?.src ?? `/images/work/${slug}.webp`}
        width={cover ? 1440 : 1200}
        height={cover ? 900 : 675}
        alt={cover?.alt ?? `${title} screenshot`}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : undefined}
      />
    </span>
  );
}

function useSlides(count: number) {
  const [index, setIndex] = useState(0);
  function move(step: number) {
    setIndex(current => (current + step + count) % count);
  }
  function onKeyDown(event: KeyboardEvent) {
    if (count < 2 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }
  return { index, move, onKeyDown, reset: () => setIndex(0) };
}

function Gallery({ screenshots, slides, slug }: {
  screenshots: Screenshots;
  slides: ReturnType<typeof useSlides>;
  slug?: string;
}) {
  const shot = screenshots[slides.index];
  const image = (
    <img src={shot.src} alt={shot.alt} width="1440" height="900" decoding="async"
      fetchPriority={slug && slides.index === 0 ? 'high' : undefined} />
  );
  return (
    <figure className="project-gallery" aria-label="Project screenshots" onKeyDown={slug ? slides.onKeyDown : undefined}>
      {slug ? (
        <a className="preview" href={shot.src} target="_blank" rel="noreferrer"
          aria-label={`Open ${shot.label} at full resolution in a new tab: ${shot.alt}`} title="Open full resolution in a new tab">
          <span className="mat" data-work={slug}>{image}</span>
          <span className="expand"><Expand size={17} /></span>
        </a>
      ) : image}
      <figcaption>
        <span aria-live="polite" aria-atomic="true">
          <span className="caption">{String(slides.index + 1).padStart(2, '0')} / {String(screenshots.length).padStart(2, '0')}</span>
          {shot.label}
        </span>
        <button type="button" aria-label="Previous screenshot" onClick={() => slides.move(-1)}><ArrowLeft size={18} /></button>
        <button type="button" aria-label="Next screenshot" onClick={() => slides.move(1)}><ArrowRight size={18} /></button>
      </figcaption>
    </figure>
  );
}

export function ProjectGallery({ screenshots, slug }: { screenshots: Screenshots; slug: string }) {
  const slides = useSlides(screenshots.length);
  return <Gallery screenshots={screenshots} slides={slides} slug={slug} />;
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
  const slides = useSlides(project.screenshots?.length ?? 0);
  const [open, setOpen] = useState(false);
  const href = `/projects/${project.slug}`;
  const label = `${project.year}${project.featured ? ' / Featured' : ''}${project.isHackathonProject ? ' / Hackathon winner' : ''}`;
  return (
    <article className="work enter">
      <button className="preview" aria-label={`Preview ${project.title}`} aria-haspopup="dialog" onClick={event => {
        event.currentTarget.focus({ preventScroll: true });
        setOpen(true);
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
      <dialog className="project-dialog" aria-label={project.title} ref={dialog}
        onKeyDown={slides.onKeyDown}
        onClose={() => { setOpen(false); slides.reset(); }}
        onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
        <div className="preview-sheet">
          <header>
            <div>
              <span className="caption">{label}</span>
              <h3>{project.title}</h3>
            </div>
            <button type="button" aria-label="Close preview" onClick={() => dialog.current?.close()}><X size={18} /></button>
          </header>
          {open && (project.screenshots?.length
            ? <Gallery screenshots={project.screenshots} slides={slides} />
            : <img src={`/images/work/${project.slug}.webp`} width="1200" height="675" decoding="async" alt={`${project.title} screenshot`} />)}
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
