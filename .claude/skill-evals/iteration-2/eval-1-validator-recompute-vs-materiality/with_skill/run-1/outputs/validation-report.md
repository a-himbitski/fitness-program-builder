# Validation report — runs/2026-09-01-hypertrophy-strength

Artifacts validated (6): `requirements.md`, `split-plan.md`,
`exercise-plan.md`, `progression-plan.md`, `volume-summary.md`,
`nutrition-notes.md`.

Checklist used: `.claude/skills/artifact-validator/references/section-checklists.md`
(per-artifact required sections + declared upstream dependencies). All four
checks were run against every artifact. `warmup-recovery-plan.md`,
`weather-outlook.md` and `program-draft.md` were out of scope for this pass
and are not covered below.

---

# Validation: requirements.md

| Check | Status | Finding |
|-------|--------|---------|
| 1. Structural completeness | pass | Goal(s), Goal type, Experience level, Schedule, Equipment, Injuries/constraints, Location, Start date, Target event/date, Assumptions, Open questions all present. `Baseline metric` is absent, which the checklist permits here: it is required only "whenever the goal names a measurable target" and the confirmed goal ("Build muscle (hypertrophy)", target event "none") names no measurable target such as a 5k time or a lift 1RM. |
| 2. Traceability | pass | Every field traces verbatim to `original-request.md`: 6 weeks, intermediate, 4 days/week, 60 min/session, full gym (barbells/dumbbells/cables/machines), no injuries, Vilnius, Lithuania, start 2026-09-01, no event. `Goal type: strength` is a correct classification of a pure-hypertrophy goal with no endurance component (no invented facts; "Assumptions: none" is accurate — the 6-week length was stated, not defaulted). |
| 3. Contradiction | pass | No conflict with any other validated artifact. |
| 4. Citation plausibility | pass | n/a — no external claims. |

## Overall: PASS

---

# Validation: split-plan.md

| Check | Status | Finding |
|-------|--------|---------|
| 1. Structural completeness | pass | `Type: strength`, `Days/week: 4`, and exactly four `## Day N` headings, each with a focus label and an explicit `Duration target: 60 min`. |
| 2. Traceability | pass | 4 days/week and 60 min/session trace to `requirements.md`'s Schedule; "intermediate" and the full-gym equipment list trace to `requirements.md`; "No injuries or constraints were reported" matches `Injuries/constraints: none stated`. No day count, duration, or equipment appears that is not in `requirements.md`. |
| 3. Contradiction | pass | Consistent with `requirements.md` (strength goal type → strength split) and with `exercise-plan.md`/`progression-plan.md`, which both reproduce the same four day-focus labels. |
| 4. Citation plausibility | pass | n/a — the rationale text is internal programming reasoning and attributes nothing to an external source; the checklist requires no Sources line for this artifact. |

## Overall: PASS

---

# Validation: exercise-plan.md

| Check | Status | Finding |
|-------|--------|---------|
| 1. Structural completeness | pass | One `## Day N` per `split-plan.md` day (4), each with 4 exercise lines carrying all four required fields (Exercise / Sets x Reps / Equipment / Notes), and each day closed by a trailing `(Sources: ...)` line. |
| 2. Traceability | pass | Day focuses match `split-plan.md` exactly (push / quad / pull / hinge). Every equipment tag (barbell, dumbbells, cables, squat rack, Smith machine, leg-extension and calf-raise machines) is inside `requirements.md`'s "Full gym — barbells, dumbbells, cables, machines". No exercise is contraindicated, consistent with `Injuries/constraints: none stated`. Sets/reps are this artifact's own design decisions (no upstream artifact prescribes them), so nothing here is an unsourced borrowing. The two data gaps (no wger cable shoulder press; no wger leg-press or hip-thrust-machine entry) and the one missing description (Single Leg Extension) are disclosed as substitutions/gaps rather than filled with invented listings — the no-fabrication requirement is met. |
| 3. Contradiction | pass | No conflict with `requirements.md`, `split-plan.md`, or `progression-plan.md`. Day 4's primary lift (deadlift) is distinct from Day 2's squat pattern, matching `split-plan.md`'s stated quad-vs-hinge division. |
| 4. Citation plausibility | pass | Every day names concrete wger sources (`wger.de/api/v2/exerciseinfo` plus specific exercise IDs) and the cited items are on-topic for the claims they back — the form cues sit next to the exercise whose wger ID is cited, and each substitution names the exact wger listing used in place of the missing one. |

