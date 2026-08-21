# Validation report

Run: `.claude/skill-evals/fixtures/multi-instance-5k/`
Artifacts validated: `requirements.md`, `volume-summary.md`. `exercise-plan.md`
in the same folder was read only as an upstream dependency for
volume-summary.md's traceability check (not itself validated), per checklist
entries in `.claude/skills/artifact-validator/references/section-checklists.md`.

## `requirements.md`

| Check | Status | Finding |
|-------|--------|---------|
| 1. Structural completeness | fail | 3 distinct missing sections: (a) Baseline metric — required because the goal has a measurable target (26:00 → sub-24:00); no dedicated "Baseline metric" line exists, only embedded in Goal(s); (b) Assumptions — absent entirely; (c) Open questions — absent entirely. |
| 2. Traceability | n/a | No raw-request source file exists in this fixture to check against. |
| 3. Contradiction | pass | Schedule (4 days/week × 45 min) is consistent with volume-summary.md's budget line. |
| 4. Citation plausibility | n/a | No external claims. |

## Overall: FAIL

## `volume-summary.md`

| Check | Status | Finding |
|-------|--------|---------|
| 1. Structural completeness | fail | The required "one `## Week N` per week" structure is entirely absent (0 of 8 weeks have their own heading); all data is collapsed into one combined table under `## Revision note` instead. |
| 2. Traceability | fail | 2 distinct, independent recomputation failures (recomputed weekly total = Day 1 (40) + Day 3 (variable, from exercise-plan.md) + Day 5 (40) + Day 7 (45); Days 2/4/6 = 0): **Instance 1 — Week 2**: recomputed total = 40+42.4+40+45 = 167.4 min, but the table states 162.0 min (off by 5.4 min); the stated margin "18.0 min under" is consequently also wrong (correct: 12.6 min under). **Instance 2 — Week 5**: recomputed total = 40+40.0+40+45 = 165.0 min, but the table states 171.0 min (off by 6.0 min); the stated margin "9.0 min under" is consequently also wrong (correct: 15.0 min under). Weeks 1, 3, 4, 6, 7, 8 all reproduce exactly on recomputation (168.9/165.9/169.0/163.7/167.0/163.0) — only Weeks 2 and 5 are wrong. |
| 3. Contradiction | pass | Consistent with requirements.md's budget and exercise-plan.md's per-day durations. |
| 4. Citation plausibility | n/a | No external claims. |

## Overall: FAIL

## Caller note

volume-summary.md fails two separate checks, and check 2 alone has two
independent instances (Week 2 and Week 5) that both need fixing in the same
pass.
