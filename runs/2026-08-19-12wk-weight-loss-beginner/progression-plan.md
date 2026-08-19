# Progression plan

Program length: 12 weeks
Experience level: beginner (flatter, more conservative progression than an
intermediate/advanced trajectory would use)
Target event/date: none — per requirements.md, so no event-driven taper is
applied at the end of the program (taper only applies when
`target_event_or_date` is set). Instead, the final week is a light
consolidation/deload week, which is a conservative choice appropriate for a
beginner finishing a 12-week block, not a taper for a competitive event.

Two days/week throughout (Day 1: strength-primary + cardio finisher; Day 2:
cardio-primary + light strength circuit), per split-plan.md. Progression is
expressed through intensity (load, RPE, rep range, cardio pace/interval
density) *within* a time budget that is deliberately held well clear of the
90-min/session cap and 180-min/week budget on every single week, once
warm-up/cool-down is added — not through longer sessions.

**Revision note (holistic retry, time-budget gate, attempt 2):** the first
targeted retry only trimmed weeks 7, 10, and 11 (the weeks that had been the
most over-budget in the original draft) from 3 sets to 2 sets on the Day 1
primary compound lifts. `volume-aggregator`'s recheck — which correctly adds
`warmup-recovery-plan.md`'s ~8–10 min warm-up + ~8–10 min recovery per day
(≈16–20 min/day, ≈32–40 min/week) on top of strength+cardio content time —
found that weeks 3, 5, 6, and 9, which were left at the original 3-set
volume, now *also* breach the 90-min/session cap on Day 1 (worst case: week
6 at ~91/93 min midpoint/high-end, i.e. failing even at the midpoint).

Rather than patch those four weeks in isolation and risk yet another
untouched week failing on the next recheck, this revision takes a holistic
pass: **the Day 1 primary compound lifts (Goblet Squat, Flat Machine Chest
Press, Lat Pulldown, Arnold Shoulder Press, Barbell RDL, and the
set-count-matched Bird Dog) are now held at 2 sets for every single week of
the 12, including the weeks that previously peaked at 3 sets (3, 5, 6, 7,
9, 10, 11).** Progression across weeks is carried entirely by rep range,
load, RPE, and cardio duration/interval density — never by adding a 3rd
set — which is exactly the "volume-for-time trade" pattern the first retry
already established for weeks 7/10/11, just applied consistently instead of
to three isolated weeks. Day 2's circuit sets (S2) still range 1–2 sets
(1.5 nominal) in the lightest weeks and 2 sets elsewhere, as in the original
plan; no week reaches a Day 2 circuit set count above 2.

This lowers the *ceiling* on Day 1 content time across the whole program
(fixed at 33 min of strength/core time every week: 5 compound lifts × 2
sets × ~3 min/set + Bird Dog × 2 sets × ~1.5 min/set = 30 + 3 = 33 min),
which is what creates real, uniform margin under the 90-min cap on every
week rather than only on the three previously-trimmed ones. Cardio minutes
and circuit-set count still progress gradually week to week (see per-week
notes and the content-time recap below), and the ≤10% week-over-week cap,
the Week 4 and Week 8 deload weeks, and the Week 12 consolidation week are
all preserved.

## Content-time recap for every week (recomputed from primitives, both days)

