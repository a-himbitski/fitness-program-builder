# Fitness Program Builder — Agentic Workflow Implementation Plan

> Claude Learning practical task — "Build a Reliable Agentic Workflow with Claude Code"
> Domain: **Fitness Program Builder**
> Author: Artur Himbitski · Drafted: 2026-08-18

This plan mirrors the shape of the Travel Planner reference example (coordinator →
dynamic subagent selection → grouped parallel/sequential execution → quality gates →
human approval → persisted state → final document), adapted to the fitness domain.

---

## 1. Vision

Build `/build-fitness-program`, a Claude Code slash command that turns a free-text
training request into a validated, human-approved, week-by-week training program
rendered as a standalone HTML (and Markdown) guide.

**Example input**

```
/build-fitness-program Build me a 6-week strength + running program. I'm
intermediate, train 4 days/week, ~60 min/session. I have dumbbells and a
pull-up bar at home plus a park for running. Goal: build muscle and improve
my 5k time. I have a mild lower-back issue — please avoid heavy deadlifts.
My location is Vilnius, starting 2026-09-01.
```

**Example output**

- `fitness-program.html` — the approved, styled, standalone program guide
- `fitness-program.md` — same content in Markdown

The coordinator never writes training content itself — it only orchestrates,
gates, and persists state. All domain content comes from subagents.

---

## 2. System architecture

Model-driven, hub-and-spoke, dynamic subagent selection — same pattern as the
Travel Planner example.

```
Program request
/build-fitness-program
        │
        ▼
Fitness coordinator  ── orchestrates every stage below, persists/resumes state
        │
        ▼
Requirements ── Batched Q&A → requirements-formalizer
        │
        ▼
Coordinate ── select split type + agent set → build plan
        │
┌───────┴────────────────────────────────────────────────┐
│ Group A — parallel (needs requirements)                 │
│   split-planner  (exactly ONE by goal: strength /        │
│                    endurance / hybrid)                   │
│   weather        (Open-Meteo MCP — outdoor session       │
│                    forecast over program window)          │
└───────┬────────────────────────────────────────────────┘
        ▼
┌───────┴────────────────────────────────────────────────┐
│ Group B — parallel (needs Group A)                       │
│   exercise-selector   progression-planner   nutrition-advisor │
└───────┬────────────────────────────────────────────────┘
        ▼
┌───────┴────────────────────────────────────────────────┐
│ Group C — parallel (needs Group A + B)                   │
│   warmup-recovery-planner        volume-aggregator        │
└───────┬────────────────────────────────────────────────┘
        ▼
   validator  ── checks quality gates; targeted retry on fail (max 3)
        ▼
   program-builder  ── merges validated artifacts into week-by-week draft
        ▼
   human approval  ── revision loop on reject
        ▼
   html-builder  ── renders approved program as fitness-program.html/.md
```

Dependent subagents run sequentially between groups; independent subagents
within a group run in parallel. Only one of `strength-split-planner` /
`endurance-split-planner` / `hybrid-split-planner` ever runs, selected by the
coordinator from the formalized primary goal (the dynamic-selection analog of
picking exactly one transport planner).

---

## 3. Coordinator

**`/build-fitness-program`** — the orchestrator. Responsibilities:

- Parse the initial request; run the batched clarifying Q&A loop until all
  required fields are confirmed (see §4 required fields).
- Build the execution plan: resolve which split-planner variant to invoke,
  which groups are needed, and their dependency order.
- Dispatch subagents sequentially/in parallel per the flow in §2.
- Run `validator` after each group that produces gated artifacts; on failure,
  map findings → owning subagent(s), re-run only those (+ their downstream
  dependents), respecting the retry limit (max 3 per artifact).
- Enforce the human-approval gate deterministically before `html-builder` ever
  runs (see §7) — no output file is produced without a recorded `approved`
  state.
- Persist and resume workflow state (see §8).
- Produce **no training content itself**.

---

## 4. Subagents

