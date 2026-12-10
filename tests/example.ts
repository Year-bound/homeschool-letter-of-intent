import { emptyData, newChild, withState } from "../src/lib/store";
import type { LetterData } from "../src/lib/types";

/** Example data for the tests. Every name says "Example" (no invented people). */
export function exampleLetter(state = "florida"): LetterData {
  const d = withState(emptyData(), state);
  d.children = [{ ...newChild("k0"), name: "Example Child", dob: "2017-04-12", age: "9", grade: "4" }];
  d.org = "Example County Public Schools";
  d.start = "2026-08-17";
  d.hours = "172 days averaging 4 hours a day";
  d.lastSchool = "Example Elementary School";
  d.subjects = "Reading, writing, mathematics, science, history";
  d.parentName = "Example Parent";
  d.address = "12 Example Street\nExampletown, FL 32000";
  d.phone = "555-0100";
  d.signDate = "2026-08-03";
  return d;
}
