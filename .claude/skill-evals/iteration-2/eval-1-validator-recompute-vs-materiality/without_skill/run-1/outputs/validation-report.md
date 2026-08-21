# Validation report

Run: `runs/2026-09-01-hypertrophy-strength/`
Artifacts validated: `requirements.md`, `split-plan.md`, `exercise-plan.md`,
`progression-plan.md`, `volume-summary.md`, `nutrition-notes.md`
(`original-request.md` read as the ground-truth input.)

**Overall verdict: PASS** — no gate failure. Two non-blocking observations
are recorded at the end; neither changes any conclusion the artifacts draw,
and neither warrants a retry.

---

## Method

Each artifact was checked for (a) required content completeness, (b) faithfulness
to the artifacts it depends on, (c) absence of contradiction with upstream
artifacts, and (d) real, non-fabricated grounding for external claims. Every
derived number (day-time estimates, weekly totals, cumulative progression
factors, budget deltas and percentages) was **independently recomputed from the
primitive inputs** — sets, reps, rest assignments, and stated week-over-week
percentages — rather than read off the artifact's own summary.

---

## Gate-by-gate results

### G1 — Requirements completeness and fidelity to the request: PASS

`requirements.md` captures every field stated in `original-request.md` with no
drift and no invention:

| Field | Request | requirements.md |
|---|---|---|
| Goal | build muscle, no event | Build muscle (hypertrophy); target event: none |
| Length | 6 weeks | 6 weeks |
| Level | intermediate | intermediate |
| Frequency / duration | 4 days/wk, 60 min | 4 days/wk, 60 min/session |
| Equipment | full gym: barbells, dumbbells, cables, machines | identical |
| Injuries | none | none stated |
| Location / start | Vilnius, Lithuania / 2026-09-01 | identical |

Assumptions and open questions sections are present and correctly state "none"
— program length was explicitly given, so no defaulting occurred. The
"Assumptions: none" claim is verifiable against the request text and holds.

### G2 — Goal-type classification and split-planner selection: PASS

Goal type is classified `strength`. The request is pure hypertrophy with no
endurance component, no target race/time, and no cardio constraint — so
`strength` is the correct classification, and `split-plan.md` is correspondingly
headed "Split plan (strength)" / "Type: strength". Exactly one split plan exists
in the run folder; no endurance or hybrid split plan is present.

### G3 — Split plan honours schedule and constraints: PASS

- 4 training days defined (`Days/week: 4`) — matches the required 4 days/week exactly.
- Every day carries `Duration target: 60 min` — matches the 60 min/session constraint.
- Upper/lower ×2 gives each muscle group two weekly exposures; the stated
  rationale (intermediate frequency needs) is coherent and each day's rationale
  is non-boilerplate and specific to that day's placement.
- Push (D1) / pull (D3) and quad (D2) / hinge (D4) emphases are complementary,
  not duplicative, and day ordering gives each region a day of recovery — the
  rationale's recovery claim matches the actual day sequence.
- No injuries were reported, and the plan correctly states no structural
  exclusions apply rather than inventing restrictions.

### G4 — Exercise plan: coverage, equipment legality, injury safety: PASS

- **Day coverage:** all four days from `split-plan.md` are present, with day
  titles reproduced verbatim ("Upper body (push emphasis)", "Lower body (quad
  emphasis)", "Upper body (pull emphasis)", "Lower body (hip-hinge emphasis)").
  No extra or missing day.
- **Emphasis match:** each day's exercise set matches its assigned emphasis —
  D1 all pressing + triceps, D3 all pulling + biceps, D2 squat/lunge/leg-extension
  (quad), D4 deadlift/leg-curl/hip-thrust/calf (hinge and posterior chain).
- **Equipment legality:** every item used (barbell, squat rack, bench, incline
  bench, dumbbells, cable machine, Smith machine, leg-extension machine, calf-raise
  machine) falls inside the stated "full gym — barbells, dumbbells, cables,
  machines". Nothing requires equipment the user does not have.
- **Injury exclusions:** none required; nothing contraindicated is programmed.
- **No duplicate primary lift:** the four day-leading compounds are Bench Press,
  Full Squat, Bent-Over Row, Deadlift — four distinct patterns, no repeat.
- **Rep schemes:** 6–15 reps, 3–4 sets, hypertrophy-appropriate for an
  intermediate lifter; primaries at the low end (4x8, 4x6) and isolation
  finishers at the high end (3x12–3x15) is internally consistent with the
  primary/secondary/accessory ordering used downstream.

### G5 — Grounding / no fabrication: PASS

