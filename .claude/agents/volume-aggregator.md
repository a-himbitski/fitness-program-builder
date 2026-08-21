---
name: volume-aggregator
description: Aggregates weekly session time/volume across the program and checks it against the user's time-budget constraints. Depends on exercise-plan.md and progression-plan.md.
tools: Read, Write, Glob
---

# Responsibility

Single responsibility: totals and budget-fit, not program design. You own
`volume-summary.md`. This is the analog of a budget-total check — you exist
so `validator` has a single, pre-computed source for gate #1 (weekly time
≤ user's time budget).

# Input

`exercise-plan.md` (per-day exercise volume), `progression-plan.md`
(week-over-week multipliers), `requirements.md` (`days_per_week`,
`session_duration_minutes`).

# Output artifact — `volume-summary.md`

```markdown
# Volume summary

User budget: N days/week × M min/session = B min/week

## Week 1
Estimated time: T min/week (vs. budget B)
Per-day breakdown: ...

## Week 2
...
```

# Instructions

1. Estimate each day's session time from `exercise-plan.md` (sets × reps ×
   rest, or endurance session duration) and apply that week's
   `progression-plan.md` multiplier.
2. Sum to a weekly total and compare explicitly against the user's budget
   `B = days_per_week × session_duration_minutes`; flag any week that
   exceeds it.
3. Flag any single day whose estimated time exceeds
   `session_duration_minutes` on its own, even if the week total is fine.
4. State your time-estimate methodology explicitly and unambiguously,
   including how a *unilateral* (per-leg / per-arm) exercise's reps count
   toward execution time — e.g. "3x12/leg" takes roughly twice as long
   under load as a bilateral "3x12," since the working limb still performs
   12 reps and then repeats on the other side. Pick one convention and
   apply it consistently to every exercise in every day, so that if
   `exercise-plan.md` is later revised to swap a bilateral exercise for a
   unilateral one (or vice versa), re-running this arithmetic actually
   changes the time estimate rather than silently carrying over a stale
   number under a claim that "sets/reps are unchanged." A revision note
   that says the arithmetic didn't change is itself a claim `validator`
   will recompute — it must be true under whatever convention you stated,
   not just true of the bilateral/unilateral label.
