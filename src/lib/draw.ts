// The drawing model the letter is laid out in: text, lines and rects on a US Letter page (points, y down).
// The PDF writer draws from this list, so the layout can be tested without a PDF.

export type FontKey = "serif" | "sans" | "sansMedium";
export type Measure = (text: string, font: FontKey, size: number) => number;

export type TextItem = { kind: "text"; x: number; y: number; text: string; font: FontKey; size: number; color: string };
export type LineItem = { kind: "line"; x1: number; y1: number; x2: number; y2: number; width: number; color: string };
/** y is the top edge. */
export type RectItem = { kind: "rect"; x: number; y: number; w: number; h: number; r: number; fill?: string; stroke?: string; strokeWidth?: number };
export type Item = TextItem | LineItem | RectItem;

/** pages: every page; items = page 1. */
export type DocLayout = { width: number; height: number; items: Item[]; pages: Item[][] };

export const LETTER = { width: 612, height: 792 };
export const C = {
  ink: "#17221E",
  text2: "#454E4B",
  text3: "#6B726F",
  box: "#DADCDB",
} as const;

/** A pen that appends to one item list. */
export function pen(items: Item[], measure: Measure) {
  const text = (x: number, y: number, s: string, font: FontKey, size: number, color: string = C.ink) => {
    if (s) items.push({ kind: "text", x, y, text: s, font, size, color });
  };
  return {
    text,
    right: (xr: number, y: number, s: string, font: FontKey, size: number, color: string = C.ink) => text(xr - measure(s, font, size), y, s, font, size, color),
    line: (x1: number, y1: number, x2: number, y2: number, width = 0.5, color: string = C.box) => items.push({ kind: "line", x1, y1, x2, y2, width, color }),
  };
}

export function wrap(text: string, font: FontKey, size: number, maxWidth: number, measure: Measure): string[] {
  if (!text) return [""];
  const out: string[] = [];
  for (const para of text.split(/\r?\n/)) {
    const words = para.split(/ +/);
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (measure(candidate, font, size) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) out.push(line);
      // Hard-break a single word wider than the column.
      let rest = word;
      while (measure(rest, font, size) > maxWidth && rest.length > 1) {
        let cut = rest.length - 1;
        while (cut > 1 && measure(rest.slice(0, cut), font, size) > maxWidth) cut--;
        const hy = Math.max(rest.lastIndexOf("-", cut - 1), rest.lastIndexOf("‑", cut - 1)); // break after a hyphen if one fits
        if (hy > 0) cut = hy + 1;
        out.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
      line = rest;
    }
    out.push(line);
  }
  return out;
}

/** Strips characters a PDF can't hold (control characters, a tab) so the layout never throws. */
// eslint-disable-next-line no-control-regex
export const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, " ");
