# mo.alameen.page

My personal website. Built with [Astro](https://astro.build), hosted on Cloudflare Workers.

Each push to `main` deploys the site automatically (Cloudflare Workers Builds).

## Commands

    npm install        # once
    npm run dev        # local server with live reload, http://localhost:4321
    npm run build      # build the site into dist/
    npm run preview    # serve the built site
    npm run deploy     # build and deploy by hand (wrangler)

## Where things are

    src/
      data/site.ts          name, intro, contacts, skills, academics, languages
      data/content.ts       helpers to read work entries and blog posts
      content/work/*.md     one file per job (shown on the home page and /work/<file>)
      content/blog/*.md     blog posts (see _template.md)
      content.config.ts     fields each work entry and blog post must have
      components/           Header, Footer, Section, Rows, Cta, Arrow, LatencyChart
      layouts/Base.astro    the page shell (head, background, header, footer)
      pages/                one file per route: index, work/[slug], blog, blog/[slug],
                            rss.xml, llms.txt, 404
      styles/               CSS, split by part (tokens, base, header, footer, blog, ...)
      scripts/site.js       theme switch, sticky header, footer keyboard
    public/                 files copied as they are (favicon, photo)

## Write a blog post

1. Copy `src/content/blog/_template.md` to `src/content/blog/my-post.md`.
   The file name becomes the URL: `/blog/my-post`.
2. Fill in `title`, `description` and `date`. Set `draft: false` to publish.
3. Write the post in Markdown below the frontmatter. Use `.mdx` to put components in it.
4. Push to `main`.

Links to other sites get the ↗ arrow by themselves (`src/lib/external-links.mjs`).

Drafts show only in `npm run dev`. The "Blog" link in the header shows once one post is published.
The post also goes into `/rss.xml` and `/llms.txt`.

## Add a job

Add a file in `src/content/work/`. `order` sets its place on the home page (1 is first).

## For AI agents

- `/llms.txt`: a short summary of the site.
- Every page has a Markdown twin at the same path with `.md`: `/index.md`, `/work/join.md`,
  `/blog.md`, `/blog/<slug>.md`. Built in `src/data/markdown.ts`.
- Every page has schema.org JSON-LD (Person, WebSite, plus ProfilePage, WebPage or BlogPosting).
  Built in `src/data/schema.ts`.

## Add dynamic features later

The site is fully static now. To add server code (a form, an API, AI features),
add the `@astrojs/cloudflare` adapter and set `export const prerender = false`
in the page or endpoint that needs it. The other pages stay static.