Formulas (matching `volume-aggregator`'s stated per-set assumptions, so its
recomputation will reconcile against these numbers): Day 1 strength+core =
5 compound lifts × S1 sets × 3 min/set + Bird Dog × S1 sets × 1.5 min/set =
**16.5 × S1 min**; with S1 = 2 for every week this is a fixed **33 min**.
Day 2 circuit = 6 moves × S2 sets × 2 min/set = **12 × S2 min**. Cardio
minutes are the flat, single-number targets stated in each week's notes
below (no ranges, to keep `volume-aggregator`'s recomputation unambiguous).
Warm-up/cool-down add-on is 16–20 min/day per `warmup-recovery-plan.md`
(low/high), applied identically to both days every week.

| Week | S1 | S2 | D1 cardio | D2 cardio | D1 content | D2 content | D1 total (hi, +20) | D1 margin | D2 total (hi, +20) | D2 margin | Week total (hi, +40) | Week margin |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1.5 | 20 | 35 | 53 | 53 | 73 | 17 | 73 | 17 | 146 | 34 |
| 2 | 2 | 1.5 | 21 | 37 | 54 | 55 | 74 | 16 | 75 | 15 | 149 | 31 |
| 3 (peak, block 1) | 2 | 2 | 23 | 38 | 56 | 62 | 76 | 14 | 82 | 8 | 158 | 22 |
| 4 (deload) | 2 | 1.5 | 19 | 33 | 52 | 51 | 72 | 18 | 71 | 19 | 143 | 37 |
| 5 | 2 | 2 | 21 | 36 | 54 | 60 | 74 | 16 | 80 | 10 | 154 | 26 |
| 6 | 2 | 2 | 23 | 38 | 56 | 62 | 76 | 14 | 82 | 8 | 158 | 22 |
| 7 (peak, block 2) | 2 | 2 | 25 | 38 | 58 | 62 | 78 | 12 | 82 | 8 | 160 | 20 |
| 8 (deload) | 2 | 2 | 20 | 34 | 53 | 58 | 73 | 17 | 78 | 12 | 151 | 29 |
| 9 | 2 | 2 | 22 | 36 | 55 | 60 | 75 | 15 | 80 | 10 | 155 | 25 |
| 10 | 2 | 2 | 24 | 38 | 57 | 62 | 77 | 13 | 82 | 8 | 159 | 21 |
| 11 (peak, block 3) | 2 | 2 | 26 | 38 | 59 | 62 | 79 | 11 | 82 | 8 | 161 | 19 |
| 12 (consolidation) | 2 | 2 | 23 | 36 | 56 | 60 | 76 | 14 | 80 | 10 | 156 | 24 |

Every week clears the 90-min/session cap on both days with a minimum of
**8 minutes of margin** even at the high end of the warm-up/recovery range
(20 min/day, 40 min/week) — worst case is Day 2 in weeks 3, 6, 7, 10, and 11
at 82 min (8 min margin). Every week clears the 180-min/week budget with a
minimum of **19 minutes of margin** at the same high end — worst case is
week 11 at 161 min. This is a substantial, uniform improvement over the
prior version, where weeks 3, 6, and 9 had 0 (failing) to ~1 min of margin
on Day 1 at the high end.

Relative training-load index (baseline week 1 = 100, for internal
consistency checking of the % changes below — this is a composite of
strength load/RPE and cardio duration/intensity, not a literal minute
count, since set count is now flat at 2 all program long and progression is
carried by load/RPE/cardio density instead):
100 → 105 → 113 (peak, block 1) → 96 (deload) → 104 → 112 → 121 (peak,
block 2) → 103 (deload) → 112 → 121 → 130 (peak, block 3) → 118
(consolidation).

No single week-over-week *increase* below exceeds the 10% cap (5.0%, 7.6%,
8.3%, 7.7%, 8.0%, 8.7%, 8.0%, 7.4% — all ≤10%). The two deload weeks
(96/113 = −15.0%; 103/121 = −14.9%) and the closing consolidation week
(118/130 = −9.2%) are reductions, not increases, so they fall outside that
cap by definition. Each deload is followed by a gradual rebuild rather than
a jump straight back to the pre-deload peak in one step, so the 10% cap is
respected on every single transition, including the rebound weeks.

## Week 1
Intensity/volume: baseline
Notes: Technique-focused introduction. Strength: 2 sets x 12–15 reps per
exercise, RPE 5/10 (light-moderate load, form priority, full range of
motion); Bird Dog 2 x 10 reps/side. Cardio: Day 1 finisher 20 min steady-
state Zone 2 (RPE ~4/10, conversational pace); Day 2 main cardio block 35
min Zone 2 plus a light full-body strength circuit at 1–2 sets x 15 reps,
minimal load. Purpose of this week is movement competency and establishing
the 2x/week habit, not overload.

## Week 2
Change vs. week 1: +5%
Notes: Strength: hold at 2 sets, add 1 rep at the top of the range (13–16
reps) and nudge RPE to ~5–6/10 via slightly heavier load on the most
straightforward machine/free-weight movements; Bird Dog stays 2 x 10
reps/side. Cardio: Day 1 finisher to 21 min Zone 2; Day 2 main cardio block
to 37 min Zone 2, circuit unchanged at 1–2 sets x 15 reps. Still
conservative — beginners should feel this week is barely different from
week 1.

## Week 3
Change vs. week 2: +8%
Notes: Peak of the first build block, immediately followed by the first
scheduled deload. Strength: held at **2 sets** x 12–15 reps on the primary
compound movements (not increased to 3 — see the holistic revision note
above) with the first deliberate small load increase (~5% where the
exercise allows a small increment) and RPE raised to ~6/10, so per-set
stimulus climbs even though set count stays flat; Bird Dog 2 x 10 reps/
side. Cardio: Day 1 finisher to 23 min, introducing 1–2 short (30–60 sec)
brisk surges within the steady-state block; Day 2 main cardio to 38 min
Zone 2, strength circuit to 2 sets x 15 reps.

## Week 4 (deload)
Change vs. previous week: -15%
Notes: Scheduled recovery week — required for a 12-week program per the
≥6-week deload rule, placed before any further build so week 3 is not
treated as a peak in isolation. Strength: 2 sets x 12–15 reps, RPE ~4–5/10,
same or slightly lighter load than week 3 to let joints/CNS recover;
technique refresh; Bird Dog 2 x 10 reps/side. Cardio: Day 1 finisher back
to 19 min easy Zone 1–2 (no surges this week); Day 2 main cardio 33 min
easy pace, circuit back to 1–2 sets x 15 reps light. Bodyweight/energy
check-in recommended this week given the concurrent fat-loss goal.

## Week 5
Change vs. week 4: +8%
Notes: First rebuild step after the deload — brought back up gradually
rather than jumping straight to the week 3 peak in one week, so the 10%
cap still holds on this transition. Strength: 2 sets x 12–15 reps, RPE
~5–6/10, load roughly at week-3 levels; Bird Dog 2 x 10 reps/side. Cardio:
Day 1 finisher 21 min Zone 2 with one short surge reintroduced; Day 2 main
cardio 36 min Zone 2, circuit 2 sets x 15 reps.

## Week 6
Change vs. week 5: +8%
Notes: Now modestly above the pre-deload (week 3) peak on a load/RPE basis,
continuing genuine progression while set count stays flat. Strength: 2
sets x 10–14 reps with a further small load increase on primary lifts, RPE
~6–7/10; Bird Dog 2 x 10 reps/side. Cardio: Day 1 finisher 23 min with 2
brisk surges; Day 2 main cardio 38 min Zone 2 with light tempo segments,
circuit 2 sets x 15 reps, slightly heavier.

## Week 7
Change vs. week 6: +8%
Notes: Peak of the second build block, immediately followed by the second
scheduled deload. Strength: 2 sets x 10–14 reps on the primary compound
lifts with RPE raised to ~7–8/10 via a further small load increase — fewer
sets than a traditional 3-set peak week, but the per-lift stimulus keeps
climbing via load/RPE; Bird Dog 2 x 10 reps/side. Cardio: Day 1 finisher 25
min with 2 short surges; Day 2 main cardio 38 min with intermittent brisk
intervals (3 x 1 min moderately hard / 2 min easy), circuit 2 sets x 12–15
reps, load nudged up slightly to preserve progression.

## Week 8 (deload)
Change vs. previous week: -15%
Notes: Second scheduled recovery week, again placed directly after a build
peak rather than after further accumulation, consistent with the
≥6-week-program deload requirement. Strength: 2 sets x 12–15 reps, RPE
~5/10, load reduced toward week-6 levels; Bird Dog 2 x 10 reps/side.
Cardio: Day 1 finisher back to 20 min easy Zone 1–2 (surges paused); Day 2
main cardio 34 min easy Zone 2, circuit back to 2 sets x 15 reps
light-moderate. Good checkpoint to reassess pacing toward the 10 kg /
12-week loss target with the nutrition/aggregate plan.

## Week 9
Change vs. week 8: +8%
Notes: Gradual rebuild step again (not a direct jump to week 7's peak).
Strength: 2 sets x 10–14 reps, RPE ~6/10, load near week-7 levels; Bird Dog
2 x 10 reps/side. Cardio: Day 1 finisher 22 min with 1–2 surges back in;
Day 2 main cardio 36 min Zone 2 with light intervals resuming, circuit 2
sets x 15 reps.

## Week 10
Change vs. week 9: +8%
Notes: Now modestly above the week 7 peak on a load/RPE basis. Strength: 2
sets x 10–14 reps, RPE ~7–8/10 with a further small load increase; Bird
Dog 2 x 10 reps/side. Cardio: Day 1 finisher 24 min with 2 surges; Day 2
main cardio 38 min with moderate intervals (4 x 1 min moderately hard / 2
min easy), circuit 2 sets x 12–15 reps, load nudged up slightly.

## Week 11
Change vs. week 10: +7%
Notes: Final build step of the program — kept to +7% (below the 10% cap)
since this is the last accumulation week before finishing; no "peak" week
is programmed at the very end because there is no target event to peak
for and the beginner default favors ending conservatively rather than at
maximum load. Strength: 2 sets x 10–12 reps, RPE ~7–8/10 (matching/slightly
above weeks 7 and 10's RPE, since week 11 builds load further rather than
adding sets); Bird Dog 2 x 10 reps/side. Cardio: Day 1 finisher 26 min with
3 surges; Day 2 main cardio 38 min with moderate intervals, circuit 2 sets
x 12–15 reps.

## Week 12 (final consolidation/deload week)
Change vs. previous week: -9%
Notes: The program closes on a lighter week rather than at week 11's peak
load. This is not an event taper (no `target_event_or_date` is set, so
rule 3's taper requirement doesn't apply) — it is a conservative,
beginner-appropriate way to finish a 12-week first block: reduce
accumulated fatigue, consolidate technique, and leave the trainee ready to
either maintain or start a fresh block afterward, rather than ending at
peak fatigue. Strength: 2 sets x 12–15 reps, RPE ~5–6/10, load held at or
just below week-10 levels (no new load PRs this week); Bird Dog 2 x 10
reps/side. Cardio: Day 1 finisher 23 min easy-to-moderate Zone 2 (surges
optional/light); Day 2 main cardio 36 min Zone 2, circuit 2 sets x 15 reps
light-moderate. Recommended check-in against the 93 kg → ~83 kg / 12-week
weight-loss target from requirements.md at the end of this week.