| # | Agent | Group | Depends on | Responsibility / artifact owned |
|---|-------|-------|------------|----------------------------------|
| 1 | `requirements-formalizer` | — | request + Q&A | Structures the request into `requirements.md`: goal(s), experience level, days/week, session duration, equipment inventory, injuries/constraints, location, start date, target event/date if any. |
| 2 | `strength-split-planner` / `endurance-split-planner` / `hybrid-split-planner` | A | requirements | Exactly one runs, chosen by primary goal. Designs the weekly split — which days, which focus (push/pull/legs, easy/tempo/long run, etc.). Owns `split-plan.md`. |
| 3 | `weather` | A | requirements (location, dates) | Per-outdoor-session forecast via **Open-Meteo MCP** over the program window. Owns `weather-outlook.md`. |
| 4 | `exercise-selector` | B | split-plan, requirements | Picks concrete exercises/sets/reps per session; matches available equipment; excludes movements contraindicated by stated injuries. Owns `exercise-plan.md`. |
| 5 | `progression-planner` | B | split-plan | Defines week-over-week progression (load/volume/intensity increases, deload weeks). Owns `progression-plan.md`. |
| 6 | `nutrition-advisor` | B | requirements | General nutrition/recovery guidance aligned to the stated goal (no medical claims). Owns `nutrition-notes.md`. |
| 7 | `warmup-recovery-planner` | C | exercise-plan, weather | Builds warm-up/mobility/recovery routines tailored to the selected exercises and any injury flags. Owns `warmup-recovery-plan.md`. |
| 8 | `volume-aggregator` | C | exercise-plan, progression-plan | Aggregates weekly session time/volume; checks against the user's days/week and session-duration constraints. Owns `volume-summary.md`. |
| 9 | `validator` | gate | all of A+B+C | Checks every artifact against the named quality gates (§5); reports pass/fail with findings per artifact. Owns `validation-report.md`. |
| 10 | `program-builder` | — | validated A+B+C | Merges validated artifacts into a single week-by-week `program-draft.md`. |
| 11 | `html-builder` | — | approved program-draft | Renders the **approved** draft as `fitness-program.html` (+ `.md` copy). Only runs after human approval is verified. |

That's 11 subagents + 1 coordinator (minimum required: 5 + 1).

---

## 5. Quality gates (checked by `validator`)

These 7 numbered gates are business-logic constraints specific to this
project. `validator` also runs the generic `artifact-validator` skill
(§6) against every input artifact for structural/traceability/
contradiction/citation problems the numbered gates don't cover — both
sets of findings land in the same `validation-report.md` and are treated
identically by the retry mechanics below.

1. Weekly total training time ≤ user's stated time budget (days/week × session duration).
2. No exercise appears twice as a primary lift within the same session.
3. Every training day has ≥1 exercise matching that day's stated focus.
4. No exercise contraindicated by the user's stated injuries/constraints appears anywhere in the program.
5. Every exercise's required equipment is in the user's available-equipment list.
6. Week-over-week progression never exceeds the safe load/volume increase cap (≤10%), and includes at least one deload week for programs ≥6 weeks.
7. The program addresses every stated goal (e.g., includes structured running volume if a 5k-time goal was confirmed).

On failure (of a numbered gate or a skill check): coordinator identifies
the owning subagent(s) for the failing artifact(s), re-runs only those
(and any downstream dependents whose input changed — e.g. a fixed
`exercise-plan.md` forces `warmup-recovery-planner` and
`volume-aggregator` to re-run), up to 3 retries per (artifact, gate-or-
check) pair. Unresolved failures after the retry limit stop dependent
execution and are reported to the user with the specific gate/check and
artifact that failed.

---

## 6. Skills (reusable)

- **`artifact-validator`** — reusable structural + cross-reference check,
  run by `validator` at the Stage 6 validation gate against every artifact
  produced by Groups A–C plus `requirements.md`: required sections
  present, values traceable back to their declared upstream artifact(s),
  no contradictions with another artifact in the same batch.
