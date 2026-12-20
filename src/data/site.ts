// Everything about Mo that the pages and llms.txt show, in one place.
// Change a fact here and every page that uses it changes with it.

export const site = {
  url: 'https://mo.alameen.page',
  name: 'Mohammed Al-Ameen',
  shortName: 'Mo',
  title: 'Mohammed Al-Ameen – Software Engineer, Berlin',
  description:
    'Mo Al-Ameen, software engineer in Berlin. I design, build, and run production systems, including agentic systems and LLM-powered products.',
  greeting: 'Hey, I’m Mo',
  intro:
    'I’m a software engineer based in Berlin with 5+\u00a0years of experience. I design, build, and run production systems. Lately that means AI: agentic systems and LLM-powered products that are tested, observable, and reliable with real users.',
  portrait: {
    src: '/mo.jpg',
    alt: 'Mo, smiling, in a green fleece jacket and a navy cap',
    width: 640,
    height: 800,
  },
  email: 'mohammed.alameen@protonmail.ch',
  footerLine: 'Shoot me an email and let’s build amazing things together!',
  credit: 'Built by Mo in Berlin with',
};

// Buttons in the header and the intro, in this order
export const contacts = [
  { label: 'Email me', href: `mailto:${site.email}` },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/moalameen' },
  { label: 'GitHub', href: 'https://github.com/mohammed-ali-1' },
];

// "What I use"
export const skills: [string, string][] = [
  ['Languages', 'TypeScript, Node.js, Go, Python'],
  ['Data', 'PostgreSQL, Redis, MongoDB, Google Pub/Sub'],
  ['Infrastructure', 'GCP, AWS, Azure, Kubernetes, Docker, AWS CDK'],
  ['AI', 'Gemini, Google ADK, tool calling, Langfuse'],
  ['APIs and frontend', 'REST, GraphQL, gRPC, React'],
];

// Shown in alphabetical order
export const languages: [string, string][] = [
  ['Arabic', 'Native'],
  ['English', 'C2'],
  ['German', 'B1'],
];

// "Academics", newest first. A `link` makes the title a link; `place` and `placeUrl` show below it.
export type Academic = {
  when: string;
  title: string;
  link?: string;
  place: string;
  placeUrl?: string;
  placeSuffix?: string;
  note?: string;
  placePrefix?: string; // text before the place, e.g. "Co-author, presented at "
};

export const academics: Academic[] = [
  {
    when: 'Apr 2024',
    title: 'SBFT Tool Competition 2024: Python Test Case Generation Track',
    link: 'https://arxiv.org/abs/2401.15189',
    placePrefix: 'Co-author, presented at ',
    place: 'SBFT 2024',
    placeUrl: 'https://sbft24.github.io/',
    placeSuffix: ' in Lisbon',
  },
  {
    when: 'Sep 2022 – 2024',
    title: 'M.Sc. Computer Science',
    place: 'ZHAW School of Engineering',
    placeUrl: 'https://www.zhaw.ch/en/engineering/',
    placeSuffix: ', Switzerland',
    note: 'Not completed',
  },
  {
    when: '2015 – 2019',
    title: 'B.Sc. Computer Science',
    place: 'University of Sharjah',
    placeUrl: 'https://www.sharjah.ac.ae/',
    placeSuffix: ', UAE',
  },
];

// Sections on the home page, used by the header links
export const sections = [
  { id: 'work', label: 'Work' },
  { id: 'skills', label: 'What I use' },
  { id: 'academics', label: 'Academics' },
  { id: 'languages', label: 'Languages' },
];
