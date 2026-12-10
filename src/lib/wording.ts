import type { StateRule } from "./types";

/** "Local superintendent" → "local superintendent", but keeps form names and agency initials as written. */
export const lowerFirst = (s: string) =>
  /^[A-Z][a-z’]/.test(s) && !/^(Form|RIDE|PDE|NDE|DNPE|MDE|KSDE|DESE|CDE)\b/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;

/** Who the notice goes to, for "Send it to …". */
export const sendTo = (rule?: StateRule) => (rule?.to ? lowerFirst(rule.to).replace(/^(?!the |your |a |an )/, "the ") : "your district");
