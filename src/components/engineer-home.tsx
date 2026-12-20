import Skills from './skills';
import ProjectsClient from './projects-client';
import Experience from './experience';
import CodingStats from './coding-stats';
import Contact from './contact';
import BlogsClient from './blogs-client';
import type { BlogFrontmatter } from '@/types/blog';

export default function EngineerSections({
  blogs,
}: {
  blogs: Array<{ slug: string; frontmatter: BlogFrontmatter }>;
}) {
  return (
    <>
      <Skills />
      <Experience />
      <ProjectsClient featured />
      {blogs.length > 0 && (
        <BlogsClient
          featured
          blogs={blogs.slice(0, 2).map(({ slug, frontmatter }) => ({ slug, ...frontmatter }))}
        />
      )}
      <CodingStats />
      <Contact />
    </>
  );
}
