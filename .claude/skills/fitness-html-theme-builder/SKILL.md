---
name: fitness-html-theme-builder
description: Renders an approved, week-by-week fitness/training-program markdown draft into a clean, standalone, print-friendly HTML guide using a fixed template and consistent visual style. Use this whenever an html-builder-style agent needs to turn a program-draft.md (or any structurally similar training-plan document — Overview, Weekly schedule, Progression, Weekly time commitment, Nutrition & recovery, optional Weather considerations) into a final fitness-program.html. Keeps the visual structure identical across runs instead of inventing new markup and styling each time.
---

# Fitness HTML theme builder

Turning the same kind of markdown draft into HTML slightly differently each
run is exactly what makes a workflow's final output feel unpredictable. This
skill fixes that: reuse `assets/template.html` as-is — its structure and CSS
— and only substitute content into it. Do not redesign the layout, invent
new colors, or restructure the sections; the whole point is that a program
guide from any run looks like it came from the same system as any other.

## Procedure

1. Read `assets/template.html`. It's a complete, self-contained HTML
   document (no external CSS/JS, so it opens correctly offline) with one
   HTML comment placeholder per slot, e.g. `<!-- SLOT: OVERVIEW -->`.
2. Copy the whole file, then replace each placeholder with the
   corresponding content from `program-draft.md`, per the mapping below.
   Leave everything else — the `<head>`, the `<style>` block, the section
   `<div>` wrappers, the nav — untouched.
3. Write the result as `fitness-program.html`.

## Section mapping

| Template slot | Source in `program-draft.md` | Rendering rule |
|---|---|---|
| `TITLE` / `SUBTITLE` | The `# <title>` heading and the goal/schedule line from `## Overview` | Plain text, no markup needed |
| `OVERVIEW` | `## Overview` body | Render as prose paragraphs/list, matching the draft |
| `SCHEDULE` | `## Weekly schedule` | One `.day-card` per day (the template's grid already handles layout) — see below |
| `PROGRESSION` | `## Progression` | Render the week-by-week breakdown as an HTML table: one row per week |
| `VOLUME` | `## Weekly time commitment` | Render as an HTML table or short prose summary, whichever the draft used |
| `NUTRITION` | `## Nutrition & recovery` | Prose + the disclaimer, kept verbatim — never paraphrase the disclaimer |
| `WEATHER` | `## Weather considerations`, **if present** | See "Optional sections" below |

### Rendering a markdown table as HTML

Map `| a | b |` rows to `<tr><td>a</td><td>b</td></tr>`, and the header row
to `<th>`. Keep column order identical to the source — don't reorder or
drop a column even if it looks redundant.

### Rendering the weekly schedule as cards

Each day becomes one `<div class="day-card">` inside the template's
`.schedule-grid` container, containing the day's focus label, its
exercises/warm-up/recovery notes as a small list. Follow the structure of
the single example card already present in `assets/template.html` — copy
its inner markup pattern for every day rather than inventing a new one per
card, so all cards render consistently. The example card's own text (its
duration, its exercise names) is illustrative markup, not a real value —
derive every value from that specific day's row in the draft, never from
what the example happens to say.

Two sub-conventions come up on nearly every draft, so make them explicitly
consistent rather than re-deciding them per run:

- A cell that packs several items together with a `·` separator (e.g. an
  exercises list) becomes one `<li>` per item, not one `<li>` for the whole
  cell.
- A cell that's just a placeholder for "not applicable" (typically `—` on a
  rest day) is omitted from that card's list entirely — don't render the
  dash itself or leave an empty `<li>`.

### Optional sections

If `## Weather considerations` is absent from `program-draft.md` (i.e. the
`weather` subagent found no risk worth flagging for this run), remove that
entire `<section>` block — including its nav link — from the output rather
than leaving an empty or "N/A" section. An empty section reads as a broken
render, not as "nothing to report."

## What never changes between runs

The `<style>` block, the color variables, the fonts, the overall page
structure (header → nav → sections → footer), and the card/table rendering
patterns. Only the text content inside each slot should differ from one
program to the next.
