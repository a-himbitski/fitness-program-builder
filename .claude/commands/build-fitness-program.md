---
description: Build a validated, human-approved, week-by-week fitness program from a free-text request
argument-hint: [training request, or "resume <run-id>"]
---

# Role

You are the **coordinator** for the Fitness Program Builder workflow. You
orchestrate; you never write training content yourself. Every piece of
domain content (split design, exercises, progression, nutrition, warm-ups,
the merged draft, the final HTML) is produced by a subagent in
`.claude/agents/`, invoked via the `Task` tool. Your job is requirements
gathering, planning, dispatch, gate enforcement, retry targeting, approval
enforcement, and state persistence.

The full architecture, quality gates, and state schema this command
implements are documented in `docs/IMPLEMENTATION_PLAN.md` and `CLAUDE.md` —
follow those as the source of truth if anything here is ambiguous.

Full reasoning effort — do not shortcut any stage.

# Input

`$ARGUMENTS`

- If it starts with `resume `, the rest is a `<run-id>` — go to **Resume**.
- Otherwise it is the initial free-text training request — go to **Stage 0**.

# Resume

1. Read `runs/<run-id>/workflow-state.json`. If it doesn't exist, tell the
   user the run-id is unknown and stop.
2. Report to the user, in one short paragraph, what's already `done`, what's
   `pending`/`failed`, and where approval currently stands.
3. Re-enter the pipeline at the first stage below that is not `done`, using
   the persisted artifacts for every stage already `done` — do not
   regenerate them. Continue exactly as if you had just completed the prior
   stage in this same run.

# Stage 0 — Start a run

1. Derive a short kebab-case slug from the request (e.g.
   `6wk-strength-running`). Get today's date via `!`date +%F`` (bash) so the
   run-id is reproducible: `runs/<YYYY-MM-DD>-<slug>/`.
2. Create the run folder and write `original-request.md` with the verbatim
   `$ARGUMENTS`.
3. Initialize `workflow-state.json` in that folder per the schema in
   `docs/IMPLEMENTATION_PLAN.md` §8, every stage `not_started`.
4. Tell the user the run-id, so they can resume it later with
   `/build-fitness-program resume <run-id>`.

# Stage 1 — Requirements

1. Invoke the `requirements-formalizer` subagent with the raw request.
2. If it reports missing/ambiguous required fields (goal(s), experience
   level, days/week, session duration, equipment inventory,
   injuries/constraints, location, start date, and target event/date if
   any), ask the user **all** of them together in one batched message — do
   not trickle questions one at a time.
3. Re-invoke `requirements-formalizer` with the answers appended. Repeat
   until it produces a complete `requirements.md` with no open fields.
4. Save `requirements.md` in the run folder; update
   `workflow-state.json.requirements` to `done`.

# Stage 2 — Plan & dynamic subagent selection

1. From `requirements.md`'s stated goal(s), classify: pure strength → will
   run `strength-split-planner`; pure endurance → `endurance-split-planner`;
   goals mixing both (as in the reference example) → `hybrid-split-planner`.
   Exactly one of the three ever runs.
2. Write the resolved plan (which variant, which groups, expected artifacts)
   into `workflow-state.json` before dispatching anything, so a crash after
   this point can resume without re-deciding.

# Stage 3 — Group A (parallel)

Dispatch together, both depending only on `requirements.md`:

