// Time spent, from a date range like "May 2021 – Aug 2022", "Dec 2024 – now" or "2015 – 2019".
// Used at build time (pages) and in the browser (site.js keeps "now" ranges current).
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

type Point = { y: number; m?: number }; // m: 0–11, missing when only the year is known

function point(s: string, now: Date): Point | null {
  s = s.trim().toLowerCase();
  if (s === 'now' || s === 'present') return { y: now.getFullYear(), m: now.getMonth() };
  const mo = s.match(/^([a-z]{3})[a-z]*\.?\s+(\d{4})$/);
  if (mo && MONTHS.includes(mo[1])) return { y: +mo[2], m: MONTHS.indexOf(mo[1]) };
  const yr = s.match(/^(\d{4})$/);
  return yr ? { y: +yr[1] } : null;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function duration(when: string, now = new Date()): string | null {
  const parts = when.split(/\s+[–—-]\s+/);
  if (parts.length !== 2) return null; // a single date, like "Apr 2024"
  const a = point(parts[0], now);
  const b = point(parts[1], now);
  if (!a || !b) return null;

  // Only the year is known on one side: count whole years
  if (a.m === undefined || b.m === undefined) {
    const years = b.y - a.y;
    if (years < 1) return null;
    return (a.m === undefined && b.m === undefined ? '' : 'about ') + plural(years, 'year');
  }

  // Count both the first and the last month, like LinkedIn does
  const months = (b.y - a.y) * 12 + (b.m - a.m) + 1;
  if (months < 1) return null;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && plural(y, 'year'), m && plural(m, 'month')].filter(Boolean).join(' ');
}