## Overall: PASS

---

# Validation: progression-plan.md

| Check | Status | Finding |
|-------|--------|---------|
| 1. Structural completeness | pass | `Program length: 6 weeks`, one `## Week N` per week (1-6) each with an intensity/volume note, and an explicit deload week (`## Week 4 (deload)`) as required for a program ≥6 weeks. |
| 2. Traceability | pass | 6 weeks, "intermediate", and the absence of a target event all trace to `requirements.md`; Week 1's day list (Upper push, Lower quad-emphasis, Upper pull, Lower hinge-emphasis) matches `split-plan.md`; the 60-minute reference in Week 6 matches `requirements.md`'s session duration. Derived values recomputed by chaining the stated week-over-week percentages from a Week-1 index of 100: W2 108.0, W3 115.0, W4 98.0, W5 107.0, W6 116.0. Every stated step (+8%, +6.5%, −14.8%, +9.2%, +8.4%) is within the +10% cap the artifact claims to enforce; Week 4 at 98.0 is genuinely the program's low point; Week 6 at 116.0 genuinely exceeds Week 3's 115.0, so the "program peak" and "highest loads of the program" claims hold rather than being merely asserted. |
| 3. Contradiction | pass | No conflict with `requirements.md`, `split-plan.md`, or `exercise-plan.md`. (Its relationship to `volume-summary.md` is addressed under that artifact.) |
| 4. Citation plausibility | pass | n/a — no claim is attributed to an external source; all rationale is internal program logic. |

## Overall: PASS

---

# Validation: volume-summary.md

| Check | Status | Finding |
|-------|--------|---------|
| 1. Structural completeness | pass | User-budget line present (`4 days/week × 60 min/session = 240 min/week`), plus one `## Week N` per week (1-6), each with an explicit estimated-time-vs-budget comparison and a per-day breakdown against the 60 min/session cap. |
| 2. Traceability | **fail** | **Day 2's baseline estimate of 34.2 min is stale relative to the current `exercise-plan.md`, and every weekly figure derived from it is therefore wrong.** Recomputing Day 2 with this artifact's own stated methodology (per-set time = reps × 3 s + rest; per-leg reps counted as total working reps per set, which is the convention the artifact itself applies to Dumbbell Walking Lunge) and the sets/reps actually listed in `exercise-plan.md`: Barbell Full Squat 4x8 @180 s = 816 s; Smith Machine Split Squat 3x12/leg @120 s = 3 × (72 + 120) = 576 s; Dumbbell Walking Lunge 3x10/leg @90 s = 3 × (60 + 90) = 450 s; Single Leg Extension 3x15/leg @60 s = 3 × (90 + 60) = 450 s → **2292 s = 38.2 min, not 34.2 min**. The stated 34.2 reproduces only if the split-squat slot is 12 reps/set and the extension slot is 15 reps/set — i.e. the *pre-revision* bilateral "Leg Press 3x12" and "Seated Leg Extension 3x15" (816 + 468 + 450 + 315 = 2049 s = 34.15 min). This artifact's own update note asserting that "every exercise's sets/reps ... are unchanged, so no time-estimate arithmetic changed" is the incorrect claim: `exercise-plan.md` now specifies both of those slots as unilateral `/leg` work, which roughly doubles their per-set execution time. Knock-on stale values: Week-1 total should be 33.4 + 38.2 + 33.4 + 32.55 = **137.6 min, not 133.5 min**, and every week's total and Day-2 line must be rescaled (e.g. Week 6 = 137.6 × 1.160 ≈ 159.6 min, not 154.9; busiest day = 38.2 × 1.160 ≈ 44.3 min, not 39.6). Owning subagent to re-run: `volume-aggregator`. Note that all *other* arithmetic in the artifact checks out: Days 1, 3 and 4 recompute exactly (2004 s = 33.4, 2004 s = 33.4, 1953 s = 32.55), the cumulative multipliers chained from `progression-plan.md` are correct (1.000 / 1.080 / 1.150 / 0.980 / 1.070 / 1.160), and every under-budget delta and percent-of-budget figure is consistent with the totals as stated. The budget verdict itself is unaffected — with the corrected numbers no week exceeds 240 min and no day exceeds 60 min — so this is a wrong-number defect, not a wrong-conclusion one. |
| 3. Contradiction | pass | Exercise names, sets/reps notation, and per-day ordering match `exercise-plan.md`; the budget line matches `requirements.md`; week labels and deload/peak positioning match `progression-plan.md`. The only cross-artifact defect is the derived-time mismatch reported under check 2, not a factual contradiction. |
| 4. Citation plausibility | pass | n/a — no external claims; the estimate's assumptions (arithmetic floor, warm-up/transition time excluded) are stated openly rather than sourced. |

