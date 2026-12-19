// /blog/<id>.md – one post as Markdown, for AI agents
import type { APIRoute, GetStaticPaths } from 'astro';
import { getPosts } from '../../data/content';
import { postMarkdown, markdownResponse } from '../../data/markdown';

export const getStaticPaths: GetStaticPaths = async () =>
  (await getPosts()).map((post) => ({ params: { slug: post.id }, props: { post } }));

export const GET: APIRoute = ({ props }) => markdownResponse(postMarkdown(props.post));