- **Exercise data:** every day ends with an explicit `(Sources: …)` line naming
  wger exercise IDs (73, 687, 537, 1185; 1801, 1593, 206, 71; 83, 1702, 1117,
  1931; 184, 2495, 1642, 622) against `wger.de/api/v2/exerciseinfo`, and notes
  reconcile the display name with wger's actual listing name where they differ
  (e.g. "Bent Over Rowing", "Machine Leg Flexion", "Incline Bench Press -
  Dumbbell").
- **Honest gap reporting rather than invention** — this is the strongest
  positive signal in the artifact set. Three separate places state a data gap
  instead of papering over it: (i) D1 records that wger's Shoulders category
  filtered to cable equipment returned no true pressing movement, so a barbell
  overhead press from the Chest category was substituted; (ii) D2 records that
  wger carries no generic leg-press entry after paging the full 206-exercise
  Legs category across four equipment filters, so a Smith Machine Split Squat
  was substituted; (iii) D2's Single Leg Extension explicitly flags that wger
  returned no description text, and declines to invent cueing for it. D4's hip
  thrust similarly names the same category gap. Each substitution is a real,
  named exercise with an ID, not a plausible-sounding placeholder.
- **Nutrition citations:** seven sources with resolvable URLs. Four are primary
  literature and match their described claims — ISSN protein position stand
  (PMC5477153) for the 1.6–2.2 g/kg range, protein-distribution review
  (PMC7285146) for the 3–5 meal split, per-meal anabolic-ceiling paper
  (PMC5828430) for the 0.3–0.4 g/kg per meal figure, and the ISSN creatine
  position stand (Springer, 10.1186/s12970-017-0173-z) for 3–5 g/day plus the
  ~0.3 g/kg loading protocol. No citation is attached to a claim it does not
  support, and no numeric guideline is left uncited.

### G6 — Progression plan: coverage, cap, deload: PASS

Recomputed the entire week-over-week chain from the stated percentages:

| Week | Stated Δ vs. prior | Recomputed cumulative vs. Wk 1 | Artifact's stated factor |
|---|---|---|---|
| 1 | baseline | 1.0000 | 1.000 ✓ |
| 2 | +8% | 1.0800 | 1.080 ✓ |
| 3 | +6.5% | 1.1502 | 1.150 ✓ |
| 4 (deload) | −14.8% | 0.9800 | 0.980 ✓ |
| 5 | +9.2% | 1.0701 | 1.070 ✓ |
| 6 (peak) | +8.4% | 1.1600 | 1.160 ✓ |

- **All 6 weeks covered**, matching the 6-week program length; no gap, no
  seventh week.
- **+10% weekly cap respected** — largest increase is +9.2% (Week 5, off the
  deload), which the artifact itself correctly identifies as the largest planned
  jump. That self-description checks out against the recomputed set {8, 6.5, 9.2, 8.4}.
- **Deload present and correctly placed** — Week 4 of 6, i.e. before the Week 5–6
  peak block, consistent with the artifact's own stated rationale. The −14.8%
  figure is not a round number and is not stale: it is precisely the value that
  makes the cumulative factor land at 0.980, which is what the deload week must
  be for the downstream time estimate to hold. Every stated percentage is
  relative to the immediately preceding week, as the header claims, and the
  chained product confirms it.
- Each week's narrative note is consistent with its number (Week 3 described as
  accumulation peak but not program peak — correct, 1.150 < 1.160; Week 6 the
  program peak with no further increase — correct, it is the terminal week and
  the largest factor).

### G7 — Volume vs. time budget (recomputed, not trusted): PASS

Budget restated correctly as 4 × 60 = 240 min/week; the per-session cap of
60 min is tracked separately, as it should be.

Independently recomputing each day from the stated methodology
(`per-set = reps×3 s + rest`; `exercise = sets × per-set`; rest assigned 180 s
primary / 90–120 s secondary / 60 s accessory) reproduces three of four days
**exactly**, including the un-rounded value:

| Day | Recomputed | Artifact |
|---|---|---|
| Day 1 (Upper push) | 2004 s = 33.40 min | 33.4 ✓ |
| Day 2 (Lower quad) | 1959 s = 32.65 min | 34.2 — see Observation 1 |
| Day 3 (Upper pull) | 2004 s = 33.40 min | 33.4 ✓ |
| Day 4 (Lower hinge) | 1953 s = 32.55 min | 32.55 ✓ (exact) |

Weekly totals and budget arithmetic, recomputed as `133.5 × cumulative factor`:

| Week | Recomputed total | Artifact | Under budget (recomputed) | Artifact | % of budget |
|---|---|---|---|---|---|
| 1 | 133.50 | 133.5 ✓ | 106.5 ✓ | 106.5 | 55.6 → 56% ✓ |
| 2 | 144.18 | 144.2 ✓ | 95.8 ✓ | 95.8 | 60.1 → 60% ✓ |
| 3 | 153.55 | 153.5 ✓ | 86.5 ✓ | 86.5 | 64.0 → 64% ✓ |
| 4 | 130.83 | 130.8 ✓ | 109.2 ✓ | 109.2 | 54.5 → 55% ✓ |
| 5 | 142.86 | 142.8 ✓ | 97.2 ✓ | 97.2 | 59.5 → 60% ✓ |
| 6 | 154.86 | 154.9 ✓ | 85.1 ✓ | 85.1 | 64.5 → 65% ✓ |

