// Markdown plugin for content (work entries, blog posts):
// links to other sites get class "ext" and the sliding ↗ arrow, the same as ExtLink.astro.
const SITE = 'https://mo.alameen.page';
const PATH = 'M7.687 4.742.929 11.5 0 10.571l6.758-6.758H.464V2.5h7.88c.362 0 .656.294.656.657v7.879H7.687V4.742Z';

const svg = () => ({
  type: 'element', tagName: 'svg', properties: { viewBox: '0 0 9 12', width: 9, height: 12 },
  children: [{ type: 'element', tagName: 'path', properties: { fill: 'currentColor', d: PATH }, children: [] }],
});
const arrow = () => ({
  type: 'element', tagName: 'span', properties: { className: ['arw'], ariaHidden: 'true' }, children: [svg(), svg()],
});

// Sätteri hast plugin (Astro's Markdown processor)
export default {
  name: 'external-links',
  element: {
    filter: ['a'],
    visit(node, ctx) {
      const href = String(node.properties?.href ?? '');
      if (!/^https?:\/\//.test(href) || href.startsWith(SITE)) return;
      const cls = node.properties?.className;
      ctx.setProperty(node, 'className', [...(Array.isArray(cls) ? cls : cls ? [cls] : []), 'ext']);
      // Keep the arrow on the same line as the last word
      const kids = [...(node.children ?? [])];
      const last = kids.at(-1);
      if (last?.type === 'text') {
        const v = last.value.trimEnd();
        const i = v.lastIndexOf(' ');
        kids.splice(-1, 1, ...(i < 0 ? [] : [{ type: 'text', value: v.slice(0, i + 1) }]), {
          type: 'element', tagName: 'span', properties: { className: ['nowrap'] },
          children: [{ type: 'text', value: v.slice(i + 1) }, arrow()],
        });
      } else kids.push(arrow());
      ctx.setField(node, 'children', kids);
    },
  },
};
