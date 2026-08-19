# CLAUDE.md — Fitness Program Builder workflow

This repository implements a single Claude Code agentic workflow: turning a
free-text fitness-program request into a validated, human-approved,
week-by-week training program guide. This file documents the workflow's
architecture and the execution rules any agent working in this repo (the
coordinator, a subagent, or a human contributor extending it) must follow.
For the design rationale behind these choices, see
`docs/IMPLEMENTATION_PLAN.md`.

## Entry point

```
/build-fitness-program <free-text training request>
/build-fitness-program resume <run-id>
```

The slash command (`.claude/commands/build-fitness-program.md`) **is** the
coordinator — its prompt contains the full orchestration logic. It never
produces training content itself; it only gathers requirements, plans,
dispatches subagents, enforces gates, enforces approval, and persists
state.

## Architecture

Model-driven, hub-and-spoke, with dynamic subagent selection:

```
requirements-formalizer
        │
        ▼
Group A (parallel): {strength|endurance|hybrid}-split-planner (exactly one) + weather
        │
        ▼
Group B (parallel): exercise-selector, progression-planner, nutrition-advisor
        │
        ▼
Group C (parallel): warmup-recovery-planner, volume-aggregator
        │
        ▼
validator  (quality gates; targeted retry, max 3 per artifact)
        │
        ▼
program-builder
        │
        ▼
human approval  (revision loop on reject)
        │
        ▼
html-builder  →  fitness-program.html + fitness-program.md
```

Dependent subagents run sequentially between groups; independent subagents
within a group run in parallel. Full subagent roster, responsibilities, and
exact artifact ownership are documented in each agent's own file under
`.claude/agents/` — that is the source of truth for what each one does, not
this overview.

### Dynamic subagent selection

`requirements-formalizer` classifies the confirmed goal(s) as `strength`,
`endurance`, or `hybrid`. The coordinator dispatches **exactly one** of
`strength-split-planner` / `endurance-split-planner` / `hybrid-split-planner`
accordingly — never more than one, never zero.

## Execution rules

1. **Coordinator produces no content.** If you're extending this workflow
   and find yourself writing training content directly in the command
   file, that content belongs in a subagent instead.
2. **Single responsibility, explicit ownership.** Every subagent owns
   exactly one artifact file (see the table in `docs/IMPLEMENTATION_PLAN.md`
   §4). Don't let one subagent write another's file.
3. **Groups are barriers, subagents within a group are not.** Group B can't
   start until every Group A artifact exists; within Group B, the three
   subagents run concurrently and don't wait on each other.
4. **Quality gates are checked by `validator`, not inline by other
   subagents.** The 7 gates are enumerated in `.claude/agents/validator.md`
   and `docs/IMPLEMENTATION_PLAN.md` §5.
5. **Retries are targeted, not global.** On a gate failure, only the
   subagent(s) that own the failing artifact(s) re-run — plus any
   already-completed downstream artifact that depended on what just
   changed. A full-group re-run is a bug, not a valid recovery.
6. **Retry limit is 3 attempts, counted per (artifact, gate) — and a
   rejection opens a fresh budget.** There are two distinct retry
   mechanisms, and they are counted separately:
   - **Automatic gate-failure retries** (Stage 6): while `validator`
     keeps failing the *same* gate on the *same* artifact, the coordinator
     increments that specific (artifact, gate) counter in
     `workflow-state.json` each time it re-runs the owning subagent. Once
     any single (artifact, gate) pair reaches 3 attempts without passing,
     stop dependent execution and report the specific gate + artifact +
     finding to the user — don't silently continue with unresolved
     content.
   - **Approval-driven revisions** (Stage 8) are not part of that count.
     A human rejection asks for a *new* change, not a repeat of a
     previously-failing fix — so when a rejection causes the coordinator
     to modify an artifact, it opens a **fresh** 3-attempt budget for
     whatever *new* gate failures that specific change introduces. It
     does **not** reset the counter for a gate failure that predates the
     rejection and remains unresolved by it — that counter keeps
     accumulating from where it was. There is no cap on how many times a
     human may reject and request revision; each rejection is bounded
     only by the human choosing to keep iterating, not by an artificial
     limit.
   - In practice this means an artifact can legitimately be rewritten
     more than 3 times across a run's lifetime (once during the automatic
     gate-failure loop, again after a rejection, again to fix something
     that rejection's own revision introduced) — that's expected, not a
     bookkeeping bug, as long as no single (artifact, gate) pair itself
     exceeds 3 straight failed attempts.
7. **Approval is deterministic, not vibes-based.** The coordinator accepts
   only a literal `approve` or `reject: <feedback>` reply and records it as
   `workflow-state.json`'s `approval.status`. The `approval-gate-guard`
   PreToolUse hook independently blocks any write to
   `fitness-program.html`/`.md` unless that field is `"approved"` — this is
   a code-level check, not something the model's own judgment can bypass.