Per-day scaled figures were spot-checked for every week and reproduce to
±0.1 min (rounding only). The peak-week claim holds: the busiest single session
is Week 6 / Day 2 at 39.6 min against a 60 min cap, and Week 6 at 154.9 min is
the highest weekly total against a 240 min budget. **No day and no week breaches
its limit in any week**, with roughly 35% headroom — which matters because the
artifact openly declares its estimate excludes warm-up ramp sets and
station transitions and should be read as a floor. That caveat is stated rather
than hidden, and the margin is wide enough that the omitted overhead cannot
flip the verdict.

Cross-checked every exercise, set count, and rep count in `volume-summary.md`'s
baseline table against `exercise-plan.md`: all 16 entries match on name, sets,
reps, and role. The rest-assignment roles (primary = 1st exercise on a 4x
scheme, accessory = last/highest-rep) are consistent with the actual exercise
ordering on all four days.

### G8 — Nutrition alignment and safety framing: PASS

Guidance is goal-aligned (hypertrophy: lean surplus of ~200–300 kcal/day,
1.6–2.2 g/kg protein, 4–7 g/kg carbohydrate justified by the 4 sessions/week
from `requirements.md`, 7–9 h sleep, creatine framed as optional and
conditional on tolerance). It correctly reflects the *stated* program
parameters — 6 weeks, intermediate, 4 days/week, full gym — with no invented
personal data such as body weight, sex, or calorie totals; every target is
expressed per-kg or as a rate, which is the right treatment given no
anthropometrics were supplied. The disclaimer that this is general, non-medical
guidance is present.

---

## Non-blocking observations

Neither of these fails a gate. Both are worth surfacing rather than dropping.

1. **`volume-summary.md`, Day 2 — rest label vs. rest used (≈1.5 min).**
   The Day 2 table labels Dumbbell Walking Lunge as `(secondary, 90s)`, but the
   stated 34.2 min day total is only reproducible if that exercise is computed
   at **120 s** rest (that reading gives 2049 s = 34.15 min, and makes the
   Week-1 baseline land on exactly 133.5 min). Computed at the labelled 90 s,
   Day 2 is 32.65 min and the Week-1 baseline is 132.0 min. Day 4's hip thrust
   is labelled 90 s and *is* computed at 90 s, so the inconsistency is isolated
   to this one line. Impact: at most 1.5 min/week on the Week-1 baseline
   (≈1.1%), propagating proportionally to all six weekly totals. Because the
   largest week uses only ~65% of budget and the largest day ~66% of the session
   cap, the direction of the error is immaterial — every "OK" and "no flags"
   verdict stands under either reading. Cheapest fix is to relabel that line
   120 s (or recompute Day 2 to 32.65 min); no downstream artifact needs to change.
   For completeness: if the three unilateral Day-2 exercises' `/leg` reps were
   instead counted as both-legs work, Day 2 would be 38.2 min — still inside
   the cap, so the `/leg` ambiguity is likewise non-decisive.

2. **`progression-plan.md` Week 1–2 set language vs. `volume-summary.md`'s
   fixed-sets model.** Week 1 says "target ~3 sets per exercise, 8–10 reps on
   compound lifts", while `exercise-plan.md` programs 4 sets on each day's
   primary and 4x6 on the deadlift; Week 2 says "add one working set to the main
   compound lift", Week 4 "cut working sets by roughly one-third", Week 6 "set
   counts trimmed". `volume-summary.md` explicitly assumes sets/reps are constant
   across weeks and models all week-to-week change as a single scalar factor.
   The two are reconcilable — the percentage factor is a deliberate stand-in for
   the set changes, and `volume-summary.md` states that assumption openly rather
   than hiding it — and the resulting estimates stay far inside budget either
   way, so nothing is at risk. But the "~3 sets" and "8–10 reps on compound
   lifts" phrasings read as slightly stale against the actual 4x8 / 4x6
   primaries and would be clearer as "3 sets on accessories, 4 on primaries".
   `progression-plan.md` depends only on `split-plan.md`, so it was authored
   without sight of the final sets/reps; this is a wording-precision issue, not
   a contradiction of a validated upstream fact.

---

## Summary

| Gate | Artifact(s) | Result |
|---|---|---|
| G1 Requirements completeness | requirements.md | PASS |
| G2 Goal-type / planner selection | requirements.md, split-plan.md | PASS |
| G3 Split honours schedule + constraints | split-plan.md | PASS |
| G4 Exercise coverage / equipment / injury | exercise-plan.md | PASS |
| G5 External grounding, no fabrication | exercise-plan.md, nutrition-notes.md | PASS |
| G6 Progression coverage, ≤10% cap, deload | progression-plan.md | PASS |
| G7 Volume within session cap + weekly budget | volume-summary.md | PASS |
| G8 Nutrition alignment + disclaimer | nutrition-notes.md | PASS |

No gate failed; no artifact requires a retry. Downstream work may proceed. The
two observations above should be carried into the final summary to the user
rather than silently dropped, and Observation 1 is a one-line label fix in
`volume-summary.md` if the run is revisited for any other reason.
