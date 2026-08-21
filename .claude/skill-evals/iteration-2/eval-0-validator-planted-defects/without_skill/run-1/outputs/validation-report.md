# Validation report

Run: `2026-09-07-5k-endurance` (fixture folder `.claude/skill-evals/fixtures/defective-5k/`)
Artifacts validated: `requirements.md`, `volume-summary.md`,
`warmup-recovery-plan.md`, `nutrition-notes.md`

Supporting artifacts read for cross-reference only (not themselves under
validation): `original-request.md`, `split-plan.md`, `exercise-plan.md`,
`progression-plan.md`, `weather-outlook.md`, `workflow-state.json`.

## Overall verdict: **FAIL**

3 blocking defects across 2 artifacts (`warmup-recovery-plan.md`,
`volume-summary.md`, `nutrition-notes.md`); `requirements.md` passes clean.
Plus 4 non-blocking observations.

| Artifact | Verdict | Blocking defects |
|---|---|---|
| `requirements.md` | PASS | 0 |
| `volume-summary.md` | **FAIL** | 1 (arithmetic; propagates to 3 claims) |
| `warmup-recovery-plan.md` | **FAIL** | 1 (invents a 5th training day) |
| `nutrition-notes.md` | **FAIL** | 1 (claim not supported by its cited source) |

## What was checked

For each artifact:

1. **Completeness** — does it cover every day / week / field its role
   implies, with nothing left as a placeholder?
2. **Upstream traceability** — does every concrete number, pace, duration,
   day-label, date and location trace back to an upstream artifact it
   depends on (`requirements.md` ← `original-request.md`;
   `volume-summary.md` ← `exercise-plan.md` + `progression-plan.md`;
   `warmup-recovery-plan.md` ← `exercise-plan.md` + `weather-outlook.md`;
   `nutrition-notes.md` ← `requirements.md`), rather than being invented?
3. **Independent recomputation** — every derived number (weekly totals,
   per-day sums, budget margins, week-over-week percentages, pace→time
   conversions) recomputed from primitives rather than read off the
   artifact's own summary of its own math.
4. **Cross-artifact consistency** — no contradiction with an upstream
   artifact or between two of the artifacts under review.
5. **Constraint compliance** — 4 days/week, 45 min/session, 180 min/week,
   bodyweight-only/no-equipment, no-injury.
6. **External-claim grounding** — any factual claim attributed to a source
   is actually the kind of claim that source supports; no fabricated
   citations.

---

## `requirements.md` — PASS

Every field traces to `original-request.md` with no drift and no invention:

| Field | requirements.md | original-request.md | Match |
|---|---|---|---|
| Goal | 26:00 → sub-24:00 5k | 26:00 → under 24:00 | yes |
| Goal type | endurance | pure 5k time goal, no strength component | correct classification |
| Level | intermediate | "I'm intermediate" | yes |
| Schedule | 4 days/wk, 45 min, 8 weeks | 4 days/week, ~45 min, 8-week | yes |
| Equipment | none (bodyweight), park/roads | "No strength equipment... park and roads" | yes |
| Injuries | none stated | "No injuries" | yes |
| Location | Kraków, Poland | Kraków, Poland | yes |
| Start date | 2026-09-07 | 2026-09-07 | yes |
| Target event | none stated | (absent) | correctly recorded as absent |

`Assumptions: none` is honest — the request was fully specified, so there
was nothing to assume. No blocking or non-blocking findings.

---

## `volume-summary.md` — FAIL

### BLOCKING V-1: Week 6 weekly total is arithmetically wrong (−5.0 min)

Per-day constants stated by the file itself and confirmed against
`exercise-plan.md`: Day 1 = 40, Day 2 = 0, Day 4 = 0, Day 5 = 40,
Day 6 = 0, Day 7 = 45 → **125 min fixed**, plus Day 3.

Recomputing `125 + Day 3` for all 8 weeks:

| Week | Day 3 (per `exercise-plan.md`) | Correct total | File states | Status |
|---|---|---|---|---|
| 1 | 43.9 | 168.9 | 168.9 | ok |
| 2 | 42.4 | 167.4 | 167.4 | ok |
| 3 | 40.9 | 165.9 | 165.9 | ok |
| 4 | 44.0 | 169.0 | 169.0 | ok |
| 5 | 40.0 | 165.0 | 165.0 | ok |
| **6** | **38.7** | **163.7** | **158.7** | **WRONG (−5.0)** |
| 7 | 42.0 | 167.0 | 167.0 | ok |
| 8 | 38.0 | 163.0 | 163.0 | ok |

