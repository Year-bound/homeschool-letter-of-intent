// The letter on US Letter: sender, date, who it goes to, the subject, the words, a line to sign on.
// The PDF writer draws from it. A long list of children runs onto a second page.
import { C, clean, LETTER, pen, wrap, type DocLayout, type Item, type Measure } from "./draw";
import { paginate } from "./paginate";
import { composeLetter } from "./compose";
import type { LetterData } from "./types";

const SIDE = 72;
const RIGHT = LETTER.width - SIDE;
const W = RIGHT - SIDE;
const BODY = 10.5;
const LEAD = 15.5;
const LIMIT = 728;

export function layoutLetter(d: LetterData, measure: Measure): DocLayout {
  const letter = composeLetter(d);
  const flow: Item[] = [];
  const keeps: [number, number][] = [];
  const P = pen(flow, measure);
  let y = 84;
  if (!letter) return { ...LETTER, items: flow, pages: [flow] };

  const para = (text: string, o: { x?: number; color?: string; gap?: number } = {}) => {
    const x = o.x ?? SIDE;
    for (const ln of wrap(clean(text), "sans", BODY, RIGHT - x, measure)) {
      P.text(x, y, ln, "sans", BODY, o.color ?? C.ink);
      y += LEAD;
    }
    y += o.gap ?? 0;
  };

  for (const ln of letter.sender) para(ln, { color: C.text2 });
  y += 12;
  if (letter.date) para(letter.date);
  else {
    P.text(SIDE, y, "Date:", "sans", BODY, C.text2);
    P.line(SIDE + 34, y + 2, SIDE + 170, y + 2, 0.5, C.box);
    y += LEAD;
  }
  y += 12;
  for (const ln of letter.to) para(ln);
  y += 16;

  for (const ln of wrap(letter.subject, "serif", 14, W, measure)) {
    P.text(SIDE, y, ln, "serif", 14, C.ink);
    y += 19;
  }
  y += 6;
  para(letter.greeting, { gap: 8 });
  for (const t of letter.paras) para(t, { gap: 8 });

  letter.children.forEach((c) => {
    const top = y - BODY;
    para(c, { x: SIDE + 16 });
    keeps.push([top, y - LEAD + 3]);
  });
  if (letter.children.length) y += 8;
  for (const t of letter.lines) para(t, { gap: 2 });
  if (letter.lines.length) y += 6;
  for (const t of letter.statements) para(t, { gap: 8 });
  if (letter.enclosures.length) para(`Enclosed: ${letter.enclosures.join("; ")}.`, { gap: 8 });

  // Closing and signature stay together.
  const closeTop = y - BODY;
  y += 6;
  P.text(SIDE, y, "Sincerely,", "sans", BODY, C.ink);
  y += 46;
  P.line(SIDE, y, SIDE + 220, y, 0.75, C.ink);
  y += 14;
  P.text(SIDE, y, clean(letter.signer) || "Parent’s signature", "sans", BODY, letter.signer ? C.ink : C.text3);
  if (letter.signer) {
    y += 12;
    P.text(SIDE, y, "Parent", "sans", 8, C.text3);
  }
  keeps.push([closeTop, y + 2]);

  const pages = paginate<Item>({
    flow,
    keeps,
    repeats: [],
    bottom: [],
    bottomTop: LIMIT + 16,
    limit: LIMIT,
    contTop: 84,
    header: () => [],
    footer: (i, n) => {
      const out: Item[] = [];
      if (n > 1) pen(out, measure).right(RIGHT, 762, `Page ${i + 1} of ${n}`, "sans", 7, C.text3);
      return out;
    },
  });
  return { ...LETTER, items: pages[0], pages };
}
