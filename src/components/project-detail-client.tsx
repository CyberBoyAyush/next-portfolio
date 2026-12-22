import { ArrowLeft, ArrowRight } from 'lucide-react';
import { projects, type Project } from '@/data/projects';
import Link from './link';
import { ProjectArt, ProjectGallery, ProjectLinks, Proof } from './project-card';
import { TagList } from './print';

export default function ProjectDetailClient({ project }: { project: Project }) {
  const index = projects.findIndex(item => item.slug === project.slug);
  const previous = projects[index - 1];
  const next = projects[index + 1];
  return (
    <article className="wrap case enter" key={project.slug}>
      <div className="case-nav">
        <Link href="/projects" className="text-link"><ArrowLeft size={17} />All Projects</Link>
        <div>
          {previous && <Link href={`/projects/${previous.slug}`} aria-label={`Previous: ${previous.title}`}><ArrowLeft size={18} /></Link>}
          <span className="caption">{String(index + 1).padStart(2, '0')} / {projects.length}</span>
          {next && <Link href={`/projects/${next.slug}`} aria-label={`Next: ${next.title}`}><ArrowRight size={18} /></Link>}
        </div>
      </div>
      <header className="project-intro">
        <div>
          <span className="eyebrow">{project.year} / {project.duration}{project.isHackathonProject && ' / Hackathon winner'}</span>
          <h1>{project.title}</h1>
          <p>{project.description}</p>
          <ProjectLinks project={project} />
        </div>
        {project.screenshots?.length
          ? <ProjectGallery screenshots={project.screenshots} slug={project.slug} />
          : project.videoUrl
          ? <iframe src={project.videoUrl} title={`${project.title} demo video`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          : <ProjectArt {...project} eager />}
      </header>
      <div className="case-file">
        <aside>
          <h3>Tech Stack</h3>
          <TagList tags={project.tags} />
          <h3>Status</h3>
          <dl>
            <dt>Current status</dt><dd>Completed &amp; Live</dd>
            <dt>Last update</dt><dd>{project.updatedYear ?? project.year}</dd>
            <dt>Development time</dt><dd>{project.duration}</dd>
          </dl>
        </aside>
        <div>
          <h2>Project Overview</h2>
          {project.impact && <Proof proof={project.impact} />}
          {project.detailedDescription.split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <h2>Technical Challenges</h2>
          <ol>{project.challenges.map((text, i) => <li key={text}><span>0{i + 1}</span>{text}</li>)}</ol>
        </div>
      </div>
      {next && <Link className="next-project" href={`/projects/${next.slug}`}>
        <span className="caption">Next Project</span>{next.title}<ArrowRight />
      </Link>}
    </article>
  );
}
