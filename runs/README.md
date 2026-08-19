# Sample runs

Three complete workflow executions, kept here to demonstrate the workflow
handling different scenarios end-to-end. Each folder contains the original
request, every intermediate artifact, the validator's report(s),
`workflow-state.json`, and the final `fitness-program.html`/`.md`.

**Provenance note, in the interest of not overstating what's been proven:**
`hypertrophy-strength` and `5k-endurance` were constructed by hand to
document specific validator/retry behaviors precisely (see the
per-run notes below) — their `workflow-state.json` doesn't carry the
`post-write-state` hook's own ground-truth `artifacts` log, because they
predate a real Claude Code session ever being run against this repo.
`12wk-weight-loss-beginner` does **not** have that caveat: it's a genuine,
live end-to-end execution — its `workflow-state.json`'s `artifacts` map
has real hook-written timestamps for every file, its gate-1 retry actually
happened rather than being narrated, and it's the run that closes the
"still unverified" gap `docs/IMPLEMENTATION_PLAN.md` §15 flagged (hooks
firing, wger/MCP tools resolving, and a stalled run actually being carried
to completion, all for real).

The two hand-constructed runs were later re-touched once: (a)
`requirements-formalizer`, `validator`, and the coordinator's retry/approval
rules were refined after drafting these once (see
`docs/IMPLEMENTATION_PLAN.md` §15), and (b) the `wger` MCP was added
alongside Open-Meteo, so `exercise-selector` was re-run against real wger
exercise data. `validation-report.md` in each folder reflects the final,
post-refinement state; `workflow-state.json`'s `validation.history` keeps
the full sequence of what failed and why.

## `2026-09-01-hypertrophy-strength/` — clean run with a quality-gate retry

Pure strength/hypertrophy goal, no injuries, full gym access — routes to
`strength-split-planner`. Attempt 1's `exercise-plan.md` used the same
primary lift (Barbell Back Squat) on two different lower-body days,
failing gate 2 (no duplicate primary lift). The coordinator routed the fix
to `exercise-selector` only; the two downstream artifacts that depended on
Day 4's exercise selection (`warmup-recovery-plan.md`, `volume-summary.md`)
were regenerated to match. Attempt 2 passed all 7 gates. Later rebuilt
with real wger-sourced exercise names/equipment (attempt 3) — several
exercises were renamed or re-equipped to match real database entries
(e.g. a cable shoulder press that doesn't exist in wger's data was
substituted with a real barbell press); still passes all 7 gates.
Approved without a rejection.

## `2026-09-07-5k-endurance/` — a "clean" run that turned out not to be

Pure endurance goal (5k time target, with a stated baseline: 26:00 →
sub-24:00) with a fully outdoor, no-equipment program — routes to
`endurance-split-planner`. This run **originally passed all 7 gates on
the first attempt** and was recorded as the "no retries" example. It
isn't anymore: once `validator` was updated to mandatorily recompute
derived numbers from primitives instead of trusting an artifact's own
stated summary (`CLAUDE.md` rule 12 — added after a real defect was found
in the `injury-hybrid` run below), re-checking this run's original
artifacts surfaced a genuine, previously-missed gate-6 failure — Day 3's
week-by-week interval distance jumped 20–33% in several weeks, well over
the 10% cap, which the artifact's own abstract "load index" summary had
been masking. Fixed by holding Day 3's interval distance exactly flat
every week (5 × 800 m, always) and carrying all progression through pace
and recovery-jog trimming instead — see `exercise-plan.md`'s and
`progression-plan.md`'s revision notes. Re-validated with full
recomputation and confirmed passing. Kept in this repo specifically
*because* it demonstrates a rule catching something a less rigorous check
would have missed, which is more valuable here than a genuinely
zero-friction run would have been. (`CLAUDE.md` rule 12 — mandatory
recomputation from primitives — was added after this class of defect,
an artifact's own composite summary masking a real gate violation, first
turned up in an earlier draft of this workflow's rules.)

## `2026-08-19-12wk-weight-loss-beginner/` — a genuine live run, gate-1 retry and all

Beginner, weight-loss goal (lose 10 kg over 12 weeks), 2 days/week at 90
min/session, full commercial-gym access, no stated injuries — routes to
`hybrid-split-planner` (resistance + cardio, since a pure fat-loss goal
with no stated strength/endurance preference defaults to a mix). This is
the one run in this set produced by an **actual, live Claude Code
session** rather than hand-constructed to illustrate a rule: its
`workflow-state.json`'s `artifacts` map carries real `post-write-state`
hook timestamps for all 12 written files, and its retry below really
happened rather than being narrated after the fact.

The run originally stalled: attempt 1 failed **gate 1** (time budget) —
`volume-aggregator` found several weeks' Day 1/Day 2 totals pushing past
the 90-minute per-session cap once warm-up/cool-down was included. The
coordinator's targeted retry re-ran only `progression-planner` and
`volume-aggregator` (not the full groups) — holding Day 1's strength sets
flat at 2/week instead of ramping to 3, and decoupling cardio-minute
progression from set-count growth. Attempt 3 passed all 7 gates; the user
approved without a rejection, and `html-builder` produced the final
output. `validator` also surfaced two non-blocking observations (a stale
"3 sets" baseline left in `exercise-plan.md` that `progression-plan.md`'s
rewrite superseded, and a note that the progression plan's "load index" is
a subjective composite rather than a pure primitive) — both carried
forward per `CLAUDE.md` rule 13 rather than silently dropped.

This is also the one run that actually demonstrates the workflow picking
a stalled program back up and carrying it through to a finished,
approved output — the other two runs in this set were already `done` by
the time they were captured here.

## Reproducing or resuming these runs

Each folder's `original-request.md` is exactly what you'd pass to
`/build-fitness-program`. To resume any of them (e.g. after checking out
this repo fresh), run `/build-fitness-program resume <folder-name>` — the
coordinator reads that folder's `workflow-state.json` and continues from
there. All three are already `done`, so a resume should simply report that
nothing remains to do.
