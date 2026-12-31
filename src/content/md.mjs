// Small Markdown subset for long-form content: ##/### headings, paragraphs, -/1. lists, pipe tables, **bold**, [links](url).
export const slugify = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (s) => escape(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${u.startsWith('http') ? ' rel="noopener"' : ''}>${t}</a>`);
const cells = (l) => l.replace(/^\||\|$/g, '').split('|').map((c) => inline(c.trim()));

let tables = 0;

export function md(src) {
  return src.trim().split(/\n{2,}/).map((block) => {
    const lines = block.split('\n');
    const head = lines[0].match(/^(##|###) (.+)$/);
    if (head) {
      const tag = head[1] === '##' ? 'h2' : 'h3';
      const rest = lines.slice(1).join('\n');
      return `<${tag} id="${slugify(head[2])}">${inline(head[2])}</${tag}>` + (rest ? md(rest) : '');
    }
    if (lines[0].startsWith('|')) {
      const [h, ...rows] = lines.filter((l) => !/^\|[\s:-|]+\|$/.test(l));
      return `<div class="table-scroll" tabindex="0" role="region" aria-label="Table ${++tables}: ${cells(h).filter(Boolean).join(', ')}"><table><thead><tr>${cells(h).map((c) => (c ? `<th scope="col">${c}</th>` : '<td></td>')).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    for (const [re, tag] of [[/^- /, 'ul'], [/^\d+\. /, 'ol']]) {
      if (re.test(lines[0])) return `<${tag}>${lines.map((l) => `<li>${inline(l.replace(re, ''))}</li>`).join('')}</${tag}>`;
    }
    const list = lines.findIndex((l) => /^(- |\d+\. |\|)/.test(l));
    if (list > 0) return md(lines.slice(0, list).join('\n')) + md(lines.slice(list).join('\n'));
    return `<p>${inline(lines.join(' '))}</p>`;
  }).join('\n');
}

export const words = (html) => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
export const headings = (html) => [...html.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map((m) => [m[1], m[2]]);