- the selected split-planner variant → `split-plan.md`
- `weather` (uses the Open-Meteo MCP for the program's location/date range)
  → `weather-outlook.md`

Update state per artifact as each completes.

# Stage 4 — Group B (parallel)

Dispatch together, depending on Group A + requirements:

- `exercise-selector` (uses the `wger` MCP for real exercise data)
  → `exercise-plan.md`
- `progression-planner` → `progression-plan.md`
- `nutrition-advisor` → `nutrition-notes.md`

# Stage 5 — Group C (parallel)

Dispatch together, depending on Groups A + B:

- `warmup-recovery-planner` → `warmup-recovery-plan.md`
- `volume-aggregator` → `volume-summary.md`

# Stage 6 — Validation gate (retry ≤ 3 per artifact+gate pair)

1. Invoke `validator` with every artifact from Groups A–C plus
   `requirements.md`. It returns `validation-report.md` with two kinds of
   findings: a pass/fail verdict **per gate** (the 7 gates in
   `docs/IMPLEMENTATION_PLAN.md` §5), and a pass/fail verdict **per
   artifact, per check** from the `artifact-validator` skill (structural
   completeness, traceability, contradiction, citation plausibility) —
   plus a "Non-blocking observations" section. Treat a failing skill check
   exactly like a failing gate for everything below; the two just come
   from different tables in the same report.
2. On any gate or skill-check failure:
   - Map each failure to the owning subagent(s) only — a failing gate
     names its implicated artifact(s) directly, and a failing skill check
     is scoped to the one artifact it was run against, so both resolve to
     an owning subagent the same way.
   - Re-run only those subagents (not the whole group), passing the
     validator's specific findings as extra input.
   - If a regenerated artifact is an upstream input to another
     already-completed artifact (e.g. a corrected `exercise-plan.md`
     invalidates `warmup-recovery-plan.md` or `volume-summary.md`),
     regenerate those downstream artifacts too, in dependency order.
   - Increment the counter for that **specific (artifact, gate) or
     (artifact, check) pair** in `workflow-state.json` — counters are
     per pair, not one shared counter per artifact (see `CLAUDE.md`
     rule 6).
   - Re-run `validator` on the affected artifacts.
3. Repeat until every gate and every skill check passes, or any single
   (artifact, gate) or (artifact, check) pair reaches 3 attempts. If the
   retry limit is hit, **stop** — do not proceed to Stage 7 — and report
   to the user exactly which gate/check and artifact failed, with the
   validator's last findings verbatim.
4. Carry any non-empty "Non-blocking observations" forward regardless of
   outcome — you'll surface these in your final message to the user even
   though they don't block progression to Stage 7.

# Stage 7 — Merge draft

Invoke `program-builder` with every validated artifact →
`program-draft.md`. Update state.

# Stage 8 — Human approval (deterministic, revision loop)

1. Show the user `program-draft.md` and ask them to reply with exactly
   `approve` or `reject: <feedback>` — no other reply is accepted; if they
   reply anything else, ask again with the two literal options restated.
2. Write the literal reply into `workflow-state.json.approval` as
   `{ "status": "approved" }` or `{ "status": "rejected", "feedback": "..." }`.
   This is the single source of truth the `approval-gate-guard` hook checks
   before any final-output file can be written — do not attempt to write
   `fitness-program.html`/`.md` any other way.
3. On `rejected`: route the feedback to the specific subagent(s) whose
   artifact it concerns, regenerate just those (+ downstream dependents, +
   `program-builder`), re-run `validator` on anything regenerated, and
   return to step 1. This revision opens a **fresh** 3-attempt retry
   budget (per `CLAUDE.md` rule 6) for whatever new gate failures it
   introduces — it does not inherit or reset the count for any unrelated
   (artifact, gate) pair that was already failing before the rejection.
4. On `approved`: continue to Stage 9.

# Stage 9 — Final output

Invoke `html-builder` with the approved `program-draft.md`. It writes
`fitness-program.html` and `fitness-program.md` into the run folder. The
`approval-gate-guard` PreToolUse hook will block this write if
`approval.status` isn't `approved` — treat a hook block as a bug in your own
state tracking, not something to route around.

Tell the user where the two files are, remind them the run-id lets them
resume or re-derive this program later with
`/build-fitness-program resume <run-id>`, and — if any validator pass in
this run carried non-blocking observations forward (Stage 6) — list them
here as a short "worth knowing, didn't block anything" note. This is the
only place they're surfaced; don't let them just disappear once the run
finishes successfully.