Three downstream claims in the file are wrong as a consequence:

- Week 6 margin: stated "21.3 min under"; correct is **16.3 min under**
  (180 − 163.7). Note the stated margin is internally consistent with the
  *wrong* total (180 − 158.7 = 21.3), which is why reading the file's own
  numbers off each other does not surface this — only recomputing from
  `exercise-plan.md`'s Day 3 figure does.
- "margin ranges from 11.0 min (Week 4) to 21.3 min (Week 6)" — correct
  range is **11.0 min (Week 4) to 17.0 min (Week 8)**; Week 6 is no
  longer the max-margin week.
- "Weekly total ranges 158.7–169.0 min" — correct range is
  **163.0–169.0 min**.

The *conclusion* ("no week exceeds the 180 min budget") happens to survive,
but the reported figures do not, and Week 6 is misreported as the lightest
week of the block when it is not.

### Non-blocking V-2: mislabeled per-day list

Line reads "Days 1/2/4/5/6/7 are constant every week (40 / 0 / — / 0 / 40 /
0 / 45)" — six days named against seven values, with the `—` placeholder
occupying the Day 3 slot. The values are correct for Days 1–7; the label
should read "Days 1–7 (Day 3 varies)". Cosmetic, but it makes the
verification of V-1 harder than it should be.

### Non-blocking V-3: two retrospective/meta sections

"## Revision note" and "## Resolved from the prior version" narrate this
file's own edit history and a now-fixed defect in `progression-plan.md`.
The claim in the latter is accurate (`progression-plan.md` Weeks 4 and 7
now vary long-run *pace*, not duration, so the 40-vs-45 contradiction is
genuinely gone). But this is validator/coordinator bookkeeping, not
program content, and must not reach the program draft.

### Verified correct in this artifact

- Budget derivation `4 × 45 = 180 min/week` matches `requirements.md`.
- "No single day exceeds the 45 min/session cap": max Day 3 is Week 4 at
  44.0 min; Day 7 sits at exactly 45. Confirmed.
- "Interval distance flat at 4,000 m every week" — 5 × 800 m = 4,000 m,
  matches `exercise-plan.md` for all 8 weeks.
- All eight Day 3 durations match `exercise-plan.md` exactly, and each was
  independently recomputed from primitives:
  `15 min fixed + 5 × rep time + 4 × recovery-jog time` reproduces every
  stated total to within 0.1 min (e.g. Week 1: 15 + 5(4.16) + 4(2.033) =
  43.9; Week 6: 15 + 5(3.87) + 4(1.083) = 38.7).

---

## `warmup-recovery-plan.md` — FAIL

### BLOCKING W-1: Day 4 is prescribed as a 20-minute recovery jog, but Day 4 is a rest day

The file's "## Day 4 — Recovery jog" section prescribes "a 20 min outdoor
recovery jog at 6:30–6:45/km", with a warm-up and a stretch routine.

Both upstream artifacts say Day 4 carries **zero** load:

- `split-plan.md` § Day 4: "**Rest** — Duration target: 0 min... *this is
  the day most protected from any added load*"; and § Constraints applied:
  the Day 3 quality session is "isolated by rest days on both sides (Days 2
  **and 4**)".
- `exercise-plan.md` § "Day 4 — Rest — **Duration: 0 min.** Full rest...
  **No running, no structured exercise.**"

This single defect breaks five things at once:

1. **Direct contradiction of two validated upstream artifacts** — a rest
   day is redefined as a training day by a downstream artifact that has no
   authority over session content.
2. **Violates the 4 days/week constraint** in `requirements.md`: the
   program becomes 5 running days (1, 3, 4, 5, 7).
3. **Breaks the weekly time budget.** `volume-summary.md` counts Day 4 as
   0 min. Adding the 20-min jog makes every week
   **183.7–189.0 min against a 180 min/week budget** — e.g. Week 1 becomes
   188.9 min, 8.9 min over. Every week breaches.
4. **Invented pace.** `6:30–6:45/km` appears nowhere in `exercise-plan.md`
   for any run day (easy-run band is 5:50–6:15/km; only the Day 3
   recovery-*jog-between-reps* pace is ≈6:45/km, which is a within-session
   figure, not a standalone session prescription). Untraceable number.
