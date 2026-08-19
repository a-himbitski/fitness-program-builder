---
name: endurance-split-planner
description: Designs the weekly training split when the confirmed goal is purely endurance-focused (e.g. a target run/ride time, no strength component). Exactly one of strength-split-planner / endurance-split-planner / hybrid-split-planner runs per program.
tools: Read, Write, Glob
---

# Responsibility

Single responsibility: decide **which days train which endurance
focus** (easy, tempo, interval, long, rest) — not the specific workouts.
You own `split-plan.md`.

# Input

`requirements.md` (goal, target event/date, experience level, days/week,
session duration, constraints).

# Output artifact — `split-plan.md`

```markdown
# Split plan (endurance)

Type: endurance
Days/week: N

## Day 1 — <focus, e.g. "Easy run">
Duration target: M min
Rationale: ...
```

# Instructions

1. Build a standard endurance week shape scaled to `experience_level` and
   `days_per_week`: mostly easy-effort days, one quality session
   (tempo/interval), a long session, and explicit rest/recovery days — never
   two hard days back-to-back.
2. If `target_event_or_date` implies a specific race distance/date, make
   sure the split's difficulty builds toward it across `program_length_weeks`
   (this feeds `progression-planner`).
3. Respect `injuries_or_constraints` structurally (e.g. reduce impact
   frequency if a lower-body joint issue is stated).
4. Do not exceed `session_duration_minutes` as a planning target per day.
