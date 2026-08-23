# T000080 → H000080 Transfer Node

## Source of truth

- Canonical task: `T000080-dichotic-listening`
- Derived web task: `H000080-dichotic-listening`
- Port date: 2026-08-23
- Shared runtime: `psyflow-web`

## Alignment matrix

| Contract | Canonical Python | Browser TypeScript | Status |
|---|---|---|---|
| IDs | `T000080` | `H000080` | Aligned |
| Slug | `dichotic-listening` | `dichotic-listening` | Aligned |
| Conditions | All 36 ordered pairs from `ba/da/ga/pa/ta/ka` | Same 36 labels copied from canonical config | Aligned |
| Trial count | 1 block × 36 | 1 block × 36 | Aligned |
| Order | Seeded random order | Seeded random order (`80080`) | Aligned semantically |
| Stage order | fixation → dichotic audio → report | Same | Aligned |
| Timing | 0.5 s → 0.4 s → 3.1 s | Same | Aligned |
| Audio | 36 synchronized stereo PCM WAV pairs | Byte-identical copied WAV assets | Aligned |
| Response | B/D/G/P/T/K, one response, fixed report window | Same | Aligned |
| Feedback | None | None | Aligned |
| Homonyms | Presented; excluded from ear-specific LI | Same | Aligned |
| Outcome | timeout / valid / intrusion | Same | Aligned |
| Laterality index | `100 × (RE − LE) / (RE + LE)` | Same | Aligned |
| Export meaning | Pair factors, response, ear classification, outcome | Same reduced-row meanings | Aligned |

The browser port uses the shared `BlockUnit`, `StimBank`, `TrialBuilder`, `set_trial_context`, and `mountTaskApp` seams. The generated web folder remains derived output; changes to task logic must begin in the matching `T000080-*` folder.

The web-only text `wrapWidth` values use CSS-pixel widths because the current shared renderer interprets that field in pixels; this display adaptation does not alter the canonical stimulus content, positions, font heights, timing, or response mapping.

## Validation record

The release validation covers TypeScript compilation, shared-runner build, exact condition and asset inventories, unit-level hit/intrusion/timeout scoring, fixed stage timing, stereo WAV channel metadata, browser load, browser response capture, completion, and reduced-row export. The completed evidence is recorded in `references/web_qa.md`.
