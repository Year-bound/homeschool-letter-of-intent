import { afterEach, beforeEach, expect, test } from "vitest";
import { clear, load, MAX_CHILDREN, save, STORAGE_KEY } from "../src/lib/store";
import { exampleLetter } from "./example";

const mem = new Map<string, string>();
beforeEach(() => {
  mem.clear();
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
      removeItem: (k: string) => void mem.delete(k),
    },
  };
});
afterEach(() => delete (globalThis as { window?: unknown }).window);

test("saves and loads the letter in this browser, and clears it", () => {
  const d = exampleLetter("florida");
  save(d);
  expect(load()).toEqual(d);
  clear();
  expect(load()).toBeNull();
});

test("ignores broken or foreign data, drops an unknown state, caps the children", () => {
  mem.set(STORAGE_KEY, "{not json");
  expect(load()).toBeNull();
  mem.set(STORAGE_KEY, JSON.stringify({ v: 2, data: {} }));
  expect(load()).toBeNull();
  const kids = Array.from({ length: 9 }, (_, i) => ({ id: `k${i}`, name: `Example ${i}` }));
  mem.set(STORAGE_KEY, JSON.stringify({ v: 1, data: { state: "atlantis", kind: "notice", children: kids } }));
  const d = load()!;
  expect(d.state).toBe("");
  expect(d.children).toHaveLength(MAX_CHILDREN);
  mem.set(STORAGE_KEY, JSON.stringify({ v: 1, data: { state: "texas", kind: "notice" } }));
  expect(load()!.kind).toBe("school");
});
