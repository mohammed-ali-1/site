// Schema.org structured data (JSON-LD). Search engines and AI agents read it
// to learn who the site is about, without parsing the page layout.
import type { CollectionEntry } from 'astro:content';
import { site, contacts, skills, languages, academics } from './site';

export const PERSON_ID = `${site.url}/#person`;
export const SITE_ID = `${site.url}/#website`;

const langCodes: Record<string, string> = { English: 'en', Arabic: 'ar', German: 'de' };

// Who Mo is. `current` is the newest work entry (the current job).
export function person(current?: CollectionEntry<'work'>) {
  const degree = academics.find((a) => a.title.startsWith('B.Sc'));
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: site.name,
    alternateName: site.shortName,
    url: `${site.url}/`,
    image: `${site.url}${site.portrait.src}`,
    email: `mailto:${site.email}`,
    jobTitle: current?.data.role ?? 'Software Engineer',
    ...(current && {
      worksFor: { '@type': 'Organization', name: current.data.company, ...(current.data.url && { url: current.data.url }) },
    }),
    address: { '@type': 'PostalAddress', addressLocality: 'Berlin', addressCountry: 'DE' },
    ...(degree && {
      alumniOf: { '@type': 'CollegeOrUniversity', name: degree.place, ...(degree.placeUrl && { url: degree.placeUrl }) },
    }),
    knowsLanguage: languages.map(([name]) => langCodes[name] ?? name),
    knowsAbout: skills.flatMap(([, v]) => v.split(',').map((s) => s.trim())),
    sameAs: contacts.filter((c) => c.href.startsWith('http')).map((c) => c.href),
  };
}

export function website() {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    url: `${site.url}/`,
    name: site.name,
    inLanguage: 'en',
    author: { '@id': PERSON_ID },
  };
}

export function profilePage() {
  return { '@type': 'ProfilePage', '@id': `${site.url}/`, url: `${site.url}/`, mainEntity: { '@id': PERSON_ID }, isPartOf: { '@id': SITE_ID } };
}

export function workPage(job: CollectionEntry<'work'>) {
  const u = `${site.url}/work/${job.id}`;
  return {
    '@type': 'WebPage',
    '@id': u,
    url: u,
    name: `${job.data.role}, ${job.data.company}`,
    about: { '@id': PERSON_ID },
    isPartOf: { '@id': SITE_ID },
  };
}

export function blogPosting(post: CollectionEntry<'blog'>) {
  const d = post.data;
  const u = `${site.url}/blog/${post.id}`;
  return {
    '@type': 'BlogPosting',
    '@id': u,
    url: u,
    headline: d.title,
    description: d.description,
    datePublished: d.date.toISOString().slice(0, 10),
    ...(d.updated && { dateModified: d.updated.toISOString().slice(0, 10) }),
    ...(d.tags.length && { keywords: d.tags.join(', ') }),
    author: { '@id': PERSON_ID },
    isPartOf: { '@id': SITE_ID },
    mainEntityOfPage: u,
  };
}

export function graph(...nodes: object[]) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}
