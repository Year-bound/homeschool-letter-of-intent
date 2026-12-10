// Turns what the parent typed into the letter's words. One place, so the PDF, the Word file and the tests agree.
import { getState } from "../data/states";
import type { Letter, LetterChild, LetterData, NoticeSpec, StateRule } from "./types";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function parseDate(s: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(t);
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t : null;
}

/** "2026-11-13" → "November 13, 2026". */
export function longDate(s: string): string {
  const t = parseDate(s);
  if (t === null) return "";
  const d = new Date(t);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export const named = (d: LetterData): LetterChild[] => d.children.filter((c) => c.name.trim());
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";

/** The letter this state and choice lead to: the state's own notice, or the withdrawal letter for the school. */
export function specFor(d: LetterData): { rule: StateRule; notice: NoticeSpec | null } | null {
  const rule = getState(d.state);
  if (!rule) return null;
  return { rule, notice: d.kind === "notice" && rule.notice ? rule.notice : null };
}

const BLANK = "__________";

function fill(s: string, d: LetterData, n: number): string {
  const many = n > 1;
  const map: Record<string, string> = {
    kids: many ? "my children" : "my child",
    Kids: many ? "My children" : "My child",
    is: many ? "are" : "is",
    meets: many ? "meet" : "meets",
    them: many ? "them" : "my child",
    year: d.schoolYear.trim() || BLANK,
    start: longDate(d.start) || BLANK,
    school: d.org.trim() || "school",
    address: d.address.trim().replace(/\s*\n\s*/g, ", ") || BLANK,
    hours: d.hours.trim() || BLANK,
    lastSchool: d.lastSchool.trim() || BLANK,
    subjects: d.subjects.trim() || BLANK,
    phone: d.phone.trim() || BLANK,
  };
  return s.replace(/\{(\w+)\}/g, (all, k: string) => map[k] ?? all);
}

function childLine(c: LetterChild, fields: readonly string[]): string {
  const parts = [c.name.trim()];
  if (fields.includes("dob")) parts.push(`born ${longDate(c.dob) || BLANK}`);
  if (fields.includes("age")) parts.push(`age ${c.age.trim() || BLANK}`);
  if (fields.includes("grade")) parts.push(c.grade.trim() ? `grade ${c.grade.trim()}` : `grade ${BLANK}`);
  return parts.join(", ");
}

export function composeLetter(d: LetterData): Letter | null {
  const s = specFor(d);
  if (!s) return null;
  const { rule, notice } = s;
  const kids = named(d);
  const n = Math.max(1, kids.length);
  const f = (t: string) => fill(t, d, n);
  const name = d.recipientName.trim();
  const org = d.org.trim();
  const addr = d.recipientAddress
    .trim()
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const sender = [
    d.parentName.trim(),
    ...d.address
      .trim()
      .split(/\n/)
      .map((l) => l.trim()),
    d.phone.trim(),
  ].filter(Boolean);
  const base = { sender, date: longDate(d.signDate), signer: d.parentName.trim() };

  if (notice) {
    const role = notice.role;
    return {
      ...base,
      to: [name, role, org, ...addr].filter(Boolean),
      subject: notice.title,
      greeting: name ? `Dear ${name},` : role ? `To the ${role}${org ? `, ${org}` : ""}:` : `To ${org || "whom it may concern"}:`,
      paras: [f(notice.body)],
      children: kids.map((c) => childLine(c, notice.child)),
      lines: (notice.lines ?? []).map(f),
      statements: [...(notice.statements ?? []).map(f), ...(notice.ask ? [f(notice.ask)] : [])],
      enclosures: notice.enclosures ?? [],
    };
  }
  const school = rule.school;
  return {
    ...base,
    to: [name, org, ...addr].filter(Boolean),
    subject: "Withdrawal to Homeschool",
    greeting: name ? `Dear ${name},` : `To ${org || "the school"}:`,
    paras: [f(school.body)],
    children: kids.map((c) => childLine(c, ["grade"])),
    lines: [],
    statements: [...(d.filed && rule.filing ? [`I have filed ${rule.filing}.`] : []), ...(school.after ? [f(school.after)] : [])],
    enclosures: [],
  };
}

export function letterFilename(d: LetterData, ext = "pdf"): string {
  const s = specFor(d);
  const state = s ? s.rule.name.replace(/\s+/g, "-") : "Homeschool";
  const what = s?.notice ? s.notice.title.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") : "Homeschool-Withdrawal-Letter";
  return `${state}-${what}.${ext}`;
}
