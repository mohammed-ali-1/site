// llms.txt is built from the same data as the pages, so the two always agree.
import { site, contacts, skills, languages, academics } from '../data/site';
import { getWork, getPosts } from '../data/content';

const strip = (html) => html.replace(/<[^>]+>/g, '');
const bullets = (md) => md.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2).trim());

export async function GET() {
  const work = await getWork();
  const posts = await getPosts();
  const L = [];
  L.push(`# ${site.name} (${site.shortName})`, '', `> ${site.intro.replace('\u00a0', ' ')}`, '');
  L.push('Every page has a Markdown version at the same path with ".md" (home: ' + `${site.url}/index.md).`, '');
  L.push(`Contact: ${site.email}. Languages: ${languages.map(([k, v]) => `${k} (${v})`).join(', ')}.`, '');
  L.push('## Work', '');
  for (const j of work) {
    const d = j.data;
    L.push(`- [${d.role}, ${d.company} (${d.when})](${site.url}/work/${j.id}.md): ${d.where}. ${bullets(j.body).join(' ')} Stack: ${d.stack}.`);
  }
  L.push('', '## Skills', '', ...skills.map(([k, v]) => `- ${k}: ${v}`), '');
  L.push('## Academics', '');
  for (const a of academics) {
    const where = a.html ? strip(a.html) : `${a.place}${a.placeSuffix ?? ''}`;
    L.push(`- ${a.link ? `[${a.title}](${a.link})` : a.title}: ${where} (${a.when}${a.note ? `, ${a.note.toLowerCase()}` : ''})`);
  }
  if (posts.length) {
    L.push('', '## Blog', '', ...posts.map((p) => `- [${p.data.title}](${site.url}/blog/${p.id}.md): ${p.data.description}`));
  }
  L.push('', '## Links', '', `- [Website](${site.url}/)`, ...contacts.slice(1).map((c) => `- [${c.label}](${c.href})`), '');
  return new Response(L.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
