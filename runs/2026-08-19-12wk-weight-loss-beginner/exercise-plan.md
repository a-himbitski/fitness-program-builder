# Exercise plan

Exercises below are grounded in the wger public exercise database
(`search_exercises` / `get_exercise_details`, via the wger MCP server) and
matched against the user's stated equipment (full-service commercial gym —
free weights, machines, cardio equipment). No injuries/constraints were
stated in `requirements.md`, so no exclusions were required; beginner-safe,
lower-skill variants were still preferred over higher-skill/higher-load
variants (e.g. machine press over barbell press, goblet squat over back
squat) given the stated experience level. Warm-up/cool-down and
progression (load increases over the 12 weeks) are owned by
`warmup-recovery-planner` and `progression-planner` respectively and are
intentionally not specified here.

wger's exercise database is strength/resistance-focused and does not
contain treadmill/bike/rower cardio-machine session entries (protocol,
pacing) — confirmed via `search_exercises` (no matches for cardio-machine
terms beyond a handful of bodyweight "Cardio"-category calisthenics
entries). For the cardio portions of both days, structure and intensity
guidance was therefore grounded via WebSearch against CDC/ACSM
moderate-intensity guidance instead, and this is noted explicitly rather
than inventing pacing from unstated internal knowledge.

## Day 1 — Full-body strength (primary) + cardio finisher
Duration target: 90 min (~55–60 min strength + ~20–25 min cardio finisher, per split-plan.md)

