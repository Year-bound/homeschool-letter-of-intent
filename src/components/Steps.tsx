import { useState, type ReactNode } from "react";
import { STATES } from "../data/states";
import { firstName } from "../lib/compose";
import { LIMITS } from "../lib/limits";
import { MAX_CHILDREN, newChild, withState } from "../lib/store";
import type { ChildField, LetterChild, LetterData, LetterKind, NoticeSpec, StateRule } from "../lib/types";

export type Form = { errorFor: (field: string) => string | undefined; touch: (field: string) => void };
type Aria = { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string };

/** A labelled field with its hint and error wired to the input. */
function Field({
  id,
  label,
  hint,
  error,
  optional,
  wide,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  wide?: boolean;
  children: (aria: Aria) => ReactNode;
}) {
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={wide ? "field wide" : "field"}>
      <label htmlFor={id}>
        {label}
        {optional && <span className="optional"> (optional)</span>}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": described })}
      {hint && (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="error">
          {error}
        </p>
      )}
    </div>
  );
}

export function StateStep({
  data: d,
  rule,
  setData,
  form,
}: {
  data: LetterData;
  rule?: StateRule;
  setData: (fn: (d: LetterData) => LetterData) => void;
  form: Form;
}) {
  const options: { value: LetterKind; label: string }[] = rule?.notice
    ? [
        { value: "notice", label: rule.notice.title },
        { value: "school", label: "Withdrawal letter for the school" },
      ]
    : [];
  return (
    <div className="stack">
      <Field id="f-state" label="Your state" error={form.errorFor("state")}>
        {(aria) => (
          <select {...aria} value={d.state} onChange={(e) => setData((x) => withState(x, e.target.value))} onBlur={() => form.touch("state")}>
            <option value="">Pick a state</option>
            {STATES.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        )}
      </Field>

      {rule && (
        <div className="facts" aria-live="polite">
          <p className="facts-title">What {rule.name} asks for</p>
          <dl>
            <Fact term="What you send" text={rule.files} />
            <Fact term="To whom" text={rule.to || "No one"} />
            <Fact term="When" text={rule.when || "No deadline"} />
          </dl>
          {rule.form && <p className="small">{rule.form} This maker writes the letter for your child’s school instead.</p>}
          {!rule.form && !rule.notice && (
            <p className="small">There’s no state notice to write. If your child is in school now, this maker writes the letter that tells the school.</p>
          )}
          {rule.notice && <p className="small">{rule.notice.holds}</p>}
          {rule.caution && <p className="small">{rule.caution}</p>}
        </div>
      )}

      {options.length > 0 && (
        <fieldset className="segmented">
          <legend>Which letter?</legend>
          {options.map((o) => (
            <label key={o.value} className="seg">
              <input
                type="radio"
                name="kind"
                value={o.value}
                checked={d.kind === o.value}
                onChange={() => setData((x) => ({ ...x, kind: o.value, org: "", filed: false }))}
              />
              <span>{o.label}</span>
            </label>
          ))}
        </fieldset>
      )}
    </div>
  );
}

function Fact({ term, text }: { term: string; text: string }) {
  return (
    <div>
      <dt>{term}</dt>
      <dd>{text}</dd>
    </div>
  );
}

export function ChildrenStep({
  data: d,
  fields,
  setData,
  form,
}: {
  data: LetterData;
  fields: readonly ChildField[];
  setData: (fn: (d: LetterData) => LetterData) => void;
  form: Form;
}) {
  const [undo, setUndo] = useState<{ label: string; before: LetterChild[] } | null>(null);
  const update = (id: string, patch: Partial<LetterChild>) =>
    setData((x) => ({ ...x, children: x.children.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const add = () => {
    const c = newChild();
    setData((x) => ({ ...x, children: [...x.children, c] }));
    requestAnimationFrame(() => document.getElementById(`f-name-${c.id}`)?.focus());
  };
  const remove = (c: LetterChild) => {
    setUndo({ label: firstName(c.name) || "the child", before: d.children });
    setData((x) => ({ ...x, children: x.children.filter((k) => k.id !== c.id) }));
  };
  return (
    <div className="stack">
      <ul className="children">
        {d.children.map((c, i) => (
          <li key={c.id} className="child-row">
            <Field id={`f-name-${c.id}`} label={fields.includes("dob") ? "Child’s full legal name" : "Child’s name"} error={form.errorFor(`name-${c.id}`)}>
              {(aria) => (
                <input
                  {...aria}
                  maxLength={LIMITS.name}
                  autoComplete="off"
                  value={c.name}
                  onChange={(e) => update(c.id, { name: e.target.value })}
                  onBlur={() => form.touch(`name-${c.id}`)}
                />
              )}
            </Field>
            {fields.includes("dob") && (
              <Field id={`f-dob-${c.id}`} label="Date of birth" error={form.errorFor(`dob-${c.id}`)}>
                {(aria) => (
                  <input {...aria} type="date" value={c.dob} onChange={(e) => update(c.id, { dob: e.target.value })} onBlur={() => form.touch(`dob-${c.id}`)} />
                )}
              </Field>
            )}
            {fields.includes("age") && (
              <Field id={`f-age-${c.id}`} label="Age" error={form.errorFor(`age-${c.id}`)}>
                {(aria) => (
                  <input
                    {...aria}
                    inputMode="numeric"
                    maxLength={2}
                    value={c.age}
                    onChange={(e) => update(c.id, { age: e.target.value.replace(/[^\d]/g, "") })}
                    onBlur={() => form.touch(`age-${c.id}`)}
                  />
                )}
              </Field>
            )}
            {fields.includes("grade") && (
              <Field id={`f-grade-${c.id}`} label="Grade" error={form.errorFor(`grade-${c.id}`)}>
                {(aria) => (
                  <input
                    {...aria}
                    maxLength={12}
                    placeholder="e.g. 4"
                    value={c.grade}
                    onChange={(e) => update(c.id, { grade: e.target.value })}
                    onBlur={() => form.touch(`grade-${c.id}`)}
                  />
                )}
              </Field>
            )}
            {d.children.length > 1 && (
              <button type="button" className="btn quiet remove" onClick={() => remove(c)} aria-label={`Remove ${firstName(c.name) || `child ${i + 1}`}`}>
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="row">
        <button type="button" className="btn" onClick={add} disabled={d.children.length >= MAX_CHILDREN}>
          Add another child
        </button>
        <p className="meta">One letter can list all your children.</p>
      </div>
      {undo && (
        <p className="note" role="status">
          Removed {undo.label}.{" "}
          <button
            type="button"
            className="link"
            onClick={() => {
              const before = undo.before;
              setData((x) => ({ ...x, children: before }));
              setUndo(null);
            }}
          >
            Undo
          </button>
        </p>
      )}
    </div>
  );
}

export function DetailsStep({
  data: d,
  rule,
  notice,
  set,
  form,
}: {
  data: LetterData;
  rule?: StateRule;
  notice: NoticeSpec | null;
  set: (p: Partial<LetterData>) => void;
  form: Form;
}) {
  if (!rule) return <p className="empty">Pick your state first: it decides who the letter goes to.</p>;
  const extras: string[] = notice ? notice.extras : ["start"];
  return (
    <div className="grid">
      <Field
        id="f-org"
        label={notice ? notice.orgLabel : "School your child is leaving"}
        hint={notice ? notice.orgHint : "The school’s full name."}
        error={form.errorFor("org")}
      >
        {(aria) => <input {...aria} maxLength={LIMITS.school} value={d.org} onChange={(e) => set({ org: e.target.value })} onBlur={() => form.touch("org")} />}
      </Field>
      <Field id="f-recipientName" label={notice ? "Name of the person it goes to" : "Principal’s name"} optional hint="Leave it blank if you don’t know it.">
        {(aria) => <input {...aria} maxLength={LIMITS.name} value={d.recipientName} onChange={(e) => set({ recipientName: e.target.value })} />}
      </Field>
      <Field id="f-recipientAddress" label="Their address" optional wide>
        {(aria) => (
          <textarea {...aria} maxLength={LIMITS.address} rows={2} value={d.recipientAddress} onChange={(e) => set({ recipientAddress: e.target.value })} />
        )}
      </Field>
      {extras.includes("year") && (
        <Field id="f-schoolYear" label="School year" error={form.errorFor("schoolYear")}>
          {(aria) => (
            <input
              {...aria}
              maxLength={LIMITS.schoolYear}
              placeholder="e.g. 2026–27"
              value={d.schoolYear}
              onChange={(e) => set({ schoolYear: e.target.value })}
              onBlur={() => form.touch("schoolYear")}
            />
          )}
        </Field>
      )}
      {extras.includes("start") && (
        <Field id="f-start" label={notice ? "Date you start homeschooling" : "First day your child is homeschooled"} error={form.errorFor("start")}>
          {(aria) => <input {...aria} type="date" value={d.start} onChange={(e) => set({ start: e.target.value })} onBlur={() => form.touch("start")} />}
        </Field>
      )}
      {extras.includes("hours") && (
        <Field id="f-hours" label="Hours of attendance" hint="For example: 172 days averaging 4 hours a day." error={form.errorFor("hours")}>
          {(aria) => (
            <input {...aria} maxLength={LIMITS.line} value={d.hours} onChange={(e) => set({ hours: e.target.value })} onBlur={() => form.touch("hours")} />
          )}
        </Field>
      )}
      {extras.includes("lastSchool") && (
        <Field
          id="f-lastSchool"
          label="School attended or last attended"
          hint="If your child never enrolled, your resident school district."
          error={form.errorFor("lastSchool")}
        >
          {(aria) => (
            <input
              {...aria}
              maxLength={LIMITS.school}
              value={d.lastSchool}
              onChange={(e) => set({ lastSchool: e.target.value })}
              onBlur={() => form.touch("lastSchool")}
            />
          )}
        </Field>
      )}
      {extras.includes("subjects") && (
        <Field id="f-subjects" label="Subjects for the coming year" hint="A list is all the law asks for." error={form.errorFor("subjects")} wide>
          {(aria) => (
            <textarea
              {...aria}
              maxLength={400}
              rows={2}
              placeholder="e.g. Reading, writing, mathematics, science, history"
              value={d.subjects}
              onChange={(e) => set({ subjects: e.target.value })}
              onBlur={() => form.touch("subjects")}
            />
          )}
        </Field>
      )}
      {!notice && rule.filing && (
        <label className="check wide">
          <input type="checkbox" checked={d.filed} onChange={(e) => set({ filed: e.target.checked })} />
          <span>
            <span className="strong">I’ve already filed with the state or district</span>
            <span className="hint">Adds: “I have filed {rule.filing}.”</span>
          </span>
        </label>
      )}
    </div>
  );
}

export function SignStep({
  data: d,
  phoneRequired,
  set,
  form,
}: {
  data: LetterData;
  phoneRequired: boolean;
  set: (p: Partial<LetterData>) => void;
  form: Form;
}) {
  return (
    <div className="grid">
      <Field id="f-parentName" label="Your name" error={form.errorFor("parentName")}>
        {(aria) => (
          <input
            {...aria}
            maxLength={LIMITS.name}
            autoComplete="name"
            value={d.parentName}
            onChange={(e) => set({ parentName: e.target.value })}
            onBlur={() => form.touch("parentName")}
          />
        )}
      </Field>
      <Field id="f-signDate" label="Date" optional hint="Leave it blank to date it when you sign.">
        {(aria) => <input {...aria} type="date" value={d.signDate} onChange={(e) => set({ signDate: e.target.value })} />}
      </Field>
      <Field id="f-address" label="Your address" wide error={form.errorFor("address")}>
        {(aria) => (
          <textarea
            {...aria}
            maxLength={LIMITS.address}
            rows={2}
            autoComplete="street-address"
            value={d.address}
            onChange={(e) => set({ address: e.target.value })}
            onBlur={() => form.touch("address")}
          />
        )}
      </Field>
      <Field id="f-phone" label="Phone" optional={!phoneRequired} error={form.errorFor("phone")}>
        {(aria) => (
          <input
            {...aria}
            maxLength={LIMITS.phone}
            autoComplete="tel"
            inputMode="tel"
            value={d.phone}
            onChange={(e) => set({ phone: e.target.value })}
            onBlur={() => form.touch("phone")}
          />
        )}
      </Field>
      <p className="meta wide">You sign it by hand after printing.</p>
    </div>
  );
}
