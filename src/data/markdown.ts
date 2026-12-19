// Markdown versions of the pages, for AI agents and other tools.
// Each page has a twin at the same path with ".md" (for example /work/join.md).
// Built from the same data as the HTML pages, so the two always agree.
import type { CollectionEntry } from 'astro:content';
import { site, contacts, skills, languages, academics } from './site';
import { getWork, getPosts, formatDate } from './content';

const strip = (html: string) => html.replace(/<[^>]+>/g, '');
const nbsp = (s: string) => s.replace(/\u00a0/g, ' ');
const md = (lines: string[]) => lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
const url = (path: string) => `${site.url}${path}`;

export function markdownResponse(body: string) {
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}

function academicLine(a: (typeof academics)[number]) {
  const where = a.html ? strip(a.html) : `${a.placeUrl ? `[${a.place}](${a.placeUrl})` : a.place}${a.placeSuffix ?? ''}`;
  const title = a.link ? `[${a.title}](${a.link})` : a.title;
  return `- ${a.when}: ${title}. ${where}${a.note ? ` (${a.note.toLowerCase()})` : ''}`;
}

export async function homeMarkdown() {
  const work = await getWork();
  const posts = await getPosts();
  return md([
    `# ${site.name} (${site.shortName})`,
    '',
    nbsp(site.intro),
    '',
    `Contact: ${contacts.map((c) => `[${c.label.replace(/ me$/, '')}](${c.href})`).join(' · ')}`,
    '',
    '## Work',
    '',
    ...work.map((j) => `- ${j.data.when}: [${j.data.role}, ${j.data.company}](${url(`/work/${j.id}.md`)}). ${j.data.where}.`),
    '',
    '## What I use',
    '',
    ...skills.map(([k, v]) => `- ${k}: ${v}`),
    '',
    '## Academics',
    '',
    ...academics.map(academicLine),
    '',
    '## Languages',
    '',
    ...languages.map(([k, v]) => `- ${k}: ${v}`),
    ...(posts.length ? ['', '## Blog', '', ...posts.map((p) => `- ${formatDate(p.data.date)}: [${p.data.title}](${url(`/blog/${p.id}.md`)}). ${p.data.description}`)] : []),
  ]);
}

export function workMarkdown(job: CollectionEntry<'work'>) {
  const d = job.data;
  return md([
    `# ${d.role}, ${d.company}`,
    '',
    `${d.when} · ${d.where}${d.url ? ` · [${d.urlLabel ?? d.url}](${d.url})` : ''}`,
    '',
    (job.body ?? '').trim(),
    '',
    `Stack: ${d.stack}`,
    '',
    `By [${site.name}](${url('/index.md')}). HTML version: ${url(`/work/${job.id}`)}`,
  ]);
}

export async function blogMarkdown() {
  const posts = await getPosts();
  return md([
    `# Blog – ${site.name}`,
    '',
    'Essays and articles. RSS: ' + url('/rss.xml'),
    '',
    ...(posts.length
      ? posts.map((p) => `- ${formatDate(p.data.date)}: [${p.data.title}](${url(`/blog/${p.id}.md`)}). ${p.data.description}`)
      : ['No posts yet.']),
  ]);
}

export function postMarkdown(post: CollectionEntry<'blog'>) {
  const d = post.data;
  return md([
    `# ${d.title}`,
    '',
    `${formatDate(d.date)}${d.updated ? ` (updated ${formatDate(d.updated)})` : ''} · by [${site.name}](${url('/index.md')})`,
    '',
    `> ${d.description}`,
    '',
    (post.body ?? '').trim(),
    '',
    `HTML version: ${url(`/blog/${post.id}`)}`,
  ]);
}
