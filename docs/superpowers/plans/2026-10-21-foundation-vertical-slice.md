# LevelField Foundation and First Vertical Slice: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A running slice of the product: the existing physics simulation produces a synthetic 40-transformer division, an API serves it, and a soft-styled, English/Hindi/Marathi web app shows a Fleet screen and a Transformer detail screen where every number carries a data-mode chip and provenance.

**Architecture:** npm-workspaces TypeScript monorepo (`packages/contracts` Zod schemas, `packages/core` pure functions, `apps/web` React) plus a small Python FastAPI service (`apps/api`) and the existing Python simulation (`simulation/`). Python writes a fleet fixture (`data/fleet_seed.json`); TypeScript parses it with the same contracts that the web app uses; Python never recomputes anything TypeScript derives (bands, verdicts, treatments live only in `core`).

**Tech Stack:** TypeScript 5 (strict), React 18.3, Vite 5.4, Vitest 2.1 with Testing Library and jsdom, Zod, i18next and react-i18next, Python 3.11, NumPy, FastAPI, pytest, GitHub Actions. Versions are the ones already proven in the sibling Vayu Labs repo (Node 22, Vite 5.4, Vitest 2.1); pin exact versions in the lockfiles.

**Spec:** `docs/10_app_design.md` (features F1-F25, roles, honesty rules), `docs/11_screen_specs.md` (screens E1, E2 and shared components), `docs/12_style_languages_assistant.md` (soft style, languages). Evidence behind the numbers: `docs/04_simulation_report.md` (hours sensitivity table), `docs/09_prototype_app_research_and_design.md`.

**Branch:** work on `feat/foundation-slice`; open a pull request into `main` at the end. The repo is private: `github.com/aniket-3001/levelfield`.

## Global Constraints

- Every displayed number is shown with a **mode chip** and provenance. Modes: `simulated`, `rig`, `imported`, `field`. Labels in English: Simulated, Rig-measured, Imported, Field. `field` exists in the schema and stays empty until a pilot.
- **Load bands** by peak load as a share of transformer rating (K), lower bound inclusive: `light` K < 0.7; `healthy` 0.7 <= K < 0.9; `busy` 0.9 <= K < 1.0; `overloaded` 1.0 <= K < 1.2; `severe` K >= 1.2. Status is always shown with a **word**, never colour alone.
- **Treatment rules (proposals tied to the hours-sensitivity table; tunable):** slack ratio = 1 - meanHoursPerDay / windowHours. K < 0.9 -> `leave`. 0.9 <= K < 1.0 -> `schedule` if slack >= 0.40, else `leave`. K >= 1.0 -> `schedule` if slack >= 0.40; `both` if 0.25 <= slack < 0.40; `swap` if slack < 0.25. Reference rows (window 8 h): 4.0 h -> 0.5, 5.6 h -> 0.30, 6.5 h -> 0.1875, 7.0 h -> 0.125.
- Simulation numbers must not change: existing `simulation/results_*.json` values are the golden reference. New simulation output is additive only.
- Contrast: text on every surface and tint must reach WCAG **4.5:1**, light and dark, measured by a test. Touch targets at least `2.75rem` (44 pt). Respect `prefers-reduced-motion`, `prefers-color-scheme`, and a data-saver setting that removes blur and grain.
- Languages: **English, Hindi, Marathi** first. Digits stay Latin (0-9) in every language. Hindi and Marathi copy is a draft until a native speaker reviews it; keep that visible in `apps/web/src/i18n/locales/REVIEW.md`.
- Honesty conditions travel with the data: the fleet note must be displayed on the Fleet screen, and the 58%-to-16% result is never stated without "about 4 pump-hours a day".
- No real farmer data. All names are synthetic. No secrets in the repository (`.env*` is ignored).
- Node >= 22, Python 3.11, TypeScript `strict: true`, Prettier and ESLint clean.

## Review Focus

Inputs and conditions the spec implies but does not state; each has a test in the task that owns the code.

1. **Band boundaries:** K exactly 0.7, 0.9, 1.0, 1.2 belongs to the upper band (Task 3).
2. **Transformer with no pumps or zero hours:** no NaN, no crash; shows Light, Leave, Flat (Task 3).
3. **Stale or missing reading:** a `rig` or `imported` reading older than 24 h gives "Not sure" with a reason and never a green status; `simulated` data is never stale; NaN peak gives "Not sure" (Task 3).
4. **Unknown or corrupted saved language:** falls back to English without crashing (Task 8).
5. **Fleet data file missing or corrupt:** API answers 503 with a plain message, and the web app shows an error card saying what to do, not a blank page or stack trace (Tasks 6 and 10).

---

## File Structure

