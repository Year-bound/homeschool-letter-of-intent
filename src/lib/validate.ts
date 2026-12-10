import { parseDate, specFor } from "./compose";
import type { LetterData } from "./types";

export type LetterStep = "state" | "children" | "details" | "sign";
export type Problem = { field: string; step: LetterStep; message: string; hint: string };

/** What stops the letter from being made, in the order the steps ask for it. */
export function check(d: LetterData): Problem[] {
  const out: Problem[] = [];
  const add = (field: string, step: LetterStep, message: string, hint = message) => out.push({ field, step, message, hint });
  const s = specFor(d);
  if (!s) {
    add("state", "state", "Pick your state.", "Pick your state: the letter follows its rules.");
    return out;
  }
  const fields = s.notice ? s.notice.child : ["grade"];
  const extras = s.notice ? s.notice.extras : ["start"];
  const filled = d.children.filter((c) => c.name.trim() || c.dob || c.age.trim() || c.grade.trim());
  if (!filled.some((c) => c.name.trim())) add(`name-${d.children[0]?.id}`, "children", "Add your child’s name.");
  for (const c of filled) {
    if (!c.name.trim()) add(`name-${c.id}`, "children", "Add this child’s name, or remove the row.");
    if (fields.includes("dob")) {
      if (!c.dob) add(`dob-${c.id}`, "children", "Add the date of birth.");
      else if (parseDate(c.dob) === null) add(`dob-${c.id}`, "children", "This isn’t a date.");
    }
    if (fields.includes("age")) {
      const age = Number(c.age);
      if (!c.age.trim()) add(`age-${c.id}`, "children", "Add the age.");
      else if (!Number.isInteger(age) || age < 3 || age > 21) add(`age-${c.id}`, "children", "Age is a whole number from 3 to 21.");
    }
    if (fields.includes("grade") && !c.grade.trim()) add(`grade-${c.id}`, "children", "Add the grade.");
  }
  if (!d.org.trim()) add("org", "details", s.notice ? `Add the ${s.notice.orgLabel.toLowerCase().replace(/ \(esd\)$/, "")}.` : "Add the school’s name.");
  if (extras.includes("year") && !d.schoolYear.trim()) add("schoolYear", "details", "Add the school year.");
  if (extras.includes("start")) {
    if (!d.start) add("start", "details", "Add the start date.");
    else if (parseDate(d.start) === null) add("start", "details", "This isn’t a date.");
  }
  if (extras.includes("hours") && !d.hours.trim()) add("hours", "details", "Add the hours of attendance.");
  if (extras.includes("lastSchool") && !d.lastSchool.trim()) add("lastSchool", "details", "Add the school, or your resident district.");
  if (extras.includes("subjects") && !d.subjects.trim()) add("subjects", "details", "List the subjects.");
  if (!d.parentName.trim()) add("parentName", "sign", "Add your name.");
  if (!d.address.trim()) add("address", "sign", "Add your address.");
  if (extras.includes("phone") && !d.phone.trim()) add("phone", "sign", "Add your phone number.");
  return out;
}
