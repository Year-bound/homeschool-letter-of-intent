// Writes the letter as a PDF with pdf-lib: US Letter, real selectable text. It uses the PDF standard fonts
// (Times and Helvetica), so no font files are bundled or fetched. Those fonts cover Western European text
// (WinAnsi); any other character is printed as "?" and reported in `missing` so the page can warn first.
import { PDFDocument, rgb, StandardFonts, type PDFFont } from "pdf-lib";
import { composeLetter } from "./compose";
import type { DocLayout, FontKey, Measure } from "./draw";
import { layoutLetter } from "./layout";
import type { LetterData } from "./types";

export type Built = { layout: DocLayout; bytes: Uint8Array; missing: string[] };

const FACES: Record<FontKey, StandardFonts> = {
  serif: StandardFonts.TimesRoman,
  sans: StandardFonts.Helvetica,
  sansMedium: StandardFonts.HelveticaBold,
};

function hex(color: string) {
  const n = parseInt(color.slice(1), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

/** Replaces what the font can't encode with "?", and collects those characters. */
export function printable(text: string, font: PDFFont, missing?: Set<string>): string {
  const ok = new Set(font.getCharacterSet());
  let out = "";
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    if (ok.has(cp) || ch === " ") out += ch;
    else {
      missing?.add(ch);
      out += "?";
    }
  }
  return out;
}

export async function buildLetterPdf(d: LetterData): Promise<Built> {
  const doc = await PDFDocument.create();
  const fonts = {} as Record<FontKey, PDFFont>;
  for (const k of Object.keys(FACES) as FontKey[]) fonts[k] = await doc.embedFont(FACES[k], { subset: true });
  const measure: Measure = (text, font, size) => fonts[font].widthOfTextAtSize(printable(text, fonts[font]), size);
  const layout = layoutLetter(d, measure);

  const letter = composeLetter(d);
  doc.setTitle(letter?.subject ?? "Homeschool letter");
  doc.setSubject("Homeschool letter, written by the parent");
  if (d.parentName.trim()) doc.setAuthor(printable(d.parentName.trim(), fonts.sans));
  doc.setCreator("homeschool-letter-of-intent");
  doc.setProducer("pdf-lib");

  const missing = new Set<string>();
  const H = layout.height;
  for (const items of layout.pages) {
    const page = doc.addPage([layout.width, H]);
    for (const it of items) {
      if (it.kind === "text") {
        if (!it.text) continue;
        page.drawText(printable(it.text, fonts[it.font], missing), { x: it.x, y: H - it.y, size: it.size, font: fonts[it.font], color: hex(it.color) });
      } else if (it.kind === "line") {
        page.drawLine({ start: { x: it.x1, y: H - it.y1 }, end: { x: it.x2, y: H - it.y2 }, thickness: it.width, color: hex(it.color), lineCap: 1 });
      }
    }
  }
  return { layout, bytes: await doc.save(), missing: [...missing] };
}
