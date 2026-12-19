// /work/<id>.md – one work position as Markdown, for AI agents
import type { APIRoute, GetStaticPaths } from 'astro';
import { getWork } from '../../data/content';
import { workMarkdown, markdownResponse } from '../../data/markdown';

export const getStaticPaths: GetStaticPaths = async () =>
  (await getWork()).map((job) => ({ params: { slug: job.id }, props: { job } }));

export const GET: APIRoute = ({ props }) => markdownResponse(workMarkdown(props.job));
