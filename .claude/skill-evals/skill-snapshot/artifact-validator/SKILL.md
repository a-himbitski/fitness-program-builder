---
name: artifact-validator
description: Structural, cross-reference, and citation validation for markdown artifacts produced by agentic-workflow subagents. Use this whenever you (or another subagent — especially a dedicated validator/quality-gate agent) need to check that a produced .md artifact has all its required sections, that every fact in it (numbers, names, dates, exercises) traces back to an upstream artifact it depends on rather than being invented, that it doesn't contradict an already-validated upstream artifact, and that any cited external claim actually carries a real source. Trigger this any time an artifact needs to be validated or gated before downstream work is allowed to proceed on top of it.
---

# Artifact validator

A markdown artifact produced by one subagent and consumed by another is only
as trustworthy as the checks it passed before being handed off. This skill
is a repeatable four-check procedure for that handoff moment — run it
instead of eyeballing an artifact and calling it good, because each check
catches a different, common failure mode that a quick read tends to miss.

## When you have a per-project checklist

Most projects that use this skill have already enumerated, per artifact
type, which sections are required and which upstream artifacts each one
depends on (this project's is in `references/section-checklists.md`). Load
that file first — it turns checks 1 and 2 below from "use your judgment"
into "look up the answer." If no checklist file exists for the artifact
type you're validating, infer a reasonable one from the artifact's own
stated purpose and note in your report that you did so, so a human can
codify it for next time.

## The four checks

Run all four, every time, even if only one upstream artifact changed since
the last validation pass — a fix to one artifact can silently break a
contradiction check that previously passed.

### 1. Structural completeness

Does the artifact contain every section its checklist entry requires? A
missing section is a fail even if everything present is correct — downstream
subagents may depend on that section existing, not just on the artifact
being non-empty.

### 2. Traceability

For every concrete fact in the artifact — a number, a name, a date, a
specific recommendation — find the upstream artifact it should trace back
to (per the checklist's declared dependencies) and confirm it's actually
there, not merely plausible. "Plausible" is exactly the failure mode this
check exists to catch: a fluent-sounding number that was never actually in
any input is worse than an obviously-wrong one, because nothing else will
flag it. If a fact has no traceable source and isn't a declared, reasonable
default, that's a fail.

For a *derived* fact — a sum, a percentage, a unit conversion, anything
computed from more primitive upstream values rather than copied verbatim —
tracing it only as far as "the right inputs are cited" isn't enough: redo
the arithmetic yourself from those primitive inputs and confirm your result
matches what the artifact states. A derived number can name all the right
sources and still be wrong in ways a citation check alone will never catch
— it can go stale (still showing a total computed before an upstream
artifact was revised) or it can simply be arithmetically off (a percentage
that looks right until you actually divide). Both look perfectly traceable
right up until you check the math. Treat "I recomputed it and it matches"
as the bar for a pass here, not "the inputs it names are the right ones."

### 3. Contradiction

Compare the artifact against every other artifact already marked validated
in this run. Flag anything that states or implies something incompatible —
not just direct numeric conflicts, but softer ones too (e.g. one artifact's
schedule assumes an outdoor session on a day another artifact has already
flagged as a rest day).

### 4. Citation plausibility

Where the artifact makes a claim it attributes to an external source (a
technique cue, a guideline, a recommendation grounded in something outside
the workflow's own inputs), confirm a source is actually named and that it's
the kind of source that would plausibly support that specific claim — not
just present, but on-topic. A citation list is not the same as a citation
*used correctly* next to the claim it backs.

## Output format

Always report in this shape, so the caller can route a failure straight to
the right owning subagent without re-deriving what went wrong:

```markdown
# Validation: <artifact filename>

| Check | Status | Finding |
|-------|--------|---------|
| 1. Structural completeness | pass/fail | <specific missing section, or "all present"> |
| 2. Traceability | pass/fail | <specific untraceable fact, or a derived value your recomputation didn't match, + where it should have come from> |
| 3. Contradiction | pass/fail | <specific conflicting artifact + what conflicts> |
| 4. Citation plausibility | pass/fail | <specific unsupported/off-topic claim, or "n/a — no external claims"> |

## Overall: PASS | FAIL
```

Be specific in every "fail" finding — name the exact section, fact, or
claim, and the exact artifact it conflicts with or should have come from.
"Section missing" tells the caller nothing about which artifact to
regenerate or what to fix; "the 'Progression' section required by the
checklist is absent" does.
