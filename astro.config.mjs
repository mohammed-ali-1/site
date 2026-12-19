import { defineConfig, fontProviders } from 'astro/config';

const font = (style) =>
  `@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-${style}.woff2`;

export default defineConfig({
  site: 'https://mo.alameen.page',
  // Build pages as work/join.html (not work/join/index.html), so the URLs stay /work/join
  build: {
    format: 'file',
    // Put the CSS in each page: one request less before the first paint
    inlineStylesheets: 'always',
  },
  trailingSlash: 'never',
  // Self-hosted font with a size-matched fallback (no layout shift, no third-party request)
  fonts: [
    {
      name: 'Schibsted Grotesk',
      cssVariable: '--font-sans',
      provider: fontProviders.local(),
      fallbacks: ['Helvetica Neue', 'Arial', 'sans-serif'],
      display: 'swap',
      options: {
        variants: [
          { src: [font('normal')], weight: '400 900', style: 'normal' },
          { src: [font('italic')], weight: '400 900', style: 'italic' },
        ],
      },
    },
  ],
});
