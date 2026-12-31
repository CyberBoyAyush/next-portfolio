import { createFileRoute, notFound } from '@tanstack/react-router';
import { getBlogPageDataServer } from '@/lib/blog-functions';
import { blogHead, siteUrl } from '@/lib/seo';
import BlogReader from '@/components/blog-content-wrapper';
import BlogEngagementSection from '@/components/blog-engagement-section';
import { PostLink } from '@/components/blogs-client';
import {
  BlogRelatedSection,
  BlogFooterSection,
} from '@/components/blog-page-wrapper';

export const Route = createFileRoute('/blogs/$slug')({
  loader: ({ params }) => {
    if (!params.slug) throw notFound();
    return getBlogPageDataServer({ data: { slug: params.slug } });
  },
  head: ({ loaderData }) => loaderData ? blogHead(loaderData.blog) : {},
  component: BlogPost,
});

function BlogPost() {
  const { blog, html, relatedBlogs, headings } = Route.useLoaderData();
  const { slug, frontmatter, wordCount } = blog;
  const blogUrl = `${siteUrl}/blogs/${slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: frontmatter.title,
    description: frontmatter.description,
    image: frontmatter.imageUrl || `${siteUrl}/icon.png`,
    datePublished: frontmatter.date,
    dateModified: frontmatter.date,
    author: { '@type': 'Person', name: frontmatter.author, url: siteUrl },
    publisher: {
      '@type': 'Person',
      name: 'Ayush Sharma',
      url: siteUrl,
      logo: { '@type': 'ImageObject', url: `${siteUrl}/icon.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': blogUrl },
    keywords: frontmatter.tags.join(', '),
    articleSection: 'Technology',
    inLanguage: 'en-US',
    wordCount,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blogs` },
      { '@type': 'ListItem', position: 3, name: frontmatter.title, item: blogUrl },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <BlogReader key={slug} {...{ slug, frontmatter, headings, html }}>
        <BlogEngagementSection slug={slug} />
        {relatedBlogs.length > 0 && (
          <BlogRelatedSection>
            <div className="flex flex-col gap-4">
              {relatedBlogs.map((related) => (
                <PostLink key={related.slug} blog={{ slug: related.slug, ...related.frontmatter }} />
              ))}
            </div>
          </BlogRelatedSection>
        )}
        <BlogFooterSection />
      </BlogReader>
    </>
  );
}
