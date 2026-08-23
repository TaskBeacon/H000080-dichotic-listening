# Web-Port QA Record

Date: 2026-08-23

## Static and build checks

- `npm run typecheck`: PASS
- `npx vitest run tests/unit/authoring-guard.test.ts`: PASS (5/5)
- Focused run-trial/scoring validation: PASS (3/3)
- `npm run build:site`: PASS
- H/T condition inventory: 36 / 36
- H/T WAV SHA-256 mismatches: 0
- Web WAV metadata: 2 channels, 44,100 Hz, 17,640 frames (400 ms), all 36 files

## Visual browser audit

The first production-preview pass exposed that the web renderer interprets `wrapWidth` as CSS pixels. Canonical PsychoPy widths therefore made the response prompt wrap vertically and overlap the center response option. H000080 was repaired with web-only pixel widths; no content, timing, positions, font heights, key mappings, or task logic changed.

The repaired response screen passed visual inspection:

- prompt is horizontal and fully readable;
- B/D/G and P/T/K remain in a clear 3 × 2 grid;
- no overlap, clipping, or incorrect stimulus is present;
- headphone listening marker and completion summary render correctly.

## Full production-preview run

- Reduced rows: 36
- Raw stage rows: 110 (instruction + 36 × 3 trial stages + completion)
- Unique condition IDs: 36
- Homonym rows: 6
- Responded rows: 22
- Timeout rows: 14
- Valid outcomes: 7
- Intrusion outcomes: 15
- Required reduced fields: all present
- Browser console warnings/errors: none
- Completion panel and JSON/CSV/raw download controls: present

Verdict: PASS. H000080 is aligned with the stable T000080 canonical task and is ready to publish.