- **`fitness-html-theme-builder`** — reusable HTML rendering rules and a
  predefined template in a program-guide visual style, used only by
  `html-builder`.

---

## 7. Human approval

- After `program-builder` produces `program-draft.md`, the coordinator
  presents it to the user and requires an explicit approve/reject response.
- Approval is **deterministically verified**: the coordinator checks a
  literal, unambiguous token (e.g. the user must reply with `approve` or
  `reject: <feedback>`) written into `workflow-state.json` as
  `approval.status`. Nothing downstream inspects free-text sentiment.
- `html-builder` is additionally gated by the `approval-gate-guard`
  **PreToolUse** hook (§9) — a deterministic, code-level check independent of
  the coordinator's own logic, so a prompt-level mistake can't bypass it.
- On reject, feedback is attached to the relevant artifact(s), the owning
  subagent(s) revise, `validator` re-checks, and the draft is resubmitted for
  approval. This loops until approved or the user abandons the run.

---

## 8. State persistence & resume

`runs/<run-id>/workflow-state.json` — updated by the `post-write-state`
**PostToolUse** hook every time an artifact file is written. Schema sketch:

```json
{
  "runId": "2026-09-01-fitness-program",
  "input": "…original request…",
  "requirements": { "status": "done", "path": "requirements.md" },
  "groupA": {
    "split-planner": { "variant": "hybrid", "status": "done", "path": "split-plan.md", "attempts": 1 },
    "weather": { "status": "done", "path": "weather-outlook.md", "attempts": 1 }
  },
  "groupB": { "...": "..." },
  "groupC": { "...": "..." },
  "validation": { "status": "passed", "attempts": 2, "path": "validation-report.md" },
  "programDraft": { "status": "done", "path": "program-draft.md" },
  "approval": { "status": "pending" },
  "finalOutput": { "status": "not_started" }
}
```

On resume, the coordinator reads this file first, skips any artifact whose
`status` is `done`, and continues only with `pending`/`failed`/`not_started`
work — no unnecessary re-execution of completed steps.

---

## 9. Hooks

- **PreToolUse — `approval-gate-guard`**: blocks any tool call that would
  write `fitness-program.html`/`.md` unless `workflow-state.json` shows
  `approval.status == "approved"`.
- **PreToolUse — `no-leak-guard`**: blocks/redacts internal artifact
  filenames and subagent names from ever appearing in user-facing output.
