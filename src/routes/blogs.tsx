import { createFileRoute, Outlet, useRouterState } from '@tanstack/react-router';
import BlogsClient from '@/components/blogs-client';
import { blogListHead } from '@/lib/seo';
import { getBlogSummariesServer } from '@/lib/blog-functions';

export const Route = createFileRoute('/blogs')({
  head: blogListHead,
  loader: () => getBlogSummariesServer(),
  component: BlogsPage,
});

function BlogsPage() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const blogs = Route.useLoaderData();
  if (pathname !== '/blogs') return <Outlet />;

  return <BlogsClient blogs={blogs} />;
}
