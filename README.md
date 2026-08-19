# Fitness Program Builder

A Claude Code agentic workflow that turns a free-text training request into
a validated, human-approved, week-by-week fitness program guide
(`fitness-program.html` + `fitness-program.md`).

See `CLAUDE.md` for the workflow's architecture and execution rules, and
`docs/IMPLEMENTATION_PLAN.md` for the full design rationale.

## Workflow

```mermaid
flowchart TD
    Start(["/build-fitness-program &lt;request&gt;"]) --> RF["requirements-formalizer\n(clarifying Q&amp;A if needed)"]

    RF --> GA_SPLIT

    subgraph GA["Group A (parallel)"]
        direction LR
        GA_SPLIT["exactly one:\nstrength- / endurance- /\nhybrid-split-planner"]
        GA_WEATHER["weather\n(Open-Meteo MCP)"]
    end

    GA_SPLIT --> GB
    GA_WEATHER --> GB

    subgraph GB["Group B (parallel)"]
        direction LR
        GB_EX["exercise-selector\n(wger MCP + WebSearch)"]
        GB_PROG["progression-planner"]
        GB_NUTR["nutrition-advisor\n(WebSearch)"]
    end

    GB_EX --> GC
    GB_PROG --> GC
    GB_NUTR --> GC

    subgraph GC["Group C (parallel)"]
        direction LR
        GC_WARM["warmup-recovery-planner"]
        GC_VOL["volume-aggregator"]
    end

    GC_WARM --> VAL["validator\n(7 quality gates)"]
    GC_VOL --> VAL

    VAL -- "gate failure\n(targeted retry, max 3)" --> RETRY["re-run only the\nfailing artifact's owner"]
    RETRY --> VAL

    VAL -- "all gates pass" --> PB["program-builder\n(program-draft.md)"]

    PB --> HUMAN{"Human approval"}
    HUMAN -- "reject: feedback" --> REV["targeted revision\n(fresh retry budget)"]
    REV --> VAL
    HUMAN -- "approve" --> HTML["html-builder"]

    HTML --> Done(["fitness-program.html\n+ fitness-program.md"])
```

Every box except `Start`/`Done`/`HUMAN` is a subagent; the coordinator
(the slash command itself) never produces training content — it only
dispatches, gates, and persists state. See `CLAUDE.md` for exactly what
each subagent owns and the full retry/approval rules.

## Prerequisites

- **Claude Code** CLI, logged in with a Claude account/API access.
- **Node.js ≥ 18** on your `PATH` — required for the project's hooks
  (`.claude/hooks/*.js`, run via `node`) and both MCP servers: `open-meteo`
  runs via `npx` (no separate install step); `wger` is an in-repo server
  (`mcp-servers/wger-readonly/`) that needs a one-time `npm install` in its
  own folder (see Setup below) — see that folder's README.md for why it's
  a local server rather than a published npm package.
- No API keys or credentials are required to run this workflow out of the
  box — see `.env.example` for details (it's intentionally mostly empty).

## Setup

```sh
git clone <this-repo-url>
cd fitness-program-builder

# one-time — installs the in-repo wger MCP server's two dependencies
# (@modelcontextprotocol/sdk, zod); no account or API key needed
cd mcp-servers/wger-readonly && npm install && cd ../..

# optional — nothing else is required by default, but this is where any
# future secret would go:
cp .env.example .env
```

Open this folder in Claude Code:

```sh
claude
```

On first use, Claude Code will ask you to approve the project's two MCP
servers (`wger` and `open-meteo`, declared in `.mcp.json`) and the
project's hooks (`.claude/settings.json`) — approve all of them; they're
what let `exercise-selector` pull real exercise data, let `weather` fetch
real forecasts, and let the workflow enforce its approval gate and persist
state.

## Running the workflow

```
/build-fitness-program Build me a 6-week strength + running program. I'm
intermediate, train 4 days/week, ~60 min/session. I have dumbbells and a
pull-up bar at home plus a park for running. Goal: build muscle and improve
my 5k time. I have a mild lower-back issue — please avoid heavy deadlifts.
My location is Vilnius, starting 2026-09-01.
```

What happens next:

1. The coordinator formalizes your requirements and asks any missing
   questions **in one batch** (equipment, injuries, schedule, etc., if not
   already stated).
2. It plans and dispatches the subagents in dependency order (see
   `CLAUDE.md`), running independent ones in parallel.
3. A validator checks the result against 7 quality gates, retrying only the
   specific subagent(s) needed if something fails (up to 3 attempts per
   failing artifact+gate combination — see `CLAUDE.md` rule 6). It also
   surfaces any non-blocking observations it noticed along the way, even
   when everything passes.
4. You'll be shown a draft program and asked to reply with exactly
   `approve` or `reject: <feedback>`. Rejecting loops back to a targeted
   revision and re-validation (with its own fresh retry budget), then
   asks again.
5. Once approved, `fitness-program.html` and `fitness-program.md` are
   written to `runs/<run-id>/`.

The coordinator prints the `<run-id>` at the start of the run — you'll need
it to resume.

## Resuming an interrupted run

If a run is interrupted (you close the session, hit a retry limit, or want
to pause partway through), resume it with:

```
/build-fitness-program resume <run-id>
```

This reads `runs/<run-id>/workflow-state.json` and continues from the first
non-completed stage — it does not repeat any artifact already marked
`done`. Run-ids are also just the folder names under `runs/`, if you've
forgotten one.

## Sample runs

`runs/` contains three complete example runs (input, every intermediate
artifact, `workflow-state.json`, and final output) demonstrating different
scenarios — see `runs/README.md` for what each one exercises (including a
gate-retry recovered live, end-to-end, in a real session). Anything you
run yourself while developing lands in the git-ignored `runs/local/`
instead, so the curated examples never get overwritten by accident.

## Project layout

```
.claude/
  commands/build-fitness-program.md   # the coordinator
  agents/                             # 13 single-responsibility subagents
  skills/                             # artifact-validator, fitness-html-theme-builder
  hooks/                              # approval-gate-guard, no-leak-guard, post-write-state
  settings.json                       # hook registration
.mcp.json                             # wger + Open-Meteo MCP server config
mcp-servers/wger-readonly/            # in-repo keyless wger MCP server (needs `npm install` once)
docs/IMPLEMENTATION_PLAN.md           # design document
runs/                                 # one folder per workflow run
```

## Secrets

No credentials are committed to this repository, and none are required by
default (see `.env.example`). `.gitignore` excludes `.env*` (except the
`.example` file) in case a future MCP integration needs one.

**Corporate network / TLS-inspection proxy?** If your machine needs
`NODE_EXTRA_CA_CERTS` (or a similar variable) set for outbound HTTPS to
work at all, note that MCP servers spawned over stdio don't inherit your
full shell environment by default. `.mcp.json` already passes
`NODE_EXTRA_CA_CERTS` through to both MCP servers for this reason — if
your setup needs a different variable, add it to `.mcp.json`'s `env`
blocks the same way (see `mcp-servers/wger-readonly/README.md`
"Implementation notes" for the full explanation).
