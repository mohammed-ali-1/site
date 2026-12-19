import { getCollection } from 'astro:content';

// Work positions, newest first
export async function getWork() {
  return (await getCollection('work')).sort((a, b) => a.data.order - b.data.order);
}

// Published blog posts, newest first. Drafts show only in `npm run dev`.
export async function getPosts() {
  // Skip the lookup while the blog folder has no posts yet (avoids an "empty collection" warning)
  if (Object.keys(import.meta.glob('../content/blog/[!_]*.{md,mdx}')).length === 0) return [];
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
