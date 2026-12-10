import { useEffect, useMemo, useState } from "react";
import { getState } from "../data/states";
import { composeLetter, letterFilename, specFor } from "../lib/compose";
import { download } from "../lib/download";
import { clear, emptyData, hasContent, load, save, withState } from "../lib/store";
import type { LetterData, NoticeSpec, StateRule } from "../lib/types";
import { lowerFirst, sendTo } from "../lib/wording";
import { check, type LetterStep } from "../lib/validate";
import { ChildrenStep, DetailsStep, SignStep, StateStep } from "./Steps";
import { LetterPreview } from "./LetterPreview";

// Letter of intent maker. The state decides the letter: its own notice where a letter is what the state asks for,
// a withdrawal letter for the school everywhere else. Rules: src/data/states.ts. Nothing leaves the browser.

const STEPS: { key: LetterStep; label: string }[] = [
  { key: "state", label: "State" },
  { key: "children", label: "Children" },
  { key: "details", label: "Details" },
  { key: "sign", label: "Sign" },
];

export function App() {
  const [data, setData] = useState<LetterData>(() => initial());
  const [returning] = useState(() => {
    const saved = load();
    return Boolean(saved && hasContent(saved));
  });
  const [step, setStep] = useState<LetterStep>("state");
  const [touched, setTouched] = useState<Set<string>>(() => new Set());
  const [showAll, setShowAll] = useState(false);
  const [busy, setBusy] = useState<"" | "pdf" | "docx">("");
  const [missing, setMissing] = useState<string[]>([]);

  useEffect(() => save(data), [data]);

  const problems = useMemo(() => check(data), [data]);
  const spec = specFor(data);
  const rule = spec?.rule;
  const notice = spec?.notice ?? null;
  const letter = composeLetter(data);
  const docName = notice ? "notice" : "letter";

  const form = {
    errorFor: (field: string) => (showAll || touched.has(field) ? problems.find((p) => p.field === field)?.message : undefined),
    touch: (field: string) => setTouched((t) => (t.has(field) ? t : new Set(t).add(field))),
  };
  const set = (patch: Partial<LetterData>) => setData((d) => ({ ...d, ...patch }));
  // Every step after the first needs a state: it decides what the letter asks for.
  const ready = (k: LetterStep) => k === "state" || Boolean(rule);

  const make = async (kind: "pdf" | "docx") => {
    if (problems.length) {
      setShowAll(true);
      setStep(problems[0].step);
      requestAnimationFrame(() => document.getElementById(`f-${problems[0].field}`)?.focus());
      return;
    }
    setBusy(kind);
    try {
      if (kind === "pdf") {
        const { buildLetterPdf } = await import("../lib/pdf");
        const built = await buildLetterPdf(data);
        setMissing(built.missing);
        download(built.bytes, letterFilename(data), "application/pdf");
      } else {
        const { letterDocx } = await import("../lib/docx");
        download(letterDocx(data), letterFilename(data, "docx"), "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      }
    } finally {
      setBusy("");
    }
  };

  const reset = () => {
    if (!window.confirm("Clear this letter from this browser?")) return;
    clear();
    setData(emptyData());
    setTouched(new Set());
    setShowAll(false);
    setMissing([]);
    setStep("state");
  };

  return (
    <main className="page">
      <header className="hero">
        <h1>Homeschool letter of intent maker</h1>
        <p className="lead">Pick your state. You get the notice it asks for, or a withdrawal letter for the school, ready to print and sign.</p>
        {returning && <p className="note">Welcome back. Your letter is saved in this browser.</p>}
      </header>

      <div className="layout">
        <section className="card" aria-label="Your letter">
          <nav aria-label="Steps">
            <ol className="steps">
              {STEPS.map((s, i) => (
                <li key={s.key}>
                  <button
                    type="button"
                    className="step"
                    aria-current={step === s.key ? "step" : undefined}
                    disabled={!ready(s.key)}
                    onClick={() => setStep(s.key)}
                  >
                    <span className="step-n" aria-hidden>
                      {i + 1}
                    </span>
                    {s.label}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <div className="panel">
            {step === "state" && <StateStep data={data} rule={rule} setData={setData} form={form} />}
            {step === "children" && <ChildrenStep data={data} fields={notice ? notice.child : ["grade"]} setData={setData} form={form} />}
            {step === "details" && <DetailsStep data={data} rule={rule} notice={notice} set={set} form={form} />}
            {step === "sign" && <SignStep data={data} phoneRequired={Boolean(notice?.extras.includes("phone"))} set={set} form={form} />}
          </div>

          <div className="actions">
            {step !== "sign" ? (
              <button
                type="button"
                className="btn primary"
                disabled={!ready(STEPS[STEPS.findIndex((s) => s.key === step) + 1].key)}
                onClick={() => setStep(STEPS[STEPS.findIndex((s) => s.key === step) + 1].key)}
              >
                Next
              </button>
            ) : (
              <>
                <button type="button" className="btn primary" onClick={() => make("pdf")} disabled={busy !== ""}>
                  {busy === "pdf" ? "Making…" : `Make my ${docName} (PDF)`}
                </button>
                <button type="button" className="btn" onClick={() => make("docx")} disabled={busy !== ""}>
                  {busy === "docx" ? "Making…" : "Word file"}
                </button>
              </>
            )}
            <button type="button" className="btn quiet" onClick={reset}>
              Clear letter
            </button>
          </div>
          {showAll && problems.length > 0 && (
            <div className="problems" role="alert">
              <p>Before you download:</p>
              <ul>
                {problems.map((p) => (
                  <li key={p.field}>
                    <button
                      type="button"
                      className="link"
                      onClick={() => {
                        setStep(p.step);
                        requestAnimationFrame(() => document.getElementById(`f-${p.field}`)?.focus());
                      }}
                    >
                      {p.hint}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {missing.length > 0 && (
            <p className="note warn" role="status">
              These characters can’t be printed with the PDF’s fonts and show as “?”: {missing.join(" ")}. The Word file keeps them.
            </p>
          )}
          <p className="meta">Example wording, not legal advice. Your state’s own rules come first.</p>
        </section>

        <aside className="side" aria-label="Preview and next steps">
          {letter ? <LetterPreview letter={letter} /> : <p className="empty">Pick your state to see your letter here.</p>}
          {rule && <Checklist rule={rule} notice={notice} />}
          {rule && (
            <ol className="next">
              <li>
                <strong>Print and sign it.</strong> {data.signDate ? "By hand, as the parent." : "By hand, and write the date."}
              </li>
              <li>
                <strong>{notice ? `Send it to ${sendTo(rule)}.` : "Give it to the school."}</strong>{" "}
                {notice ? rule.when || "Check your state’s rules for timing." : "In a way you can prove: email with a saved copy, or certified mail."}
              </li>
              <li>
                <strong>Keep a dated copy.</strong> With your homeschool records, every year you file.
              </li>
            </ol>
          )}
        </aside>
      </div>
    </main>
  );
}

function initial(): LetterData {
  const saved = load();
  if (saved && hasContent(saved)) return saved;
  const asked = new URLSearchParams(window.location.search).get("state") ?? "";
  return getState(asked) ? withState(emptyData(), asked) : emptyData();
}

function Checklist({ rule, notice }: { rule: StateRule; notice: NoticeSpec | null }) {
  return (
    <ul className="checks">
      {notice ? (
        <li>
          What {rule.name} asks for: {lowerFirst(notice.holds)}
        </li>
      ) : (
        <li>A dated, signed record that you told the school</li>
      )}
      {notice?.enclosures?.map((e) => (
        <li key={e} className="tone-note">
          Attach: {lowerFirst(e)}.
        </li>
      ))}
      {!notice && rule.form && <li className="tone-note">This letter doesn’t replace the state’s form. {rule.form}</li>}
      {rule.caution && <li className="tone-note">{rule.caution}</li>}
    </ul>
  );
}