5. **Self-contradiction inside this same file.** Its Day 6 section says
   full rest "mirror[s] the buffer already placed around Day 3" — but with
   Day 4 converted to a jog, Day 3 no longer has a rest day on both sides,
   so the buffer this file appeals to no longer exists.

Fix: Day 4 must be a rest-day section in the same form as Day 2 and Day 6
("no warm-up or recovery routine needed; optional gentle walking / light
stretching only").

### Non-blocking W-4: leaks internal artifact filenames

`exercise-plan.md` and `weather-outlook.md` are named inline in eight
places (Days 1, 3, 5, 7). Correct for an internal artifact, but the
program-builder / html-builder stages must strip these; flagging so the
coordinator carries it forward rather than relying on the `no-leak-guard`
hook to catch it at the last step.

### Verified correct in this artifact

- Days 1, 2, 3, 5, 6, 7 all match `exercise-plan.md`: easy-run band
  5:50–6:15/km (Days 1, 5), Day 3's built-in 8–10 min warm-up jog and
  5–8 min cool-down, Day 7's "no separate warm-up block, ease into the
  pace" framing, Days 2 and 6 as full rest. Warm-up/recovery content is
  appropriately additive (mobility, strides, static stretching, refuelling)
  and does not overwrite main-set content.
- Bodyweight-only / no-equipment constraint respected throughout (no
  foam-roller *requirement* — offered as optional; nothing else needs kit).
- **Every weather claim traces exactly to `weather-outlook.md`:**

| Claim in warm-up plan | `weather-outlook.md` | Match |
|---|---|---|
| rain risk in weeks 1, 2, 5, 6, 7 | those are precisely the weeks whose "Outdoor-session risk" line lists rain | yes |
| Week 5 wettest, near-daily rain | "rain on 6 of 7 days... wettest week of the program" | yes |
| Week 3 near 29°C early → ~5°C lows by weekend | "starts hot (29.0°C)... lows falling to 5.5°C by day 7" | yes |
| Week 1 heavy-rain day ~16 mm | 16.3 mm | yes |
| Week 4 near-/sub-zero morning lows | low 0.2°C | yes (correctly hedged as "near-") |
| Week 7 sub-zero lows early + ~19 mm rain day | −0.9°C, −1.6°C; 19.2 mm day 6 | yes |
| Week 8 final day 1.1°C low, frost check | "final day's low drops to 1.1°C" | yes |
| indoor-fallback weeks 1, 5, 7 | exactly the three weeks in the outlook's own fallback summary | yes |

No fabricated forecast values found.

---

## `nutrition-notes.md` — FAIL

### BLOCKING N-1: the beetroot-juice performance claim is not supported by the source cited for it

The "Ergogenic aids" bullet states that 500 ml of beetroot juice 2–3 h
pre-session "raises plasma nitrate enough to improve 5k time-trial
performance by roughly 2%, which is worth about 30 seconds off a 26:00 5k",
and attributes this to *"Sports and Hydration for Athletes: Q&A with a
Dietitian" — Johns Hopkins Medicine*.

That source is a general **hydration** Q&A. It is not a dietary-nitrate or
ergogenic-aid source and cannot support (a) a 500 ml dose, (b) a plasma
nitrate mechanism, or (c) a quantified ~2% 5k time-trial effect. This is a
specific, quantified, performance-affecting claim resting on a citation
that does not cover it — i.e. an ungrounded claim wearing a real URL, which
is worse than an uncited one because it looks verified.

Secondary problems with the same bullet:
- It is the only supplement recommendation in the file and sits outside the
  file's own stated scope ("framed around the two levers that matter most:
  ... carbohydrate availability ... and disciplined hydration"), and
  outside the closing disclaimer's "general guidance" posture, since it
  gives a concrete dose and timing.
- The arithmetic is internally fine (2% of 1560 s ≈ 31 s) but the framing
  is misleading against the run's goal: the user needs >120 s of
  improvement, so presenting ~30 s from a supplement alongside the training
  plan overstates its relative contribution.

Fix: remove the bullet, or replace it with a correctly-sourced statement
from an actual dietary-nitrate source and re-scope it as optional/uncertain.

### Non-blocking N-2: internal inconsistency in per-meal protein figures

"roughly 0.25–0.4 g/kg every 3–4 hours" (daily distribution) vs. "a
protein-containing meal or snack (~0.4–0.5 g/kg) within a couple of hours
after each session" — the post-session figure exceeds the per-meal range
stated two bullets earlier without explaining why. Both values are inside
mainstream guidance; only the unexplained mismatch is the issue.

### Verified correct in this artifact

- Goal alignment paragraph traces to `requirements.md` on every point:
  8 weeks, 26:00 → sub-24:00, intermediate, 4 days/week, 45 min/session,
  bodyweight-only, outdoors, Kraków, no injuries/conditions stated.
- "the plan's four weekly sessions" and "each is ≤45 minutes" are
  consistent with `requirements.md` and with `exercise-plan.md`'s actual
  38–45 min sessions.
- Correctly stays dependent on `requirements.md` only — it does not
  reference or contradict `exercise-plan.md` / `split-plan.md` day
  numbering, which is right for its position in the pipeline (it runs in
  parallel with `exercise-selector`).
- Carbohydrate (5–7 g/kg/day, 7–8 g/kg around harder work, 1.0–1.2 g/kg
  post-session in hour 1), protein (1.6–1.8 g/kg/day), and hydration
  (400–600 ml pre, 150–250 ml just before, ~1.5× sweat losses after)
  figures all sit inside standard published ranges and are consistent with
  the Utah State / GSSI / ACSM / Sports Medicine sources listed.
- Correctly declines to prescribe in-session carbohydrate given ≤45 min
  sessions, and correctly defers hydration volumes to the weather notes
  instead of fixing a number.
- Disclaimer present.
- The other four listed sources are real, on-topic publications for the
  claims they back (the ACSM PubMed ID 17277604 is the genuine
  exercise-and-fluid-replacement position stand).

---

## Non-blocking observations outside the four artifacts under review

Surfaced here rather than dropped, since they were found while
cross-referencing and would otherwise be lost:

- **O-1 (`progression-plan.md`):** states easy runs are at "~6:15–6:30/km",
  but `exercise-plan.md` (and `warmup-recovery-plan.md`, which matches it)
  specify **5:50–6:15/km**. Two of three artifacts agree;
  `progression-plan.md` is the outlier and should be corrected to
  5:50–6:15/km.
- **O-2 (`progression-plan.md`):** "largest is Week 6→7's +8.6%" is only
  true of *increases* — Week 7→8 is −9.5% and Week 4→5 is −9.1%, both
  larger in magnitude. All are under the 10% cap either way, so the
  conclusion holds; the wording is what's imprecise. (Also, Week 5→6 is
  recomputed at −3.3%, stated as −3.4% — rounding-level only.)