```
package.json, tsconfig.base.json, eslint.config.js, .prettierrc.json, vitest.config.ts, pytest.ini
.github/workflows/ci.yml
packages/contracts/   src/{mode,fleet,index}.ts + tests        (Zod schemas, no logic)
packages/core/        src/{series,bands,slack,verdict,provenance,fleet,index}.ts + tests  (pure functions)
simulation/           levelfield_sim.py (additive K_win), export_fleet.py, requirements.txt, tests/
data/fleet_seed.json  generated fixture, committed
apps/api/             levelfield_api/{main,store}.py, requirements*.txt, tests/
apps/web/             src/{design,i18n,components,screens,api}/..., index.html, vite.config.ts
docs/superpowers/plans/   this file
```

---

### Task 1: Workspace tooling, CI, and the Mode/Provenance contracts

**Files:**
- Create: `package.json`, `tsconfig.base.json`, `eslint.config.js`, `.prettierrc.json`, `vitest.config.ts`, `pytest.ini`, `simulation/requirements.txt` (`numpy`), `.github/workflows/ci.yml`
- Create: `packages/contracts/package.json` (name `@levelfield/contracts`, `type: module`, `main: src/index.ts`), `packages/contracts/tsconfig.json`, `packages/contracts/src/mode.ts`, `packages/contracts/src/index.ts`
- Test: `packages/contracts/src/mode.test.ts`