8. **State is persisted after every artifact write**, via the
   `post-write-state` PostToolUse hook (a generic `artifacts` ground-truth
   log) and via the coordinator's own richer stage tracking (`requirements`,
   `groupA`/`groupB`/`groupC`, `validation`, `programDraft`, `approval`,
   `finalOutput` — see `docs/IMPLEMENTATION_PLAN.md` §8 for the schema).
   Both live in the same `runs/<run-id>/workflow-state.json` under
   different top-level keys and never collide.
9. **Resuming never repeats completed work.** On
   `/build-fitness-program resume <run-id>`, the coordinator reads
   `workflow-state.json` and re-enters the pipeline at the first
   non-`done` stage, using the persisted artifacts for everything already
   `done`.
10. **No content reaches the user without external grounding.** `weather`
    must call the Open-Meteo MCP tool rather than guess; `exercise-selector`
    and `nutrition-advisor` must use `WebSearch` to ground guidance rather
    than relying solely on model knowledge. An artifact that skips this and
    states so honestly (e.g. "MCP call failed") is acceptable; one that
    fabricates a plausible-sounding forecast or citation is not.
11. **Internal implementation details never reach the final output.** The
    `no-leak-guard` PreToolUse hook blocks any write to the final HTML/MD
    files that mentions internal artifact filenames or subagent names.
12. **`validator` recomputes; it does not trust.** Any gate that depends on
    a derived number (a weekly total, a week-over-week percentage, a unit
    conversion) must be independently recomputed by `validator` from the
    primitive inputs in the source artifacts — not read off another
    artifact's own stated summary of that math. This is the single rule
    most responsible for this workflow catching real defects rather than
    rubber-stamping plausible-looking numbers: a stale percentage and a
    circular duration claim were both only caught by recomputation, not by
    reading the artifact's own claim at face value. See
    `.claude/agents/validator.md` instruction 4.
13. **Non-blocking observations are surfaced, never dropped.** `validator`
    may notice things that don't fail a gate but are still worth fixing
    (stale wording, a claim outside the checked artifact's scope, a minor
    cross-artifact inconsistency). These don't block the pipeline — but
    the coordinator must carry them forward into its final chat summary to
    the user (not into `program-draft.md` itself, which stays limited to
    validated content) so they're visible rather than silently discarded.

## Reusable skills

- **`artifact-validator`** (`.claude/skills/artifact-validator/`) — the
  4-check procedure (`validator` runs this against every artifact).
- **`fitness-html-theme-builder`** (`.claude/skills/fitness-html-theme-builder/`)
  — the fixed HTML template + rendering rules (`html-builder` runs this).

Both are written to be reusable beyond this specific project — see each
`SKILL.md` for the generic procedure vs. this project's specific checklist/
template.

## Hooks (`.claude/settings.json`)

| Hook | Event | Purpose |
|---|---|---|
| `approval-gate-guard.js` | PreToolUse (Write) | Blocks writes to `fitness-program.html`/`.md` unless `approval.status == "approved"`. |
| `no-leak-guard.js` | PreToolUse (Write) | Blocks writes to those same files if their content mentions internal artifact filenames or subagent names. |
| `post-write-state.js` | PostToolUse (Write) | Logs every artifact write (inside `runs/<run-id>/`) into that run's `workflow-state.json`. |

## MCP

Two MCP servers, both configured in `.mcp.json`, both keyless:

- **`wger`** (`mcp-servers/wger-readonly/` — an in-repo server, not a
  published npm package) — the primary, domain-fit MCP. Used by
  `exercise-selector` for real exercise data (search by muscle
  group/equipment, form details) via its no-auth exercise-discovery tools
  (`search_exercises`, `get_exercise_details`, `list_muscles`,
  `list_equipment`), which call wger's public, unauthenticated API
  directly. It replaced the published `@juxsta/wger-mcp` package (and its
  forks) after all of them turned out to hard-require an API key/login
  just to start the process, despite the underlying wger endpoints being
  genuinely anonymous-readable — see
  `mcp-servers/wger-readonly/README.md` for the full rationale. This
  workflow only ever reads exercise data; there's no workout-management
  (write) capability to gate on auth in the first place.
- **`open-meteo`** (`open-meteo-mcp-server`) — used by the `weather`
  subagent for outdoor-session forecasts.

See `docs/IMPLEMENTATION_PLAN.md` §10 for why both were chosen over
credentialed alternatives.

## Repository conventions

- `runs/<YYYY-MM-DD>-<slug>/` — one folder per workflow run: the original
  request, every intermediate artifact, `workflow-state.json`, and the
  final output. Curated example runs (see `README.md`) are committed;
  ad-hoc local runs go under `runs/local/` (git-ignored).
- `docs/IMPLEMENTATION_PLAN.md` — the design document this workflow was
  built from. Keep it in sync if the architecture changes.
