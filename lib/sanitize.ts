/**
 * Rich text written in the ERP (the project "details" field) is shown on the page. It is trusted admin content, but it is
 * still cleaned before it is rendered: only simple formatting tags are kept, every attribute is dropped except a safe link
 * address, and scripts, styles, frames and event handlers never get through.
 */
const ALLOWED = new Set(["p", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li", "h2", "h3", "h4", "a", "table", "thead", "tbody", "tr", "th", "td", "blockquote", "span", "div"]);

function safeHref(raw: string): string | null {
  const v = raw.trim();
  if (/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(v)) return v.replace(/"/g, "&quot;");
  return null;
}

export function sanitizeHtml(html: string): string {
  let s = html
    .replace(/<!--[\s\S]*?-->/g, "")
    // whole blocks that must never survive, content included
    .replace(/<(script|style|iframe|object|embed|svg|math|form|textarea|select|noscript)\b[\s\S]*?<\/\1\s*>/gi, "")
    // stray opening tags of the same kinds, plus tags that have no useful text
    .replace(/<(script|style|iframe|object|embed|svg|math|form|textarea|select|noscript|link|meta|base|input|button|img|video|audio|source)\b[^>]*>/gi, "");
  s = s.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g, (tag: string, name: string, attrs: string) => {
    const n = name.toLowerCase();
    if (!ALLOWED.has(n)) return "";
    if (tag.startsWith("</")) return `</${n}>`;
    if (n === "a") {
      const m = attrs.match(/\bhref\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = m ? safeHref(m[2] ?? m[3] ?? m[4] ?? "") : null;
      return href ? `<a href="${href}" rel="noopener noreferrer" target="_blank">` : "<a>";
    }
    return `<${n}>`;
  });
  return s.trim();
}
