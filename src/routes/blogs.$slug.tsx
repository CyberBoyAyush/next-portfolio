import { createFileRoute, notFound } from '@tanstack/react-router';
import { getBlogPageDataServer } from '@/lib/blog-functions';
import { blogHead, siteUrl } from '@/lib/seo';
import BlogArticleBody from '@/components/blog-interactive';
import CopyMarkdownButton from '@/components/copy-markdown-button';
import BlogContent, { BlogProvider, BlogFontWrapper, BlogFloatingControls } from '@/components/blog-content-wrapper';
import BlogShareButton from '@/components/blog-share-button';
import BlogEngagementSection from '@/components/blog-engagement-section';
import TableOfContents from '@/components/table-of-contents';
import { blogCover, PostLink } from '@/components/blogs-client';
import {
  BlogPageWrapper,
  BlogHeader,
  BlogBackButton,
  BlogRelatedSection,
  BlogFooterSection,
  BlogCoverImage,
  BlogMobileBottomBar,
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
    <BlogProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <BlogPageWrapper>
        <article className="py-8 md:py-12">
          <BlogFontWrapper>
            <div className="wrap">
              <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8">
                <BlogBackButton href="/blogs" />
                <div className="hidden sm:block">
                  <CopyMarkdownButton slug={slug} frontmatter={frontmatter} />
                </div>
                <BlogFloatingControls>
                  <CopyMarkdownButton slug={slug} frontmatter={frontmatter} orientation="vertical" />
                </BlogFloatingControls>
              </div>

              <BlogMobileBottomBar />
              <BlogHeader title={frontmatter.title} description={frontmatter.description} date={frontmatter.date} readingTime={frontmatter.readingTime} author={frontmatter.author} tags={frontmatter.tags}>
                <BlogShareButton title={frontmatter.title} />
              </BlogHeader>
              {frontmatter.imageUrl && <BlogCoverImage src={blogCover(slug, frontmatter.imageUrl)} alt={frontmatter.title} />}

              <div id="blog-content-start" className="h-0 w-0" aria-hidden="true" />
              <div className="hidden lg:block">
                <TableOfContents headings={headings} contentTriggerId="blog-content-start" contentEndId="blog-content-end" />
              </div>

              <div className="lg:mr-80 xl:mr-96">
                <div className="max-w-[740px] mx-auto">
                  <div className="lg:hidden mb-8">
                    <TableOfContents headings={headings} />
                  </div>
                  <BlogContent>
                    <BlogArticleBody html={html} />
                  </BlogContent>
                </div>
              </div>

              <div id="blog-content-end" className="h-0 w-0" aria-hidden="true" />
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
            </div>
          </BlogFontWrapper>
        </article>
      </BlogPageWrapper>
    </BlogProvider>
  );
}