- Exercise: Dumbbell Goblet Squat | Sets x Reps: 3 x 12 | Equipment: Dumbbell | Notes: Primary lower-body compound. Chosen over a barbell back squat for a beginner — the front-loaded hold self-limits depth/load and requires less coaching to execute safely.
- Exercise: Flat Machine (Chest) Press | Sets x Reps: 3 x 10–12 | Equipment: Bench (wger tags this a fixed-path machine chest press using bench-style seating) | Notes: Primary upper-body push. Preferred over a free barbell/dumbbell bench press for a beginner because the fixed path removes the stabilization demand and the need for a spotter.
- Exercise: Lat Pulldown (Straight Back) | Sets x Reps: 3 x 12 | Equipment: Cable machine | Notes: Primary upper-body pull (back/lats). wger's record for this exercise does not list an equipment tag, but it is a standard cable-machine lat pulldown; equipment inferred from the exercise's own description/name, available on any full-service commercial gym cable stack.
- Exercise: Arnold Shoulder Press | Sets x Reps: 3 x 10 | Equipment: Dumbbell | Notes: Shoulder press for the push chain. Start light (even just the dumbbells' minimum increment) for the first 1–2 sessions to groove the rotational path before adding load — that load progression itself is `progression-planner`'s responsibility.
- Exercise: Barbell Romanian Deadlift (RDL) | Sets x Reps: 3 x 10 | Equipment: Barbell | Notes: Posterior chain (hamstrings/glutes) hip-hinge pattern. Beginner note: use an empty/light barbell for the first sessions to groove the hip-hinge before adding load; no injuries were stated so the movement itself is not excluded, but hinge technique should be checked before loading up.
- Exercise: Bird Dog | Sets x Reps: 2 x 10 reps/side | Equipment: none (bodyweight) | Notes: Core/anti-rotation stability finisher — low-skill, spine-neutral, appropriate as the last strength move before the cardio finisher.
- Exercise: Steady-state cardio finisher (treadmill, stationary bike, or rower — user's choice) | Duration: 20–25 min continuous | Equipment: Cardio machine (commercial-gym cardio equipment; not in wger's resistance-exercise database) | Notes: Target moderate intensity per CDC/ACSM guidance — able to talk but not sing (the "talk test"), RPE ≈ 3–4 on a 0–10 scale (or 12–13 on the 6–20 Borg scale). Grounded via WebSearch (CDC, ACSM) since wger has no cardio-machine session data; see Sources below.

(Sources: wger exercise database via `search_exercises`/`get_exercise_details` — https://wger.de/en/exercise/b7c6a444-90ea-4f5b-9fea-748311606eaa/view/ (Goblet Squat), https://wger.de/en/exercise/03f7fc27-e64f-4417-ab0c-a52adac60fda/view/ (Flat Machine Press), https://wger.de/en/exercise/fff05d7a-f374-4c8a-9885-39f49076918f/view/ (Lat Pulldown), https://wger.de/en/exercise/f24cb758-9c0d-42d4-ad9e-6025c527dd13/view/ (Arnold Shoulder Press), https://wger.de/en/exercise/72129e4f-df97-4869-9561-33a1ba3c9186/view/ (Barbell RDL), https://wger.de/en/exercise/6349365e-e901-4280-a1b7-65734986f47d/view/ (Bird Dog). Cardio intensity guidance via WebSearch: https://www.cdc.gov/physical-activity-basics/measuring/index.html, https://www.etsu.edu/exercise-is-medicine/guidelines.php)

## Day 2 — Cardio & conditioning (primary) + light full-body strength circuit
Duration target: 90 min (~45–50 min cardio/conditioning + ~30–35 min light strength circuit, per split-plan.md)

- Exercise: Cardio/conditioning block (treadmill, stationary bike, or rower — steady-state, or beginner-appropriate work/rest intervals e.g. 2 min moderate / 1 min easy) | Duration: 45–50 min total (including any interval structure) | Equipment: Cardio machine (commercial-gym cardio equipment; not in wger's resistance-exercise database) | Notes: Primary session focus. Keep intervals at moderate intensity (talk-test / RPE 3–4 of 10) for a beginner rather than high-intensity intervals, consistent with ACSM's general guidance for untrained beginners; grounded via WebSearch since wger has no cardio-machine protocol data. Exact week-by-week duration/intensity progression is `progression-planner`'s responsibility.
- Exercise: Dumbbell Lunges Standing | Sets x Reps: 2 x 12/leg | Equipment: Dumbbell | Notes: Light lower-body circuit move, distinct from Day 1's primary lower-body lift (Goblet Squat) per the no-repeat-primary-exercise rule. Lower load/higher rep than Day 1, per split-plan.md's "light-to-moderate" guidance for this day.
- Exercise: Bent Over Dumbbell Rows | Sets x Reps: 2 x 15 | Equipment: Bench, Dumbbell | Notes: Back/pull circuit move, distinct exercise from Day 1's Lat Pulldown.
- Exercise: Seated Cable Chest Fly | Sets x Reps: 2 x 15 | Equipment: Cable machine | Notes: Chest isolation circuit move, distinct exercise from Day 1's Flat Machine Press; lighter load, higher rep as an isolation finisher rather than a heavy compound press.
- Exercise: Cable Lateral Raises (Single Arm) | Sets x Reps: 2 x 12/side | Equipment: Cable machine | Notes: Shoulder circuit move, distinct exercise from Day 1's Arnold Shoulder Press.
- Exercise: Hip Bridge | Sets x Reps: 2 x 15 | Equipment: none (bodyweight) | Notes: Light posterior-chain/glute circuit move, distinct exercise from Day 1's Barbell RDL — a lower-skill bodyweight substitute appropriate for a lighter circuit day.
- Exercise: Abdominal Crunch | Sets x Reps: 2 x 15 | Equipment: Gym mat | Notes: Core circuit move, distinct exercise from Day 1's Bird Dog.

(Sources: wger exercise database via `search_exercises`/`get_exercise_details` — https://wger.de/en/exercise/2f1a2707-e7ff-46ac-9112-3e31e6e961ee/view/ (Dumbbell Lunges Standing), https://wger.de/en/exercise/94a5c406-7bcd-47f3-9687-bdf92a763932/view/ (Bent Over Dumbbell Rows), https://wger.de/en/exercise/139772c6-e401-4281-8aa6-c7ff7fb49f6a/view/ (Seated Cable Chest Fly), https://wger.de/en/exercise/81942f3d-d92c-431c-b9d0-0da12918d1e4/view/ (Cable Lateral Raises Single Arm), https://wger.de/en/exercise/6b127132-cc0b-4b40-ac8c-177a28ccb6e2/view/ (Hip Bridge), https://wger.de/en/exercise/2ac901e6-f0c2-416f-998f-e01e00fe0aa1/view/ (Abdominal Crunch). Cardio intensity guidance via WebSearch: https://www.cdc.gov/physical-activity-basics/measuring/index.html, https://www.etsu.edu/exercise-is-medicine/guidelines.php)

## Equipment coverage note

All strength exercises above use only wger equipment categories (Dumbbell,
Barbell, Bench, Cable machine, Gym mat, none/bodyweight) — every one of
which is a subset of the "full-service commercial gym... all standard
equipment" stated in `requirements.md`. Cardio-machine work (treadmill/
bike/rower) is not part of wger's resistance-exercise taxonomy at all, so
it is specified generically as "cardio machine" rather than tied to a
specific wger equipment id — this is a database-coverage gap, not a
substitution away from stated equipment.

## No-repeat check

Day 1's first-listed exercise is Dumbbell Goblet Squat; Day 2's
first-listed exercise is the cardio/conditioning block (Day 2's primary
per split-plan.md), with Dumbbell Lunges Standing as the first strength
exercise in Day 2's circuit — neither matches Day 1's primary strength
lift, satisfying the same-week no-repeat-primary-lift rule.
