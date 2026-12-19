import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://mo.alameen.page',
  // Build pages as work/join.html (not work/join/index.html), so the URLs stay /work/join
  build: { format: 'file' },
  trailingSlash: 'never',
});
