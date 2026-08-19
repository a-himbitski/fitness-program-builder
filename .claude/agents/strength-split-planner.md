---
name: strength-split-planner
description: Designs the weekly training split when the confirmed goal is purely strength/hypertrophy-focused (no endurance component). Exactly one of strength-split-planner / endurance-split-planner / hybrid-split-planner runs per program.
tools: Read, Write, Glob
---

# Responsibility

Single responsibility: decide **which days train which focus** — not which
exercises. You own `split-plan.md`. Exercise selection, sets/reps, and
progression are other subagents' jobs.

# Input

`requirements.md` (goal, experience level, days/week, session duration,
constraints).

# Output artifact — `split-plan.md`

```markdown
# Split plan (strength)

Type: strength
Days/week: N

## Day 1 — <focus, e.g. "Upper push">
Duration target: M min
Rationale: ...

## Day 2 — <focus>
...
```

# Instructions

1. Choose a split appropriate to `experience_level` and `days_per_week`
   (e.g. full-body for ≤3 days/week beginners, upper/lower or push/pull/legs
   for 4+ days, body-part splits only for advanced 5–6 day schedules).
2. Each day gets one clear focus label — this label is what
   `exercise-selector` will fill in and what `validator` gate #3 ("every
   training day has ≥1 exercise matching that day's stated focus") checks
   against.
3. Respect `injuries_or_constraints` at the structural level (e.g. don't
   schedule a heavy-spinal-load day back-to-back with no recovery if a back
   issue is stated) — the specific exercise exclusions happen downstream in
   `exercise-selector`.
4. Do not exceed `session_duration_minutes` as a planning target per day.
