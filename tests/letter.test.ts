import { PDFDocument } from "pdf-lib";
import { describe, expect, test } from "vitest";
import { STATE_ROWS } from "../src/data/state-rows";
import { getState, STATES } from "../src/data/states";
import { composeLetter, letterFilename, longDate, parseDate } from "../src/lib/compose";
import { letterDocx } from "../src/lib/docx";
import type { Item } from "../src/lib/draw";
import { buildLetterPdf } from "../src/lib/pdf";
import { emptyData, newChild, withState } from "../src/lib/store";
import type { Letter, LetterData } from "../src/lib/types";
import { check } from "../src/lib/validate";
import { lowerFirst, sendTo } from "../src/lib/wording";
import { exampleLetter } from "./example";

const words = (l: Letter) => [l.subject, l.greeting, ...l.to, ...l.paras, ...l.children, ...l.lines, ...l.statements, ...l.enclosures].join("\n");
const kinds = (slug: string) => (getState(slug)!.notice ? (["notice", "school"] as const) : (["school"] as const));
const example = (slug: string, kind: "notice" | "school"): LetterData => ({ ...exampleLetter(slug), kind, filed: true });
const texts = (pages: Item[][]) => pages.flat().flatMap((i) => (i.kind === "text" ? [i.text] : []));

describe("states", () => {
  test("50 states, one rule per row, in order", () => {
    expect(STATES).toHaveLength(50);
    expect(STATES.map((s) => s.slug)).toEqual(STATE_ROWS.map((r) => r.slug));
    for (const s of STATES) expect(s.school.body).toMatch(/\{start\}/);
  });

  test("which states get their own notice, and which the school letter only", () => {
    const withNotice = STATES.filter((s) => s.notice).map((s) => s.slug);
    expect(withNotice).toEqual([
      "colorado",
      "florida",
      "hawaii",
      "kentucky",
      "maine",
      "massachusetts",
      "new-hampshire",
      "new-york",
      "ohio",
      "oregon",
      "rhode-island",
      "utah",
      "virginia",
      "west-virginia",
    ]);
    for (const s of STATES) {
      expect(s.notice && s.form, `${s.name}: a notice and a form`).toBeFalsy();
      if (/^Nothing( |\.|$)/.test(s.files) && !s.notice) expect(s.filing, `${s.name}: nothing to file, but a filing line`).toBeUndefined();
    }
    expect(withState(emptyData(), "florida").kind).toBe("notice");
    expect(withState(emptyData(), "texas").kind).toBe("school");
    expect(withState(emptyData(), "nowhere").state).toBe("");
  });
});

describe("dates", () => {
  test("long dates, and impossible dates rejected", () => {
    expect(longDate("2026-11-13")).toBe("November 13, 2026");
    expect(longDate("2027-02-30")).toBe("");
    expect(parseDate("2028-02-29")).not.toBeNull();
    expect(parseDate("2026-2-1")).toBeNull();
  });
});

describe("letter words", () => {
  test("every state, every kind: complete words, nothing left to fill", () => {
    for (const s of STATES)
      for (const kind of kinds(s.slug)) {
        const d = example(s.slug, kind);
        expect(check(d), `${s.name} ${kind}`).toEqual([]);
        const text = words(composeLetter(d)!);
        expect(text, `${s.name} ${kind}`).not.toMatch(/[{}]|_{4,}|undefined/);
        expect(text, `${s.name} ${kind}`).not.toMatch(/\bofficial\b|\baccredited|certified/i);
        expect(text).toMatch(/Example Child/);
      }
  });

  test("the words follow the state", () => {
    const fl = composeLetter(example("florida", "notice"))!;
    expect(fl.subject).toBe("Notice of Intent to Establish a Home Education Program");
    expect(fl.paras[0]).toMatch(/section 1002\.41, Florida Statutes, for my child:$/);
    expect(fl.children).toEqual(["Example Child, born April 12, 2017"]);
    expect(fl.lines).toEqual(["Address: 12 Example Street, Exampletown, FL 32000"]);
    expect(fl.greeting).toBe("To the Superintendent of Schools, Example County Public Schools:");

    const two = example("west-virginia", "notice");
    two.children.push({ ...newChild("k1"), name: "Example Sibling", age: "12" });
    const wv = composeLetter(two)!;
    expect(wv.children).toEqual(["Example Child, age 9", "Example Sibling, age 12"]);
    expect(wv.statements).toContain("My children will be assessed every year.");
    expect(wv.enclosures).toEqual(["Evidence of my high school diploma or its equivalent"]);

    const tx = composeLetter(example("texas", "school"))!;
    expect(tx.paras[0]).toBe("Starting August 17, 2026, I am withdrawing my child from Example County Public Schools to be educated at home.");
    expect(tx.statements).toEqual([]);
    expect(tx.children).toEqual(["Example Child, grade 4"]);

    const ar = composeLetter(example("arkansas", "school"))!;
    expect(ar.statements).toEqual(["I have filed my Notice of Intent to Home School with the district superintendent."]);
    expect(composeLetter({ ...example("arkansas", "school"), filed: false })!.statements).toEqual([]);
  });

  test("a state with a form never gets a state notice; greetings; no state, no letter", () => {
    expect(composeLetter(example("arkansas", "notice"))!.subject).toBe("Withdrawal to Homeschool");
    expect(composeLetter({ ...example("florida", "notice"), recipientName: "Dr. Example" })!.greeting).toBe("Dear Dr. Example,");
    expect(composeLetter({ ...example("texas", "school"), org: "" })!.greeting).toBe("To the school:");
    expect(composeLetter(emptyData())).toBeNull();
  });

  test("blanks show as lines to fill in by hand", () => {
    const d = { ...example("florida", "notice"), start: "", signDate: "" };
    d.children = [{ ...newChild("k0"), name: "Example Child" }];
    const l = composeLetter(d)!;
    expect(l.children).toEqual(["Example Child, born __________"]);
    expect(l.date).toBe("");
  });

  test("filenames", () => {
    expect(letterFilename(example("west-virginia", "notice"))).toBe("West-Virginia-Notice-of-Intent-to-Provide-Home-Instruction.pdf");
    expect(letterFilename(example("texas", "school"))).toBe("Texas-Homeschool-Withdrawal-Letter.pdf");
    expect(letterFilename(example("new-york", "school"), "docx")).toBe("New-York-Homeschool-Withdrawal-Letter.docx");
  });

  test("who to send it to", () => {
    expect(lowerFirst("Local superintendent")).toBe("local superintendent");
    expect(lowerFirst("RIDE office")).toBe("RIDE office");
    expect(sendTo(getState("florida"))).toBe("the county school superintendent");
    expect(sendTo(undefined)).toBe("your district");
  });
});