**Interfaces:**
- Produces: `Mode` (z.enum of `'simulated' | 'rig' | 'imported' | 'field'`), `Provenance` (z.object: `mode: Mode`, `source: string` non-empty, `observedAt: ISO datetime string`, `fetchedAt: ISO datetime string`), and inferred types `Mode`, `Provenance`, both exported from `@levelfield/contracts`.
- Root scripts: `lint`, `typecheck` (runs every workspace's), `test` (vitest run), `format:check`. `pytest.ini` sets `testpaths = simulation/tests apps/api/tests` and `pythonpath = simulation apps/api`.

- [ ] **Step 1: Write the failing test** in `mode.test.ts`: `Mode.parse` accepts each of the four values; `Mode.safeParse('live').success` is `false`; `Provenance.parse({ mode: 'simulated', source: 'simulation seed 7', observedAt: '2026-10-21T08:00:00Z', fetchedAt: '2026-10-21T08:05:00Z' })` succeeds; the same with `observedAt: 'yesterday'` fails; the same with `source: ''` fails; `mode: 'field'` is accepted.
- [ ] **Step 2: Run** `npx vitest run packages/contracts` — Expected: FAIL (modules do not exist).
- [ ] **Step 3: Implement** the workspace files above and `mode.ts`. CI workflow: job `node` (setup-node 22; `npm ci`; `npm run lint`; `npm run typecheck`; `npm test`) and job `python` (setup-python 3.11; install `simulation/requirements.txt` and, once they exist, `apps/api/requirements-dev.txt`; `python -m pytest`). Run `npm install` to create and commit `package-lock.json`.
- [ ] **Step 4: Run** `npm run lint && npm run typecheck && npx vitest run` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: workspace tooling, CI and Mode/Provenance contracts`; push the branch; confirm the CI run is green with `gh run watch` (the `python` job may report "no tests collected" until Task 4: configure pytest with `--no-header` and treat exit code 5 as success in CI only, noted in a comment, removed in Task 4).

### Task 2: Fleet contracts

**Files:**
- Create: `packages/contracts/src/fleet.ts`; Modify: `packages/contracts/src/index.ts`
- Test: `packages/contracts/src/fleet.test.ts`

**Interfaces:**
- Consumes: `Mode`, `Provenance` from Task 1.
- Produces (all z schemas plus inferred types): `Band` (`'light'|'healthy'|'busy'|'overloaded'|'severe'`), `Treatment` (`'schedule'|'swap'|'both'|'leave'`), `VerdictKind` (`'flat'|'spiky'|'overloaded'|'not_sure'`), `ReasonCode` (`'no_reading'|'stale_data'|'above_rating'|'near_rating'|'even_load'`), `Pump` `{ id: string; hp: number; distanceM: number; starter: 'auto'|'gsm'|'manual'; declaredHours: number }`, `Scenario` `{ K: number[]; startStep: number[]; durationSteps: number[] }` (K is load per unit of rating, one value per step), `Transformer` `{ id: string; name: string; village: string; ratingKva: number; metered: boolean; pumps: Pump[]; meanHoursPerDay: number; before: Scenario; after: Scenario; provenance: Provenance }`, `Fleet` `{ division: string; windowHours: number; stepMinutes: number; complianceAssumed: number; note: string; provenance: Provenance; transformers: Transformer[] }`.
- `Fleet` has a refinement: for every transformer and both scenarios, `K.length === windowHours * 60 / stepMinutes`, and `startStep.length === durationSteps.length === pumps.length`.

- [ ] **Step 1: Write failing tests** in `fleet.test.ts`: a hand-built minimal valid fleet (1 transformer, 2 pumps, `windowHours: 1`, `stepMinutes: 30`, K of length 2) parses; K of the wrong length fails with the path in the error; `startStep` shorter than `pumps` fails; `starter: 'diesel'` fails; `complianceAssumed: 1.5` fails (must be within 0 to 1).
- [ ] **Step 2: Run** `npx vitest run packages/contracts` — Expected: FAIL.
- [ ] **Step 3: Implement** the schemas with the refinement; export from `index.ts`.
- [ ] **Step 4: Run** the same command — Expected: PASS.
- [ ] **Step 5: Commit** `feat(contracts): fleet, transformer and scenario schemas`.

### Task 3: Core pure functions

**Files:**
- Create: `packages/core/package.json` (name `@levelfield/core`, depends on `@levelfield/contracts`), `packages/core/tsconfig.json`, `packages/core/src/{series,bands,slack,verdict,provenance,fleet,index}.ts`
- Test: one `*.test.ts` beside each source file

**Interfaces:**
- Consumes: types from `@levelfield/contracts`.
- Produces:
  - `series.ts`: `peakK(s: Scenario): number` (0 for empty K), `hoursOver(s: Scenario, stepMinutes: number): number` (hours with K > 1.0).
  - `bands.ts`: `loadBand(k: number): Band` per the Global Constraints thresholds; NaN returns `'light'` is **not** allowed, so `loadBand` throws `RangeError` on non-finite input (callers check first).
  - `slack.ts`: `meanDeclaredHours(pumps: Pump[]): number` (0 for none); `slackRatio(meanHours: number, windowHours: number): number` (returns 0 when `windowHours <= 0` or inputs are non-finite); `treatmentFor(input: { peakK: number; slack: number }): Treatment` per the rules above.
  - `provenance.ts`: `ageMinutes(p: Provenance, now: Date): number` (minutes since `observedAt`, never negative); `isStale(p: Provenance, now: Date, maxAgeMinutes = 1440): boolean` (always `false` when `p.mode === 'simulated'`); `ageParts(minutes: number): { value: number; unit: 'minute' | 'hour' | 'day' }` (under 1 minute is `{0,'minute'}`; under 60 minutes minutes; under 24 hours hours; else days; values rounded down).
  - `verdict.ts`: `verdictFor(input: { peakK: number; stale: boolean }): { kind: VerdictKind; reasons: ReasonCode[] }`: non-finite `peakK` -> `not_sure` `['no_reading']`; `stale` -> `not_sure` `['stale_data']`; `peakK >= 1.0` -> `overloaded` `['above_rating']`; `>= 0.9` -> `spiky` `['near_rating']`; else `flat` `['even_load']`.
  - `fleet.ts`: `summariseFleet(ts: Transformer[]): { total: number; overloaded: number; byTreatment: Record<Treatment, number> }` where overloaded counts transformers whose `before` peak is >= 1.0, and treatment uses `before` peak and each transformer's slack against the fleet's window (take `windowHours` as a second parameter: `summariseFleet(ts, windowHours)`).

- [ ] **Step 1: Write failing tests.** Names and assertions: `loadBand` boundary table (0.69 light, 0.7 healthy, 0.89 healthy, 0.9 busy, 0.99 busy, 1.0 overloaded, 1.19 overloaded, 1.2 severe) and a throw on `NaN` *(Review Focus 1)*; `slackRatio` rows `(4.0, 8) -> 0.5`, `(5.6, 8) -> 0.3`, `(6.5, 8) -> 0.1875`, `(7.0, 8) -> 0.125`, `(4, 0) -> 0`; `treatmentFor` table `{1.38, 0.5} -> schedule`, `{1.38, 0.30} -> both`, `{1.38, 0.40} -> schedule`, `{1.38, 0.25} -> both`, `{1.12, 0.1875} -> swap`, `{0.95, 0.5} -> schedule`, `{0.95, 0.3} -> leave`, `{0.58, 0.5} -> leave`; a transformer with `pumps: []` gives `meanDeclaredHours 0`, `peakK` of an all-zero K is 0, band `light`, treatment `leave`, verdict `flat`, no NaN anywhere *(Review Focus 2)*; `verdictFor({ peakK: NaN, stale: false })` is `not_sure/no_reading`, `stale: true` is `not_sure/stale_data` even when `peakK` is 0.3 *(Review Focus 3)*; `isStale` is `true` for a `rig` provenance 25 h old, `false` for 23 h, and `false` for a `simulated` provenance 400 days old; `ageParts(0.4)`, `(59)`, `(60)`, `(1439)`, `(1440)` give `0 minute`, `59 minute`, `1 hour`, `23 hour`, `1 day`; `summariseFleet` on three hand-built transformers returns the expected counts.
- [ ] **Step 2: Run** `npx vitest run packages/core` — Expected: FAIL.
- [ ] **Step 3: Implement** each function in its file as specified; `index.ts` re-exports all.
- [ ] **Step 4: Run** the same command plus `npm run typecheck` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(core): bands, slack, treatment, verdict, provenance and fleet summary`.

### Task 4: Additive load series from the simulation, with a golden test

**Files:**
- Modify: `simulation/levelfield_sim.py` (the dict returned by `evaluate`, currently ending at `loss_kwh=loss_kwh`)
- Create: `simulation/tests/test_golden.py`, `simulation/tests/__init__.py`
- Modify: `.github/workflows/ci.yml` (remove the exit-code-5 allowance from Task 1)

**Interfaces:**
- Consumes: `levelfield_sim.main(n_clusters: int, seed: int) -> tuple[list[dict], list[float]]`, `evaluate(c, s, h, choreo_mask, solar) -> dict`.
- Produces: a new key `K_win: list[float]` in every `evaluate` result: `K[W0:W0 + W]` rounded to 4 decimals, length 96 (8 hours at 5-minute steps). No existing key changes.

- [ ] **Step 1: Write failing tests** in `test_golden.py`. At the top, before importing the module: `os.environ.pop('HRS_SCALE', None)` and `os.environ.pop('AUTO_FRAC', None)`. Tests: `test_first_20_clusters_match_published` runs `main(n_clusters=20, seed=7)`, loads `simulation/results_base.json`, and for the first 20 `records` and each policy in `baseline, c0.3, c0.6, c0.9, c1.0` asserts every key of the *published* record equals the new value with `pytest.approx(rel=1e-9)` (this passes before the change); `test_k_win_present_and_consistent` asserts `len(rec['baseline']['K_win']) == 96` and `max(K_win) == pytest.approx(rec['baseline']['peakK'], abs=1e-4)` for every cluster and policy (this fails before the change).
- [ ] **Step 2: Run** `python -m pytest simulation/tests/test_golden.py -v` — Expected: first test PASS, second FAIL with `KeyError: 'K_win'`.
- [ ] **Step 3: Implement** the additive key in `evaluate`.
- [ ] **Step 4: Run** `python -m pytest -v` — Expected: both PASS. If the first test now fails, the change altered a number: revert and fix.
- [ ] **Step 5: Commit** `feat(sim): additive K_win load series, golden test against published results`.

### Task 5: Fleet export and committed fixture

**Files:**
- Create: `simulation/export_fleet.py`, `simulation/tests/test_export_fleet.py`, `data/fleet_seed.json`
- Create: `packages/contracts/src/fleet-seed.test.ts`, `packages/core/src/fleet-seed.test.ts`

**Interfaces:**
- Consumes: `draw_cluster`, `baseline_starts`, `choreograph`, `evaluate`, module global `HRS_SCALE`, constants `W`, `W0`, `ETA_MOTOR`, `PF_PUMP`, `HP_CHOICES` from `levelfield_sim`.
- Produces: `build_fleet(n: int = 40, seed: int = DEFAULT_SEED, mix: tuple[tuple[float, float], ...] = ((1.0, 0.5), (1.4, 0.3), (1.7, 0.2)), compliance: float = 0.6, now_iso: str = FLEET_SEED_TIME) -> dict` returning a `Fleet` (camelCase keys as in Task 2); `FLEET_SEED_TIME = '2026-10-21T00:00:00Z'`; CLI `python simulation/export_fleet.py --out data/fleet_seed.json`.
- Mapping: id `DT-{1000 + k}`; name and village from a fixed list of 20 synthetic village names, repeated with a suffix; `ratingKva = c['rating']`; per pump `hp` = the entry of `HP_CHOICES` nearest to `kva * ETA_MOTOR * PF_PUMP / 0.7457`, `distanceM = c['d'][i] * 1000`, `starter = 'auto' if c['auto'][i] else 'manual'`, `declaredHours = c['hrs'][i]`; `meanHoursPerDay` is the mean of `c['hrs']`; `before` from the baseline evaluation, `after` from the choreographed evaluation (`cm = c['comply'] < compliance`, `s = choreograph(c, ~cm, base_s, h)`), each as `{K: K_win, startStep: s, durationSteps: h}`; `metered` drawn from a separate RNG at probability 0.42 (the national share, Prayas on CEA data); a per-cluster hours scale drawn from `mix` with a separate RNG, applied by setting `levelfield_sim.HRS_SCALE` before `draw_cluster` and restored afterwards in a `finally`. Provenance and fleet `note`: mode `simulated`, source `simulation seed {seed}, {n} clusters, hours mix light/busy/heavy`, note text "Synthetic division. Pump hours are an assumed mix of light use (about 4 hours a day), busy (about 5.6) and heavy (about 6.5); scheduling gain falls steeply as use rises (docs/04_simulation_report.md)."

- [ ] **Step 1: Write failing tests.** Python: `test_build_fleet_is_deterministic` (two calls with `n=5` are equal); `test_fleet_shape` (`n=5`: five transformers; each `K` has 96 values; `len(pumps) == len(startStep) == len(durationSteps)`); `test_hrs_scale_restored` (module `HRS_SCALE` equals its pre-call value afterwards, also when a call raises); `test_after_peak_lower_on_average` (`n=40`: mean after-peak is lower than mean before-peak). TypeScript: `fleet-seed.test.ts` (contracts) reads `data/fleet_seed.json` and `Fleet.parse` succeeds with 40 transformers; `fleet-seed.test.ts` (core) asserts the seed contains at least one transformer with `before` peak >= 1.0 and at least one with peak < 0.7, and that `treatmentFor` over the fleet yields at least three distinct treatments, so the demo is not monochrome.
- [ ] **Step 2: Run** `python -m pytest simulation/tests/test_export_fleet.py` and `npx vitest run packages` — Expected: FAIL.
- [ ] **Step 3: Implement** `export_fleet.py`, run the CLI to create `data/fleet_seed.json`. If the variety test fails, try seeds 7 to 30, set `DEFAULT_SEED` to the first that passes, and record it in the commit message.
- [ ] **Step 4: Run** both test commands — Expected: PASS.
- [ ] **Step 5: Commit** `feat: fleet export from simulation and committed fixture`.

### Task 6: API service

**Files:**
- Create: `apps/api/levelfield_api/__init__.py`, `apps/api/levelfield_api/store.py`, `apps/api/levelfield_api/main.py`, `apps/api/requirements.txt` (`fastapi`, `uvicorn`), `apps/api/requirements-dev.txt` (`-r requirements.txt`, `pytest`, `httpx`), `apps/api/tests/test_api.py`

**Interfaces:**
- Produces: `create_app(fleet_path: Path | None = None) -> FastAPI` (default path: `data/fleet_seed.json` at the repository root); `app = create_app()` for uvicorn. Routes: `GET /healthz -> {"status": "ok"}` (always 200); `GET /v1/fleet -> Fleet JSON`; `GET /v1/transformers/{id} -> Transformer JSON`. Unknown id -> 404 `{"detail": "transformer not found"}`. Missing or invalid fleet file -> 503 `{"detail": "fleet data unavailable"}` on `/v1/*`, with the cause logged server-side only.

- [ ] **Step 1: Write failing tests** with `TestClient`: `/healthz` is 200 `{"status": "ok"}`; `/v1/fleet` returns 40 transformers; `/v1/transformers/DT-1000` returns that id; `/v1/transformers/NOPE` is 404 with the exact body; a `fleet_path` that does not exist gives 503 with the exact body on both `/v1/*` routes while `/healthz` stays 200; a file containing `{not json` gives the same 503 *(Review Focus 5)*; the 503 body never contains a path or the word "Traceback".
- [ ] **Step 2: Run** `python -m pytest apps/api -v` — Expected: FAIL.
- [ ] **Step 3: Implement** `store.py` (`load_fleet(path) -> dict`, raising a module-level `FleetUnavailable`) and `main.py` with an exception handler mapping it to 503. Add `apps/api/requirements-dev.txt` to the CI `python` job.
- [ ] **Step 4: Run** `python -m pytest -v` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(api): fleet and transformer endpoints with honest 503s`.

### Task 7: Web scaffold, soft tokens, and the contrast test

**Files:**
- Create: `apps/web/package.json` (name `@levelfield/web`; depends on `@levelfield/contracts`, `@levelfield/core`), `apps/web/{tsconfig.json,index.html,vite.config.ts}`, `apps/web/src/main.tsx`, `apps/web/src/design/{palette.ts,contrast.ts,tokens.css}`
- Test: `apps/web/src/design/contrast.test.ts`

**Interfaces:**
- Produces: `contrastRatio(fg: string, bg: string): number` (WCAG relative-luminance ratio, hex inputs `#rrggbb`); `LIGHT` and `DARK` palette objects `{ paper, card, ink, ink2, accent, accentInk, accentSoft, band: Record<Band, { bg: string; ink: string }> }`; `generateTokensCss(): string`; `vite.config.ts` proxies `/v1` and `/healthz` to `http://127.0.0.1:8000`.
- Fixed light values (measured: all pass 4.5:1): `paper #f5f1ea`, `card #ffffff`, `ink #23302b`, `ink2 #5d6b64`, `accent #3f7d6e` (white text on it is 4.81), `accentInk #2f6b5d` (5.04 on `accentSoft #dcebe5`; the earlier `#3f7d6e` on that tint measured 3.90 and fails), bands: `severe {bg #f1c8cc, ink #8a2433}`, `overloaded {bg #f7d3c2, ink #8a3b1b}`, `busy {bg #f4e1b9, ink #7a5a14}`, `light {bg #d7e6d1, ink #35603a}`. `healthy` (a yellow-green tint between sage and sand) and the whole `DARK` palette (deep green-grey surfaces, same tints dimmed, not an inversion) are the implementer's choice, bound only by the test.
- `tokens.css` also defines `--tap-target: 2.75rem`, `--radius-card: 1.5rem`, a `prefers-reduced-motion` block that disables animation and transition, and `[data-saver="on"]` setting `--blur: 0px` and `--grain-opacity: 0`.

- [ ] **Step 1: Write failing tests.** `contrastRatio('#000000', '#ffffff')` is within 0.05 of 21; `contrastRatio('#777777', '#ffffff')` is within 0.02 of 4.48; for both `LIGHT` and `DARK`, every pair `ink/paper`, `ink2/paper`, `ink2/card`, `accentInk/accentSoft`, `accentInk/paper`, and each band's `ink/bg` is >= 4.5, and `#ffffff` on `accent` is >= 4.5 for light; the committed `tokens.css` equals `generateTokensCss()`; `tokens.css` contains `--tap-target: 2.75rem`, `prefers-reduced-motion` and `data-saver`.
- [ ] **Step 2: Run** `npx vitest run apps/web` — Expected: FAIL.
- [ ] **Step 3: Implement** the files; write `tokens.css` from the generator with a `npm run tokens -w @levelfield/web` script.
- [ ] **Step 4: Run** `npx vitest run apps/web && npm run typecheck && npm run build -w @levelfield/web` — Expected: PASS and a built `dist/`.
- [ ] **Step 5: Commit** `feat(web): scaffold, soft design tokens and measured contrast`.

### Task 8: Internationalisation (English, Hindi, Marathi)

**Files:**
- Create: `apps/web/src/i18n/{index.ts}`, `apps/web/src/i18n/locales/{en,hi,mr}.json`, `apps/web/src/i18n/locales/REVIEW.md`
- Test: `apps/web/src/i18n/i18n.test.ts`

**Interfaces:**
- Produces: `SUPPORTED_LANGUAGES = ['en', 'hi', 'mr'] as const`, `type Lang`; `initI18n(storage?: Pick<Storage, 'getItem' | 'setItem'>): i18n` (reads key `lf.lang`; any value not in `SUPPORTED_LANGUAGES`, or a throwing `getItem`, gives `'en'`); `setLanguage(lang: Lang): void` (changes language and persists to `lf.lang`).
- Keys (dot paths): `app.name`; `nav.{fleet,plan,prove,ask,me,soon}`; `band.{light,healthy,busy,overloaded,severe}`; `mode.{simulated,rig,imported,field}`; `treatment.{schedule,swap,both,leave}`; `verdict.{flat,spiky,overloaded,not_sure}`; `reason.{no_reading,stale_data,above_rating,near_rating,even_load}`; `view.{before,after}`; `statsForNerds`; `tile.ofRating`; `card.pumps` (plural); `age.{justNow,minute,hour,day}` (plural, `{{count}}`); `fleet.headline` (interpolates `overloaded`, `total`, `schedule`, `swap`), `fleet.empty.{title,next}`; `error.{title,next}`; `lang.{en,hi,mr}` (each language written in its own script).
- Draft labels (Hindi / Marathi), to be reviewed: fleet `ट्रांसफॉर्मर / ट्रान्सफॉर्मर`; plan `योजना / योजना`; prove `प्रमाण / पुरावा`; ask `पूछें / विचारा`; me `मैं / मी`; light `हल्का / हलका`; healthy `ठीक / ठीक`; busy `व्यस्त / व्यस्त`; overloaded `ओवरलोड / ओव्हरलोड`; severe `गंभीर / गंभीर`; simulated `सिमुलेटेड / सिम्युलेटेड`; rig `रिग से मापा / रिगवरून मोजले`; imported `आयात किया / आयात केलेले`; field `फील्ड / फील्ड`; schedule `समय-सारणी / वेळापत्रक`; swap `पंप बदलें / पंप बदला`; both `दोनों / दोन्ही`; leave `छोड़ें / सोडा`; before `पहले / आधी`; after `स्लॉट के बाद / स्लॉटनंतर`. The sentence-level keys (headline, errors, reasons, empty state) are written by the implementer, each stating what happened and what to do, with numbers only as interpolation.

- [ ] **Step 1: Write failing tests.** Flattened key sets of `en`, `hi`, `mr` are identical; every `hi` and `mr` value contains a Devanagari character `[ऀ-ॿ]` except keys `app.name` and `lang.en`; no value in any language contains a Devanagari digit `[०-९]`; `initI18n` with storage value `'xx'` yields `'en'`, with a storage whose `getItem` throws yields `'en'`, with `'mr'` yields `'mr'` *(Review Focus 4)*; `setLanguage('hi')` writes `lf.lang = 'hi'`; `t('age.minute', { count: 5 })` contains `5` in all three languages and `t('age.minute', { count: 1 })` differs from the count-5 form in English.
- [ ] **Step 2: Run** `npx vitest run apps/web/src/i18n` — Expected: FAIL.
- [ ] **Step 3: Implement** with i18next and react-i18next; write all three locale files; write `REVIEW.md` listing that Hindi and Marathi are drafts awaiting native review and that reviewers should check every key.
- [ ] **Step 4: Run** the same command — Expected: PASS.
- [ ] **Step 5: Commit** `feat(web): English, Hindi, Marathi interface strings (Hindi and Marathi are drafts)`.

### Task 9: Shared components

**Files:**
- Create: `apps/web/src/components/{ModeChip,ProvenanceChip,TreatmentChip,TransformerCard,StatusTile,LoadStrip}.tsx`, `apps/web/src/components/components.css`
- Test: `apps/web/src/components/components.test.tsx` (use `// @vitest-environment jsdom`)

**Interfaces:**
- Consumes: `Mode`, `Provenance`, `Transformer`, `Scenario`, `Treatment` (contracts); `loadBand`, `peakK`, `treatmentFor`, `slackRatio`, `ageMinutes`, `ageParts`, `verdictFor`, `isStale` (core); `t` from Task 8; `LIGHT` from Task 7.
- Produces (props):
  - `ModeChip({ mode: Mode })`: outlined chip, text from `mode.<mode>`, attribute `data-mode={mode}`.
  - `ProvenanceChip({ prov: Provenance; now?: Date })`: `"{source} · {age}"` plus a `ModeChip`.
  - `TreatmentChip({ treatment: Treatment })`: text from `treatment.<treatment>`.
  - `TransformerCard({ t: Transformer; windowHours: number; now?: Date; onOpen: () => void })`: a `<button>` with: name and village, rating and pump count, the before-peak as a large percentage tinted by `LIGHT.band[loadBand(peak)]`, the band word, a `TreatmentChip`, a `ModeChip`, and a small `<svg>` sparkline of `before.K`; `aria-label` reads name, percent, band word, treatment; the button has class `tap` (CSS `min-height: var(--tap-target)`).
  - `StatusTile({ peakK: number; provenance: Provenance; now?: Date })`: large number, `tile.ofRating`, band word, and a `ProvenanceChip`. When `isStale(provenance, now)` is true or `peakK` is not finite, it instead shows the verdict reason text (`reason.stale_data` or `reason.no_reading`), a neutral tint, and no band word and no number.
  - `LoadStrip({ scenario: Scenario; stepMinutes: number })`: an `<svg role="img">` with one `<rect>` per step coloured by band, a dashed `<line data-testid="rating-line">` at K = 1.0, and an `aria-label` stating the peak percentage and the time of the peak.

- [ ] **Step 1: Write failing tests.** Using the real `data/fleet_seed.json`: `TransformerCard` output contains an element with `data-mode="simulated"`, the localized band word, and the treatment chip text *(honesty: no number without a mode)*; `StatusTile` contains a `ProvenanceChip` and an element with `data-mode`; `LoadStrip` renders as many `rect` elements as `K.length`, has `rating-line`, and its `aria-label` contains the peak as a rounded percentage; the card's `aria-label` contains the band word (status never colour alone); switching language to `hi` changes the band word shown and does not change any digit; `components.css` contains `min-height: var(--tap-target)` and the card element has class `tap`; a transformer with `pumps: []` and all-zero `K` renders without throwing and shows the `light` band word *(Review Focus 2)*; a `rig` provenance 25 h old on `StatusTile` shows the `reason.stale_data` text instead of a green band *(Review Focus 3)*.
- [ ] **Step 2: Run** `npx vitest run apps/web/src/components` — Expected: FAIL.
- [ ] **Step 3: Implement** the components and the stylesheet (frosted cards using `--blur`, paper-grain overlay using `--grain-opacity`, large radii, floating tab bar styles reserved for Task 10).
- [ ] **Step 4: Run** the same command and `npm run typecheck` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(web): mode and provenance chips, transformer card, status tile, load strip`.

### Task 10: Fleet and Transformer screens, shell, and the running slice

**Files:**
- Create: `apps/web/src/api/client.ts`, `apps/web/src/screens/{FleetScreen,TransformerScreen}.tsx`, `apps/web/src/components/{ErrorCard,EmptyState,TabBar,LanguageSwitch}.tsx`, `apps/web/src/App.tsx`
- Modify: `apps/web/src/main.tsx`, `.github/workflows/ci.yml` (add `npm run build -w @levelfield/web`), `README.md` (a "Run the app" section)
- Test: `apps/web/src/screens/screens.test.tsx`

**Interfaces:**
- Consumes: Task 2 contracts, Task 3 core, Task 9 components.
- Produces: `fetchFleet(fetchImpl?: typeof fetch): Promise<Fleet>` and `fetchTransformer(id: string, fetchImpl?: typeof fetch): Promise<Transformer>`, both validating with the contracts and throwing `ApiError` (`message` is plain text, `status: number`); `FleetScreen({ load: () => Promise<Fleet>; onOpen: (id: string) => void })`; `TransformerScreen({ load: () => Promise<Transformer>; windowHours: number; onBack: () => void })`; `App()` holding the selected transformer id (no router) and a `TabBar` showing Fleet, Plan, Prove, Ask, Me where only Fleet is active and the others carry `aria-disabled="true"` and the `nav.soon` text as title (honest about what is not built).
- Behaviour: Fleet shows a headline built from `summariseFleet` and `fleet.headline`, four KPI-style counts (overloaded, schedule, swap, leave), the cards ranked by before-peak descending, and the fleet `note` always visible at the foot with the fleet `ProvenanceChip`. Transformer detail shows `StatusTile` for the before-peak, the verdict (`verdictFor`) with its reason text, the treatment chip with an expandable "why" (slack ratio and mean hours), a `LoadStrip`, and a Before / After slots toggle that swaps the scenario shown; the tile and verdict follow the selected scenario. Loading shows skeleton blocks; failure shows `ErrorCard` (`error.title`, `error.next`); an empty `transformers` list shows `EmptyState`.

- [ ] **Step 1: Write failing tests** with an injected `load` returning the real seed: Fleet renders one card per transformer, the headline numbers equal `summariseFleet`, the `note` text is on screen, and cards are ordered by descending before-peak; clicking a card calls `onOpen` with its id; a rejecting `load` shows `error.title` and `error.next` text and no card *(Review Focus 5)*; an empty list shows the empty state; `fetchFleet` with a stub returning 503 throws `ApiError` with `status` 503 and a message containing no stack trace text; Transformer detail defaults to the before scenario, and activating "After slots" changes the `LoadStrip` `aria-label` peak to the after-peak; `TabBar` disabled tabs have `aria-disabled="true"`, and clicking one does not call `onSelect` or change the active tab; `LanguageSwitch` changes the visible band words.
- [ ] **Step 2: Run** `npx vitest run apps/web/src/screens` — Expected: FAIL.
- [ ] **Step 3: Implement** the files above; wire `main.tsx` to `initI18n()` and `App`.
- [ ] **Step 4: Run** `npm run lint && npm run typecheck && npm test && python -m pytest && npm run build -w @levelfield/web` — Expected: everything PASS.
- [ ] **Step 5: Smoke the running slice.** Start `python -m uvicorn levelfield_api.main:app --app-dir apps/api --port 8000` and `npm run dev -w @levelfield/web`; `curl http://127.0.0.1:5173/v1/fleet` returns the fleet through the proxy; open `http://127.0.0.1:5173` and confirm Fleet and a Transformer detail render in English, Hindi and Marathi (a screenshot of each goes in `docs/mockups/slice1/`, taken with the headless-Chrome approach used for the style sample).
- [ ] **Step 6: Commit** `feat(web): fleet and transformer screens, tab bar and running slice`; push; open a pull request into `main`; confirm CI is green.

---

## Out of scope (later plans, in the suggested order)

1. **Auth, roles and profile:** Cognito sign-in (email, Google, phone), server-side role scope, admin approval, Profile.
2. **Optimiser in the browser, Planner and Simulator:** port power flow and the slot optimiser to TypeScript, golden-tested against Python; Gantt; planner dispatch with the kill switch; Slack tab.
3. **Rig:** ESP32 firmware, MQTT, fake-rig publisher, Rig live page, sensor-driven views.
4. **Farmer channels:** voice call and WhatsApp slots, My Turn card, QR status page, consent register.
5. **Assistant:** fact-gated text and voice assistant, language quality gate.
6. **Lenses and Village View:** Grid Lens, Nameplate Lens, thermal view, Village View.
7. **Prove, Money, Alerts, evidence export; coordinator PWA, register, fault log.**
8. **Android build (Capacitor) and judge pages:** tour, evidence, "not proven", reproduce.

## Self-review notes

- **Spec coverage for this slice:** F1 (slack and treatment) in Tasks 3, 5, 10; F2 and F3 (fleet and transformer detail, load tab and before/after) in Task 10; F23 (data honesty, mode chips, provenance, notes) in Tasks 1, 9, 10; soft style with measured contrast in Task 7; F25 (English, Hindi, Marathi) in Task 8. Everything else in `docs/10_app_design.md` is listed under Out of scope.
- **Not covered here and said so:** voltage, pumps (Gantt) and ageing tabs; the Rig tab; forecasts and the striped forecast bars; dark-mode QA on a real device; blur performance on cheap Android phones (untested); native review of Hindi and Marathi.
- **Consistency:** type and function names in Tasks 3, 9 and 10 match the Interfaces blocks above (`peakK`, `loadBand`, `slackRatio`, `treatmentFor`, `verdictFor`, `summariseFleet(ts, windowHours)`, `ageParts`, `isStale`).
