import { createServerFn } from '@tanstack/react-start';
import { notFound } from '@tanstack/react-router';
import { z } from 'zod';
import { getAllBlogs, getBlogBySlug, getFeaturedBlogs, getRelatedBlogs } from '@/lib/blog';
import { extractHeadings } from '@/lib/blog-utils';

export const getFeaturedBlogsServer = createServerFn({ method: 'GET' }).handler(() =>
  getFeaturedBlogs().map(({ slug, frontmatter }) => ({ slug, frontmatter }))
);

export const getBlogSummariesServer = createServerFn({ method: 'GET' }).handler(() =>
  getAllBlogs().map((blog) => ({ slug: blog.slug, ...blog.frontmatter }))
);

export const getBlogPageDataServer = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ slug: z.string() }))
  .handler(async ({ data }) => {
    const blog = getBlogBySlug(data.slug);
    if (!blog || blog.frontmatter.isHidden) throw notFound();

    const { compileBlogMarkdownToHtml } = await import('@/lib/blog-markdown.server');
    const html = compileBlogMarkdownToHtml(blog.slug, blog.content);

    return {
      blog: {
        slug: blog.slug,
        frontmatter: blog.frontmatter,
        wordCount: blog.content.split(/\s+/).length,
      },
      html,
      relatedBlogs: getRelatedBlogs(data.slug, blog.frontmatter.tags).map(({ slug, frontmatter }) => ({
        slug,
        frontmatter,
      })),
      headings: extractHeadings(blog.content),
    };
  });

export const getBlogMarkdownServer = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ slug: z.string() }))
  .handler(({ data }) => {
    const blog = getBlogBySlug(data.slug);
    if (!blog || blog.frontmatter.isHidden) throw notFound();
    return { content: blog.content };
  });
