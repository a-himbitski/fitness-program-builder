# Section checklists — fitness-program-builder

Per-artifact-type required sections and declared upstream dependencies, for
the `artifact-validator` skill's checks 1 and 2. Each entry mirrors the
artifact's own owning subagent definition in `.claude/agents/`; if the two
ever drift, the subagent definition is the source of truth — update this
file to match, not the other way around.

| Artifact | Required sections | Depends on (for traceability) |
|---|---|---|
| `requirements.md` | Goal(s); Goal type; Experience level; Schedule; Equipment; Injuries/constraints; Location; Start date; Target event/date; Baseline metric (required whenever the goal names a measurable target — e.g. a 5k time or a lift 1RM — "n/a" is only valid if the goal has no measurable target); Assumptions; Open questions | the raw request text |
| `split-plan.md` | Type; Days/week; one `## Day N` per training day with a focus label and duration target | `requirements.md` |
| `weather-outlook.md` | Program window; one `## Week N` per week with Conditions, Outdoor-session risk, Notes | `requirements.md` (location, dates) + live Open-Meteo MCP data |
| `exercise-plan.md` | One `## Day N` per day from `split-plan.md`, each with ≥1 exercise line (Exercise / Sets×Reps / Equipment / Notes) and a trailing `(Sources: ...)` line wherever a wger lookup or WebSearch backed a claim | `split-plan.md` (day focuses), `requirements.md` (equipment, injuries) |
| `progression-plan.md` | Program length; one `## Week N` per week with an intensity/volume note; explicit deload week if program ≥6 weeks | `split-plan.md`, `requirements.md` (program length, experience, target event) |
| `nutrition-notes.md` | Goal alignment; Guidance; Sources; Disclaimer (verbatim) | `requirements.md` (goal, experience level) |
| `warmup-recovery-plan.md` | One `## Day N` per day from `exercise-plan.md`, each with Warm-up and Post-session recovery; Weather note only where applicable | `exercise-plan.md`, `weather-outlook.md`, `requirements.md` (injuries) |
| `volume-summary.md` | User budget line; one `## Week N` per week with an estimated-time-vs-budget comparison and per-day breakdown | `exercise-plan.md`, `progression-plan.md`, `requirements.md` (schedule) |
| `program-draft.md` | Overview; Weekly schedule; Progression; Weekly time commitment; Nutrition & recovery; Weather considerations (only if flagged) | every artifact above, plus `validation-report.md` showing `Overall: PASS` |

For `program-draft.md` specifically, the traceability check is stricter than
usual: it should contain **no** fact that doesn't already appear in one of
its listed dependencies — it is a merge, not a new source of claims.
