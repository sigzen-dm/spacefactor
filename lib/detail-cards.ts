import { stripHtml } from "./erp-live";

/**
 * The ERP "Project details" field is free text (a Text Editor). It can hold paragraphs, bullet lists, or a table of
 * landmarks with distances. This turns it into blocks the page shows as cards:
 *  - text: one paragraph (blank line = new paragraph)
 *  - list: rows that are "name + value" (table cells, or a line ending in a distance such as "AUDA Sports Complex 2 minutes"),
 *          with the short line just above them as its title.
 * Nothing is added: every word shown comes from the ERP.
 */
export type DetailBlock =
  | { kind: "text"; text: string }
  | { kind: "list"; title?: string; items: { name: string; value: string }[] };

const DIST = /^(.{2,}?)\s+(\d+(?:\.\d+)?(?:\s*(?:-|to)\s*\d+(?:\.\d+)?)?\s*(?:minutes?|mins?|km|kms|kilometres?|metres?|m))\.?$/i;

function pairOf(line: string): { name: string; value: string } | null {
  if (line.includes("\t")) {
    const cells = line.split("\t").map((c) => c.replace(/\s+/g, " ").trim()).filter(Boolean);
    return cells.length >= 2 ? { name: cells[0], value: cells.slice(1).join(" · ") } : null;
  }
  const m = DIST.exec(line.replace(/\s+/g, " ").trim());
  return m ? { name: m[1].trim(), value: m[2].trim() } : null;
}

export function detailBlocks(raw: string): DetailBlock[] {
  const lines = stripHtml(raw.replace(/<\/(td|th)>/gi, "\t").replace(/<\/tr>/gi, "\n")).split("\n");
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
