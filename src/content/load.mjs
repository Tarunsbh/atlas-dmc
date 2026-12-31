import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Reads "key: value" lines, a blank line, then Markdown.
export function load(dir) {
  const base = fileURLToPath(new URL(`./${dir}/`, import.meta.url));
  return Object.fromEntries(readdirSync(base).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const text = readFileSync(base + f, 'utf8');
    const cut = text.indexOf('\n\n');
    const meta = Object.fromEntries(text.slice(0, cut).split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
    return [f.slice(0, -3), { ...meta, slug: f.slice(0, -3), body: text.slice(cut + 2) }];
  }));
}
export const sourceList = (s = '') => s.split(' ; ').filter(Boolean).map((x) => {
  const m = x.match(/^(.*?)\s*(https?:\/\/\S+)\s*(.*)$/);
  return m ? [`${m[1]}${m[3] ? ` ${m[3]}` : ''}`, m[2]] : [x, ''];
});