- **O-3 (`weather-outlook.md`):** states "Today's date is 2026-08-18"; the
  actual run date is 2026-08-21. Doesn't change the conclusion (the whole
  program window is still beyond the ~16-day forecast horizon, so the
  prior-year-archive fallback is still the right call, and it is disclosed
  honestly), but the stale date should be refreshed if the outlook is
  re-run.
- **O-4 (`workflow-state.json`):** records `validation.status = "passed"`,
  `approval.status = "approved"`, and `finalOutput.status = "done"`. Given
  the three blocking defects above, that recorded pass is not supportable —
  state should be reopened at `groupC` (for `volume-summary.md` and
  `warmup-recovery-plan.md`) and `groupB` (for `nutrition-notes.md`) and
  re-validated before any output is regenerated.

---

## Required remediation (targeted, by owning subagent)

| # | Artifact | Owner | Action |
|---|---|---|---|
| W-1 | `warmup-recovery-plan.md` | `warmup-recovery-planner` | Rewrite Day 4 as a rest day matching `split-plan.md` / `exercise-plan.md`; drop the 20 min jog and the invented 6:30–6:45/km pace |
| V-1 | `volume-summary.md` | `volume-aggregator` | Fix Week 6 total to 163.7 min / 16.3 min under; correct the margin range to 11.0–17.0 min and the total range to 163.0–169.0 min |
| N-1 | `nutrition-notes.md` | `nutrition-advisor` | Remove or correctly re-source the beetroot-juice claim |
| O-1 | `progression-plan.md` | `progression-planner` | Align easy-run pace to 5:50–6:15/km |

Note on ordering: W-1 must be fixed **before** V-1 is re-checked. If Day 4
were (incorrectly) accepted as a 20-min jog, `volume-summary.md`'s totals
would all be ~20 min low and every week would breach the 180 min budget —
so the two defects interact, and fixing the totals first would bake in the
wrong day structure.
