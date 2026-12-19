import rss from '@astrojs/rss';
import { getPosts } from '../data/content';
import { site } from '../data/site';

export async function GET(context) {
  const posts = await getPosts();
  return rss({
    title: `${site.name}: blog`,
    description: 'Essays and articles by Mo Al-Ameen.',
    site: context.site,
    items: posts.map((p) => ({ title: p.data.title, description: p.data.description, pubDate: p.data.date, link: `/blog/${p.id}` })),
  });
}