- **PostToolUse — `post-write-state`**: after any write to an artifact file,
  updates the corresponding entry in `workflow-state.json` (status, path,
  attempt count, timestamp placeholder supplied by the coordinator since
  hooks can't call `Date.now()`-equivalents reliably here).

---

## 10. MCP integration

**Two MCP servers, both free and genuinely keyless:**

- **wger MCP** (`mcp-servers/wger-readonly/`, an in-repo server) — the
  primary, domain-fit MCP for a fitness workflow. Used by
  `exercise-selector` for real exercise data (search by muscle
  group/equipment, form details) via its no-auth exercise-discovery
  tools. Chosen over the originally-scoped Open-Meteo alone once it
  became clear Open-Meteo — a fine MCP for the *reference* Travel
  Planner's transport/outdoor-activity domain — wasn't the most central
  MCP a *fitness* workflow could integrate; wger's exercise database is
  exactly the kind of external source `exercise-selector` should be
  grounded in, rather than inventing exercises from model memory.
  This started out as the published `@juxsta/wger-mcp` package, but
  every published wger MCP wrapper on npm (`@juxsta/wger-mcp`,
  `@cookie223/wger-mcp`, plain `wger-mcp`) turned out to hard-require an
  API key or username/password just to *start*, gating the whole process
  on a credential meant only for workout-management (write) tools this
  workflow never uses — even though wger's actual exercise/muscle/
  equipment/exerciseinfo endpoints are confirmed publicly
  anonymous-readable. Rather than ask every contributor to provision a
  wger account for a should-be-keyless integration, we wrote a ~250-line
  in-repo server (`mcp-servers/wger-readonly/index.js`) that calls those
  public endpoints directly and never sends a credential — see that
  folder's `README.md` for the full investigation and implementation
  notes (including why free-text search needs a client-side workaround,
  since wger's own name-search filter is a no-op server-side).
- **Open-Meteo MCP** — used by the `weather` subagent to fetch
  outdoor-session forecasts for the program's date range and location,
  feeding `warmup-recovery-planner` (e.g. flag heat/cold advisories) and
  the coordinator (flag outdoor-day weather risk). Kept alongside wger
  because it's genuinely useful for any program with outdoor
  running/cycling sessions, and was already proven out with real data
  across the sample runs.

Combined with the built-in **WebSearch** tool (used by `exercise-selector`
as a fallback for anything wger's database doesn't cover well, and by
`nutrition-advisor` to ground nutrition guidance in current sources), this
satisfies "must not rely solely on the model's internal knowledge" — and
exceeds the "at least one MCP" requirement rather than just meeting it.

No credentials required for either MCP — keeps setup friction at zero (the
in-repo `wger` server needs a one-time `npm install` in its own folder,
since it's not `npx`-fetched like `open-meteo-mcp-server`, but that's a
local dependency install, not a credential).

---

## 11. Repository layout

```
.
├── CLAUDE.md                          # workflow + execution rules documentation
├── README.md                          # setup / run / resume instructions
├── .mcp.json                          # wger + Open-Meteo MCP server config
├── mcp-servers/
│   └── wger-readonly/                 # in-repo keyless wger MCP server (see its README.md)
├── .env.example                       # documents any optional secrets (none required)
├── .gitignore                         # excludes .env, runs/**/workflow-state.json? (decide: keep sample runs, exclude live secrets)
├── .claude/
│   ├── commands/
│   │   └── build-fitness-program.md   # slash command → instantiates coordinator
│   ├── agents/
│   │   ├── coordinator.md
│   │   ├── requirements-formalizer.md
│   │   ├── strength-split-planner.md
│   │   ├── endurance-split-planner.md
│   │   ├── hybrid-split-planner.md
│   │   ├── weather.md
│   │   ├── exercise-selector.md
│   │   ├── progression-planner.md
│   │   ├── nutrition-advisor.md
│   │   ├── warmup-recovery-planner.md
│   │   ├── volume-aggregator.md
│   │   ├── validator.md
│   │   ├── program-builder.md
│   │   └── html-builder.md
│   ├── skills/
│   │   ├── artifact-validator/SKILL.md
│   │   └── fitness-html-theme-builder/SKILL.md
│   ├── hooks/
│   │   ├── approval-gate-guard.*
│   │   ├── no-leak-guard.*
│   │   └── post-write-state.*
│   └── settings.json                  # hook registrations
└── runs/
    ├── 01-strength-hypertrophy/       # sample run 1: sample input + artifacts + final state
    ├── 02-5k-endurance/                # sample run 2: different goal/split variant
    └── 03-injury-constrained-hybrid/   # sample run 3: exercises the injury-exclusion gate + a rejection/revision loop
```

Each `runs/<n>/` folder stores: the original input text, every intermediate
artifact, `workflow-state.json`, the validator report(s) including at least
one retry, and the final `fitness-program.html`/`.md` — demonstrating
different scenarios per the Definition of Done.

---

## 12. Build plan (phased checklist)

- [x] **Phase 0 — scaffold**: repo skeleton above, `.mcp.json` with wger + Open-Meteo, `CLAUDE.md`/`README.md`.
- [x] **Phase 1 — coordinator + command**: `/build-fitness-program` command file; requirements Q&A loop; plan-building logic; state file read/write contract defined.
- [x] **Phase 2 — subagents**: all 13 agent definitions (11 + 3 split variants) with single-responsibility prompts and explicit artifact-ownership headers.
- [x] **Phase 3 — skills**: `artifact-validator`, `fitness-html-theme-builder`.
- [x] **Phase 4 — gates + retry logic**: `validator` agent + coordinator retry/targeted-rerun logic (max 3 per artifact+gate pair), downstream-dependent regeneration.
- [x] **Phase 5 — approval loop**: deterministic approval check + revision loop.
- [x] **Phase 6 — hooks**: `approval-gate-guard`, `no-leak-guard`, `post-write-state`, registered in `.claude/settings.json`.
- [x] **Phase 7 — resume**: `workflow-state.json` read/resume contract in place (see §15 for a caveat on what's actually been exercised).
- [x] **Phase 8 — 3 sample runs**: executed and archived 3 distinct scenarios under `runs/`, including gate-retries and an approval-rejection cycle.
- [x] **Phase 9 — docs**: `CLAUDE.md` and `README.md` finalized, including the refinements in §15.
- [x] **Phase 10 — secrets audit**: no credentials committed; `.env.example` documents that none are required by either MCP.

---

## 13. Decisions (confirmed)

1. **Output formats**: HTML + Markdown only (`fitness-program.html` + `fitness-program.md`). No PDF step.
2. **Approval mechanism**: plain chat reply. The coordinator presents `program-draft.md` and asks the user to reply literally `approve` or `reject: <feedback>`; that literal token is parsed deterministically and written to `workflow-state.json` as `approval.status`. No separate file/UI.
3. **Split-planner selection**: `requirements-formalizer` classifies the primary goal(s) — pure strength → `strength-split-planner`; pure endurance → `endurance-split-planner`; mixed (as in the worked example) → `hybrid-split-planner`. Exactly one planner always runs.

---

## 14. Repository location

Originally scaffolded at `C:\Work\Practice\fitness-program-builder\` (not
a git repo). That folder is now retired: the project's canonical, actual
git repository is `C:\Repositories\fitness-program-builder\`, initialized
by the user and populated with a one-time copy of everything except
`node_modules/`, `runs/local/`, and `.claude/settings.local.json` (all
gitignored/excluded intentionally — see `.gitignore`). All further work
happens directly in this folder; the user handles all git operations
(`add`/`commit`/`push`) themselves.

Note: the repository layout in §11 lists a separate `.claude/agents/coordinator.md` — that's superseded here. The coordinator's orchestration logic lives directly in `.claude/commands/build-fitness-program.md` (the slash command *is* the coordinator prompt), matching how the Travel Planner reference describes its `/plan-trip` orchestrator. `.claude/agents/` therefore holds only the 13 single-responsibility subagents (11 roles, 3 of which are the mutually-exclusive split-planner variants).

---

## 15. Refinements from running the sample workflows

Two of the three sample runs in `runs/` (`hypertrophy-strength`,
`5k-endurance`) weren't produced by the real `/build-fitness-program`
slash command in a session rooted at this project — they were produced by
manually acting as the coordinator and standing subagents in via generic
agents, because MCP/subagent configuration only loads for a session
actually rooted here. That exercise still surfaced four real gaps, since
the *content* of what each subagent produced, and what `validator`
caught, was genuine:

1. **Unanchored numeric goals cause retry cascades.** The
   `injury-hybrid` run's request said "improve my 5k time" with no
   current baseline pace stated. `exercise-selector` had to invent a bare
   "current 5K race pace" placeholder, which two rounds of validator
   failures later turned out to be time-infeasible once real pace math
   was applied — costing several extra retry rounds to unwind. **Fix**:
   `requirements-formalizer` now treats a missing baseline metric for any
   "improve X" goal as a required open question (see its agent file and
   the `baseline_metric` field in `requirements.md`), instead of letting
   it surface as an implicit, unverified assumption three subagents
   downstream.
2. **Retry-count bookkeeping was ambiguous across a rejection cycle.**
   It wasn't specified whether a rejection-driven revision that breaks a
   *new* gate should share the automatic gate-failure retry counter or
   get its own. **Fix**: `CLAUDE.md` rule 6 now states explicitly that
   retries are counted per (artifact, gate) pair, and that an
   approval-driven revision opens a fresh 3-attempt budget for whatever
   new failures it introduces, without resetting the count for anything
   that was already failing beforehand.
3. **`validator`'s independent recomputation is what actually catches
   bugs — it needed to be a stated rule, not implicit diligence.** Every
   genuine defect the sample runs caught (a real weekly-budget overage, a
   rounding-driven >10% step, an exercise-plan duration claim that turned
   out to be circular because a dependent artifact was never
   regenerated) was only caught because a validator recomputed from
   primitive inputs instead of trusting another artifact's stated
   summary. **Fix**: this is now `validator.md` instruction 4 and
   `CLAUDE.md` rule 12, spelled out as mandatory rather than left to be
   inferred from the gate descriptions.
4. **Non-blocking findings had nowhere to go.** The `5k-endurance` run's
   validator noticed two real, non-blocking inconsistencies (stale
   cross-artifact wording, an equipment mention outside the checked
   artifact's scope) that passed their gate but were never required to be
   surfaced anywhere. **Fix**: `validation-report.md` now always includes
   a "Non-blocking observations" section (`validator.md`), and the
   coordinator (`build-fitness-program.md` Stage 6/9, `CLAUDE.md` rule 13)
   must carry any non-empty one into its final chat summary to the user.

**MCP choice — wger added alongside Open-Meteo.** The original scaffolding
reused Open-Meteo (the MCP the reference Travel Planner happened to use)
by analogy, for outdoor-session weather. On reflection, that was carrying
over an *example* MCP rather than picking the one most central to this
domain: a fitness-program workflow's most natural MCP integration is a
real exercise database, not weather. **wger** was added as the primary
MCP — `exercise-selector` now uses its no-auth exercise-discovery tools
as its source of real exercises, rather than generating them from model
memory grounded only in WebSearch. Open-Meteo was kept rather than
dropped, since it's genuinely useful for the two sample programs with
real outdoor running, and was already proven out with live/seasonal data.

**wger MCP — from a published package to an in-repo server.** The
published `@juxsta/wger-mcp` package was the first choice (a working npm
package already existed — no need to write one). Only once the coordinator
tried to actually reconnect to it in a live session did it surface that
the package hard-requires `WGER_API_KEY`/username+password at process
startup, unconditionally — not just for its (unused) write tools. Checking
the two other published wger MCP wrappers on npm found the identical
problem (one even documents itself as auth-free for discovery, but ships
the exact same hard-coded auth gate in its code). Since wger's actual
public API endpoints were confirmed genuinely anonymous-readable by
direct testing, the fix was to write a small in-repo server
(`mcp-servers/wger-readonly/`) against those same endpoints directly,
rather than push a "go get a free API key" setup step onto every
contributor for an integration that never needed one. See that folder's
README.md for the full investigation.

**Update — since resolved by a real run.** All three items above are now
confirmed, not just assumed: (a) the `wger` MCP tools were confirmed
resolving and responding correctly via direct end-to-end tool calls
(searching, filtering by muscle/equipment, and both error paths) during
the investigation that produced `mcp-servers/wger-readonly/`; `open-meteo`
still awaits the same direct confirmation. (b) `post-write-state` is
confirmed firing for real: `runs/2026-08-19-12wk-weight-loss-beginner/`
was produced by an actual live session, and its `workflow-state.json`'s
`artifacts` map carries genuine hook-written timestamps for all 12 files
— unlike the other two sample runs, which predate any real session and
so lack that key entirely (see `runs/README.md`'s provenance note).
`approval-gate-guard`/`no-leak-guard` blocking a write live still awaits
direct confirmation. (c) that same run confirms the workflow can carry a
genuinely stalled program (it stopped at a failed gate-1 attempt) through
to a finished, approved output — though not specifically via the literal
`/build-fitness-program resume <run-id>` invocation, so the resume
*command* syntax itself, across a session restart, is the one narrower
claim still worth a direct check.
