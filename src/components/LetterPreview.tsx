import type { Letter } from "../lib/types";

/** The letter's words, in the order the PDF prints them. */
export function LetterPreview({ letter }: { letter: Letter }) {
  return (
    <article className="paper" aria-label="Letter preview">
      {letter.sender.map((l, i) => (
        <p key={`s${i}`} className="muted tight">
          {l}
        </p>
      ))}
      <p className="gap">{letter.date || "Date: ____________"}</p>
      {letter.to.map((l, i) => (
        <p key={`t${i}`} className="tight">
          {l}
        </p>
      ))}
      <h2 className="subject">{letter.subject}</h2>
      <p>{letter.greeting}</p>
      {letter.paras.map((t, i) => (
        <p key={`p${i}`}>{t}</p>
      ))}
      {letter.children.length > 0 && (
        <ul className="kids">
          {letter.children.map((c, i) => (
            <li key={`c${i}`}>{c}</li>
          ))}
        </ul>
      )}
      {letter.lines.map((t, i) => (
        <p key={`l${i}`} className="tight">
          {t}
        </p>
      ))}
      {letter.statements.map((t, i) => (
        <p key={`st${i}`}>{t}</p>
      ))}
      {letter.enclosures.length > 0 && <p>Enclosed: {letter.enclosures.join("; ")}.</p>}
      <p className="gap">Sincerely,</p>
      <p className="sign">{letter.signer || "Parent’s signature"}</p>
    </article>
  );
}
