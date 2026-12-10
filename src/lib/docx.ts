// The letter as a Word file: the same words and order as the PDF.
import { buildDocx, p, type Block } from "./docx/docx";
import { composeLetter } from "./compose";
import type { LetterData } from "./types";

const TEXT2 = "454E4B";
const SIZE = 11;

export function letterDocx(d: LetterData): Uint8Array {
  const letter = composeLetter(d);
  const blocks: Block[] = [];
  if (letter) {
    for (const ln of letter.sender) blocks.push(p(ln, { size: SIZE, color: TEXT2, after: 0 }));
    blocks.push(p(letter.date || "Date: ____________", { size: SIZE, before: 14, after: 14 }));
    for (const ln of letter.to) blocks.push(p(ln, { size: SIZE, after: 0 }));
    blocks.push(p(letter.subject, { font: "serif", size: 15, before: 18, after: 10 }));
    blocks.push(p(letter.greeting, { size: SIZE, after: 10 }));
    for (const t of letter.paras) blocks.push(p(t, { size: SIZE, after: 10 }));
    letter.children.forEach((c, i) => blocks.push(p(`    ${c}`, { size: SIZE, after: i === letter.children.length - 1 ? 10 : 2 })));
    letter.lines.forEach((t, i) => blocks.push(p(t, { size: SIZE, after: i === letter.lines.length - 1 ? 10 : 2 })));
    for (const t of letter.statements) blocks.push(p(t, { size: SIZE, after: 10 }));
    if (letter.enclosures.length) blocks.push(p(`Enclosed: ${letter.enclosures.join("; ")}.`, { size: SIZE, after: 10 }));
    blocks.push(p("Sincerely,", { size: SIZE, before: 6, after: 30, keepNext: true }));
    blocks.push(p("", { size: SIZE, rule: true, after: 4, keepNext: true }));
    blocks.push(p(letter.signer || "Parent’s signature", { size: SIZE, after: 0 }));
  }
  return buildDocx({ title: letter?.subject ?? "Homeschool letter", subject: "Homeschool letter, written by the parent", author: d.parentName.trim(), blocks });
}
