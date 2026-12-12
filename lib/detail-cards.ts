/**
 * The ERP "Project details" field is a rich-text editor. The editor allows headings (H3/H4), lists, links and tables, and the
 * site shows the result as cards:
 *  - point:   each list item (bullet or number) is its own card. "3 BHK: Carpet area 1,194 to 1,218 sq ft" gives a card
 *             titled "3 BHK" with the area below; a point without a "label:" is a card with just the text.
 *  - heading: an H3/H4 becomes a small title above the cards that follow it.
 *  - text:    a plain paragraph is one card.
 *  - list:    table rows, or lines ending in a distance ("AUDA Sports Complex 2 minutes"), become small name + value cards.
 * Nothing is added: every word shown comes from the ERP.
 */
export type DetailBlock =
  | { kind: "heading"; text: string }
  | { kind: "point"; title?: string; text: string }
  | { kind: "text"; text: string }
  | { kind: "list"; title?: string; items: { name: string; value: string }[] };

const POINT = "\u0001";
const HEAD = "\u0002";

const ENT: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", ndash: "\u2013", mdash: "\u2014", rsquo: "\u2019", lsquo: "\u2018", ldquo: "\u201c", rdquo: "\u201d", hellip: "\u2026", rupee: "\u20b9" };
const decode = (s: string) =>
  s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    }
    return ENT[e.toLowerCase()] ?? m;
  });
const plain = (s: string) => decode(s.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

/** HTML (or plain text) to lines. List items and headings are tagged so they survive the tag stripping. */
function toLines(raw: string): string[] {
  const s = raw
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<li\b[^>]*>([\s\S]*?)<\/li\s*>/gi, (_m, inner: string) => `\n${POINT}${plain(inner)}\n`)
    .replace(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]\s*>/gi, (_m, inner: string) => `\n${HEAD}${plain(inner)}\n`)
    .replace(/<\/(td|th)\s*>/gi, "\t")
    .replace(/<\/tr\s*>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|ul|ol|table|blockquote)\s*>/gi, "\n\n");
  return decode(s.replace(/<[^>]+>/g, "")).split("\n");
}

const DIST = /^(.{2,}?)\s+(\d+(?:\.\d+)?(?:\s*(?:-|to)\s*\d+(?:\.\d+)?)?\s*(?:minutes?|mins?|km|kms|kilometres?|metres?|m))\.?$/i;

function pairOf(line: string): { name: string; value: string } | null {
  if (line.includes("\t")) {
    const cells = line.split("\t").map((c) => c.replace(/\s+/g, " ").trim()).filter(Boolean);
    return cells.length >= 2 ? { name: cells[0], value: cells.slice(1).join(" · ") } : null;
  }
  const m = DIST.exec(line.replace(/\s+/g, " ").trim());
  return m ? { name: m[1].trim(), value: m[2].trim() } : null;
}

/** "3 BHK: carpet 1,194 sq ft" -> title "3 BHK". Also "3 BHK carpet 1,194 sq ft". A short "Label: text" works for any label. */
function splitPoint(t: string): { title?: string; text: string } {
  const bhk = /^(\d(?:\.\d)?\s*(?:BHK|RK))\b\s*[:–—-]?\s*(.+)$/i.exec(t);
  if (bhk && bhk[2]) return { title: bhk[1].toUpperCase().replace(/\s+/g, " "), text: bhk[2].trim() };
  const lab = /^([^.:–—]{1,32}?)\s*[:–—]\s+(.+)$/.exec(t);
  if (lab) return { title: lab[1].trim(), text: lab[2].trim() };
  return { text: t };
}

export function detailBlocks(raw: string): DetailBlock[] {
  const lines = toLines(raw);
  const out: DetailBlock[] = [];
  let para: string[] = [];
  let list: { name: string; value: string }[] = [];
  let title: string | undefined;
  let heading: string | undefined;

  const flushPara = () => {
    if (para.length) out.push({ kind: "text", text: para.join(" ") });
    para = [];
  };
  const flushList = () => {
    if (list.length) out.push({ kind: "list", title, items: list });
    list = [];
    title = undefined;
  };
  const nextLine = (i: number) => {
    for (let j = i + 1; j < lines.length; j++) if (lines[j].trim()) return lines[j];
    return "";
  };

  lines.forEach((line, i) => {
    const t = line.replace(/\s+/g, " ").trim();
    if (!t) {
      flushPara();
      return;
    }
    if (t.startsWith(POINT)) {
      flushPara();
      flushList();
      const body = t.slice(1).trim();
      if (body) out.push({ kind: "point", ...splitPoint(body) });
      return;
    }
    if (t.startsWith(HEAD)) {
      flushPara();
      flushList();
      const h = t.slice(1).trim();
      if (h) out.push({ kind: "heading", text: h });
      return;
    }
    const pair = pairOf(line);
    if (pair) {
      flushPara();
      if (!list.length) title = heading;
      heading = undefined;
      list.push(pair);
      return;
    }
    flushList();
    if (!para.length && t.length <= 45 && !/[.!?]$/.test(t) && pairOf(nextLine(i))) {
      heading = t;
      return;
    }
    para.push(t);
  });
  flushPara();
  flushList();
  return out;
}