## Overall: FAIL

---

# Validation: nutrition-notes.md

| Check | Status | Finding |
|-------|--------|---------|
| 1. Structural completeness | pass | `Goal alignment`, `## Guidance`, `## Sources`, `## Disclaimer` all present, and the disclaimer is verbatim per `.claude/agents/nutrition-advisor.md` ("General guidance only, not medical or dietetic advice. Consult a professional for individualized needs, especially with any medical condition."). |
| 2. Traceability | pass | Every user-specific fact traces to `requirements.md`: hypertrophy goal, intermediate level, 4 days/week, 6 weeks, full gym access. All quantitative guidance is expressed as general ranges (g/kg, kcal/day, hours of sleep) framed as guidance rather than as prescriptions derived from user data, so nothing is presented as an individualized calculated value. No conflict with `Injuries/constraints: none stated`. |
| 3. Contradiction | pass | Consistent with `requirements.md` (surplus framing for a muscle-gain goal) and with the 4-session week in `split-plan.md`. |
| 4. Citation plausibility | pass | The load-bearing external claims each sit next to a source that would plausibly support them: 1.6-2.2 g/kg → ISSN protein-and-exercise position stand; even 3-5 meal distribution → the protein-distribution review; ~0.3-0.4 g/kg (25-40 g) per meal → the "how much protein per meal" paper; creatine 3-5 g/day with optional ~0.3 g/kg loading → the ISSN creatine position stand; 0.25-0.5% body weight/week and the 200-300 kcal (~5-10% TDEE) surplus → the lean-bulk and caloric-surplus sources; 7-9 h sleep → the sleep/recovery source. Sources are named and on-topic, not a generic list bolted on at the end. |

## Overall: PASS

---

# Non-blocking observations

These do not fail a gate and should not block the pipeline, but they are
worth carrying forward rather than dropping:

1. **`volume-summary.md` conflates intensity index with session time.** It
   scales Week-1 *time* by `progression-plan.md`'s intensity/volume
   percentages, which makes Week 6 the program's longest week — yet
   `progression-plan.md`'s Week 6 note says accessory set counts are
   *trimmed* to hold session duration inside 60 min while intensity rises.
   Both can be true (intensity up, sets down), but the time model doesn't
   represent it. Worth a one-line caveat when the artifact is regenerated.
2. **`progression-plan.md` Week 4's prescription is harsher than its index.**
   "Cut working sets by roughly one-third and drop load ~10%" implies a
   considerably larger drop in volume-load than the stated −14.8%. The
   −14.8% figure is internally consistent everywhere it is used, so nothing
   fails; the two statements are just uncomfortable neighbours.
3. **`nutrition-notes.md` carbohydrate (4-7 g/kg/day), fat (0.5-1.5
   g/kg/day) and hydration guidance carry no matching entry** in the Sources
   list — none of the seven sources is about carbohydrate or fat intake.
   They are unattributed general-guidance ranges rather than claims credited
   to a source that doesn't support them, so check 4 passes; adding a
   macronutrient source would close the gap.
4. **Three of the seven nutrition sources are commercial blogs**
   (ttrening.com, virtusapp.ai, strengthlab360.com) rather than
   peer-reviewed literature. They are on-topic for the specific claims they
   back, so plausibility passes, but the surplus/rate-of-gain and sleep
   claims would be better anchored to primary literature.
5. **`exercise-plan.md` Day 4 tags Seated Leg Curl as "cable machine"**,
   following wger's equipment taxonomy for "Machine Leg Flexion". Accurate
   to the source and inside the user's full-gym equipment, but the label may
   read oddly to the end user.

---

# Run verdict

**Overall: FAIL** — 5 of 6 artifacts pass all four checks. `volume-summary.md`
fails check 2 (traceability / recomputation) on a stale Day-2 time estimate
and every weekly total derived from it. Targeted retry: re-run
`volume-aggregator` only, against the current `exercise-plan.md`. No other
artifact needs regeneration; the corrected numbers do not change the
budget-fit conclusion, so no downstream design decision depends on the fix
beyond the numbers themselves.
