export type LetterKind = "notice" | "school";
export type ChildField = "dob" | "age" | "grade";
export type Extra = "year" | "start" | "hours" | "lastSchool" | "subjects" | "phone";

/** A notice the state accepts as a letter in your own words. Every item comes from that state's Yearbound guide. */
export type NoticeSpec = {
  /** What the state calls it: the subject line. */
  title: string;
  /** Office of the person it goes to ("" when it goes to an office, not a person). */
  role: string;
  /** Label and hint of the "who gets it" field. */
  orgLabel: string;
  orgHint: string;
  /** Opening paragraph. Tokens: {kids} {Kids} {is} {them} {year} {start}. */
  body: string;
  /** What is listed beside each child's name. */
  child: ChildField[];
  /** Inputs the letter needs besides the children and the parent. */
  extras: Extra[];
  /** Labelled lines under the children. Tokens: {address} {hours} {lastSchool} {subjects} {phone}. */
  lines?: string[];
  /** Assurances the state asks for, as sentences. Same tokens as body. */
  statements?: string[];
  /** A closing request. */
  ask?: string;
  enclosures?: string[];
  /** What the guide says the notice holds, for the checklist on the page. */
  holds: string;
};

export type SchoolSpec = {
  /** Tokens: {kids} {Kids} {is} {them} {school} {start}. */
  body: string;
  after?: string;
};

export type StateRule = {
  name: string;
  slug: string;
  /** From the letter of intent guide's table. */
  files: string;
  to: string;
  when: string;
  notice?: NoticeSpec;
  /** The state has its own form or portal: what to use. A letter doesn't replace it. */
  form?: string;
  /** "I have filed {filing}." in the withdrawal letter, when the parent ticks it. */
  filing?: string;
  /** Something to do first, or a limit, from the state guide. */
  caution?: string;
  school: SchoolSpec;
};

export type LetterChild = { id: string; name: string; dob: string; age: string; grade: string };

export type LetterData = {
  /** Guide slug of the state ("florida"), or "". */
  state: string;
  kind: LetterKind;
  children: LetterChild[];
  recipientName: string;
  org: string;
  recipientAddress: string;
  schoolYear: string;
  start: string; // YYYY-MM-DD
  hours: string;
  lastSchool: string;
  subjects: string;
  filed: boolean;
  parentName: string;
  address: string;
  phone: string;
  signDate: string;
};

/** The finished letter as plain text parts: the PDF, the Word file and the tests all read this. */
export type Letter = {
  sender: string[];
  date: string;
  to: string[];
  subject: string;
  greeting: string;
  paras: string[];
  children: string[];
  lines: string[];
  statements: string[];
  enclosures: string[];
  signer: string;
};
