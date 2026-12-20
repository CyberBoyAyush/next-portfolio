import { ArrowUpRight, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { BlogFrontmatter } from '@/types/blog';
import Link from './link';
import { ArchiveHeader, TagList } from './print';
import SectionHeading from './section-heading';

type Summary = BlogFrontmatter & { slug: string };

const covers = import.meta.glob<string>('../assets/blog/*.webp', { eager: true, import: 'default' });

export function blogCover(slug: string, imageUrl: string) {
  return covers[`../assets/blog/${slug}.webp`] ?? imageUrl;
}

export function PostLink({ blog, eager = false }: { blog: Summary; eager?: boolean }) {
  return (
    <Link href={`/blogs/${blog.slug}`} className="post-link">
      {blog.imageUrl && (
        <div className="post-art">
          <img
            src={blogCover(blog.slug, blog.imageUrl)}
            width="1200"
            height="655"
            loading={eager ? 'eager' : 'lazy'}
            decoding={eager ? 'sync' : 'async'}
            fetchPriority={eager ? 'high' : undefined}
            alt=""
          />
        </div>
      )}
      <div>
        <span className="caption">
          <time dateTime={blog.date}>{new Date(blog.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</time>
          / {blog.readingTime}
        </span>
        <h3>{blog.title}</h3>
        <p>{blog.description}</p>
        <TagList tags={blog.tags.slice(0, 3)} />
      </div>
      <span className="post-arrow" aria-label="Read article"><ArrowUpRight /></span>
    </Link>
  );
}

export default function BlogsClient({ blogs, featured = false }: { blogs: Summary[]; featured?: boolean }) {
  const [query, setQuery] = useState('');
  useEffect(() => {
    if (!featured) setQuery(new URLSearchParams(window.location.search).get('q') ?? '');
  }, [featured]);
  const matches = blogs.filter(blog => [blog.title, blog.description, ...blog.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <section id="blogs" className={`wrap ${featured ? 'chapter' : 'archive enter'}`}>
      {featured ? <SectionHeading title="Featured Articles" subtitle="From the Blog" description="Thoughts on development, design, and technology" /> : <>
        <ArchiveHeader writing count={blogs.length} />
        <label className="search"><Search size={19} /><input type="search" placeholder="Search articles and topics" aria-label="Search articles and topics" value={query} onChange={e => setQuery(e.target.value)} /><span className="caption">{matches.length} articles</span></label>
      </>}
      <div className="posts">
        {matches.map((blog, index) => <PostLink key={blog.slug} blog={blog} eager={!featured && index === 0} />)}
        {!matches.length && <p className="py-12">{blogs.length ? 'No matching articles. Try another topic.' : 'No blog posts available yet. Check back soon!'}</p>}
      </div>
      {featured && <Link href="/blogs" className="pill all">View All Articles <ArrowUpRight size={18} /></Link>}
    </section>
  );
}
