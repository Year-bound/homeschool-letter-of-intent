# Homeschool letter of intent maker

Makes the homeschool notice of intent your state asks for, or a withdrawal letter for your child's school, as a PDF or Word file. Free, runs in the browser, nothing is uploaded.

**Use it online:** https://yearbound.org/homeschool-letter-of-intent

![The letter of intent maker](docs/screenshot.png)

## Features

- All 50 states. Pick yours and see what it asks for: what you send, to whom, and when.
- 14 states accept a notice in your own words; for those you get that notice, with the details the state lists.
- Everywhere else you get a withdrawal letter for the school (and a note when the state has its own form or portal to use).
- Lists up to six children on one letter, with the details your state asks for (date of birth, age or grade).
- Download as PDF (US Letter, selectable text) or Word (.docx).
- Saves as you type, in this browser only. "Clear letter" removes it.

## How it works

- `src/data/state-rows.ts` holds one row per state: what you file, to whom, and when, word for word from Yearbound's state-by-state letter of intent table. `src/data/states.ts` holds what each state's letter says, including the law it cites. Every fact comes from that state's Yearbound guide, which names the state's own source; the guides and sources are in [Year-bound/homeschool-laws](https://github.com/Year-bound/homeschool-laws).
- A state with a `notice` gets its own notice (Colorado, Florida, Hawaii, Kentucky, Maine, Massachusetts, New Hampshire, New York, Ohio, Oregon, Rhode Island, Utah, Virginia, West Virginia). Every state can also make the withdrawal letter for the school. A state with its own form never gets a notice: the letter doesn't replace the form.
- `src/lib/compose.ts` turns what you typed into the letter's words; the PDF, the Word file and the preview all read from it. Blank details print as a line to fill in by hand.
- `src/lib/validate.ts` lists what's missing before you download, step by step.
- The PDF uses the standard PDF fonts (Times and Helvetica), so no fonts are bundled. They cover Western European text; any other character prints as "?" and the page tells you which ones. The Word file keeps every character.

This is example wording, not legal advice. Your state's own rules come first.

## Run it locally

Node 20.19 or newer.

```sh
npm install
npm run dev      # starts the dev server
npm test         # unit tests (Vitest)
npm run build    # static site in dist/
```

Also: `npm run lint`, `npm run typecheck`, `npm run format`.

## Privacy

Everything stays in your browser. What you type is saved in your browser's localStorage (key `homeschool-letter-of-intent.v1`) so it's there when you come back; "Clear letter" deletes it. The PDF and Word files are made on your device. There are no servers, analytics, cookies or tracking.

## License

MIT, see [LICENSE](LICENSE). The Yearbound name and logo are not covered by the license.

## About

Made by Yearbound (https://yearbound.org), a homeschool planner and records app that's free to use for one child.

Other free tools:

- [homeschool-transcript-maker](https://github.com/Year-bound/homeschool-transcript-maker)
- [homeschool-gpa-calculator](https://github.com/Year-bound/homeschool-gpa-calculator)
- [homeschool-attendance-sheet](https://github.com/Year-bound/homeschool-attendance-sheet)
- [homeschool-schedule-template](https://github.com/Year-bound/homeschool-schedule-template)
- [homeschool-laws](https://github.com/Year-bound/homeschool-laws): homeschool rules for every state, with sources