describe("validation", () => {
  test("each missing item points at its field and step", () => {
    expect(check(emptyData()).map((p) => p.field)).toEqual(["state"]);
    const fl = withState(emptyData(), "florida");
    const fields = check(fl).map((p) => p.field);
    for (const f of ["name-k0", "org", "parentName", "address"]) expect(fields).toContain(f);
    fl.children[0].name = "Example Child";
    expect(check(fl).some((p) => p.field === "dob-k0" && p.step === "children")).toBe(true);
    const co = withState(emptyData(), "colorado");
    co.children[0] = { ...co.children[0], name: "Example Child", age: "40" };
    const cf = check(co).map((p) => p.field);
    for (const f of ["age-k0", "start", "hours"]) expect(cf).toContain(f);
    expect(check(withState(emptyData(), "hawaii")).some((p) => p.field === "phone")).toBe(true);
    expect(check(withState(emptyData(), "texas")).some((p) => p.field === "start")).toBe(true);
    expect(check(withState(emptyData(), "virginia")).some((p) => p.field === "subjects")).toBe(true);
  });
});

describe("PDF", () => {
  test("every state, every kind: one page that opens, nothing past the margins", async () => {
    for (const s of STATES)
      for (const kind of kinds(s.slug)) {
        const out = await buildLetterPdf(example(s.slug, kind));
        expect(out.layout.pages, `${s.name} ${kind}`).toHaveLength(1);
        expect(out.missing).toEqual([]);
        const doc = await PDFDocument.load(out.bytes);
        expect(doc.getPageCount()).toBe(1);
        for (const it of out.layout.pages[0]) if (it.kind === "text") expect(it.y, `${s.name} ${kind}`).toBeLessThan(792 - 36);
      }
  }, 30000);

  test("six children with long names stay on the page; undated prints a date line", async () => {
    const d = example("hawaii", "notice");
    d.children = Array.from({ length: 6 }, (_, i) => ({
      ...newChild(`k${i}`),
      name: `Example Child With A Very Long Family Name Number ${i + 1}`,
      dob: `2015-01-0${i + 1}`,
      age: "11",
      grade: "6",
    }));
    d.address = "1234 Example Boulevard, Apartment 56, Building C\nExampletown, HI 96800";
    d.recipientAddress = "100 Example Avenue\nExampletown, HI 96800";
    d.signDate = "";
    const out = await buildLetterPdf(d);
    const text = texts(out.layout.pages);
    expect(text).toContain("Date:");
    expect(text).toContain("Sincerely,");
    for (const it of out.layout.pages.flat()) if (it.kind === "text") expect(it.x).toBeGreaterThanOrEqual(72);
  });

  test("characters the PDF fonts can't print are reported, not thrown", async () => {
    const d = { ...example("texas", "school"), parentName: "Example 李 Parent" };
    const out = await buildLetterPdf(d);
    expect(out.missing).toEqual(["李"]);
    expect(texts(out.layout.pages)).toContain("Example 李 Parent");
  });
});

describe("Word", () => {
  test("the .docx is a zip that carries the notice", () => {
    const bytes = letterDocx(example("west-virginia", "notice"));
    expect([bytes[0], bytes[1]]).toEqual([0x50, 0x4b]);
    const xml = new TextDecoder().decode(bytes);
    for (const s of [
      "Notice of Intent to Provide Home Instruction",
      "Example Child, age 9",
      "§ 18-8-1(c)(2)",
      "Enclosed: Evidence of my high school diploma or its equivalent.",
      "Sincerely,",
      "Example Parent",
    ])
      expect(xml).toContain(s);
  });
});
