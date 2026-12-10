let counter = 0;
/** A short id that is unique in this browser session. */
export function uid(prefix = "c"): string {
  counter += 1;
  return `${prefix}${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

import { getState } from "../data/states";
import type { LetterChild, LetterData } from "./types";

// localStorage only: one versioned key, saved on every change. Nothing is sent anywhere.
export const STORAGE_KEY = "homeschool-letter-of-intent.v1";
export const DEFAULT_YEAR = "2026–27";
export const MAX_CHILDREN = 6;

export const newChild = (id = uid("k")): LetterChild => ({ id, name: "", dob: "", age: "", grade: "" });

export function emptyData(): LetterData {
  // Static ids: emptyData() runs during prerender.
  return {
    state: "",
    kind: "notice",
    children: [newChild("k0")],
    recipientName: "",
    org: "",
    recipientAddress: "",
    schoolYear: DEFAULT_YEAR,
    start: "",
    hours: "",
    lastSchool: "",
    subjects: "",
    filed: false,
    parentName: "",
    address: "",
    phone: "",
    signDate: "",
  };
}

/** Picking a state: its own notice when a letter is what it asks for, the withdrawal letter otherwise. */
export function withState(d: LetterData, slug: string): LetterData {
  const rule = getState(slug);
  return { ...d, state: rule ? slug : "", kind: rule?.notice ? "notice" : "school", org: d.state === slug ? d.org : "", filed: false };
}

export const hasContent = (d: LetterData): boolean => Boolean(d.state || d.parentName.trim() || d.children.some((c) => c.name.trim()));

export function load(): LetterData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { v?: number; data?: Partial<LetterData> };
    if (parsed?.v !== 1 || !parsed.data) return null;
    const base = emptyData();
    const d = parsed.data;
    const children = Array.isArray(d.children) && d.children.length ? d.children.slice(0, MAX_CHILDREN).map((c) => ({ ...newChild(), ...c })) : base.children;
    const state = typeof d.state === "string" && getState(d.state) ? d.state : "";
    const kind = d.kind === "school" || !getState(state)?.notice ? "school" : "notice";
    return { ...base, ...d, state, kind: state ? kind : "notice", children };
  } catch {
    return null;
  }
}

export function save(data: LetterData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, data }));
  } catch {
    /* storage full or blocked: the tool still works for this visit */
  }
}

export function clear(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
