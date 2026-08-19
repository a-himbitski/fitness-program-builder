# Requirements

- Goal(s): Weight/fat loss — lose 10 kilograms
- Goal type: hybrid
- Experience level: beginner
- Schedule: 2 days/week, 90 minutes/session, duration: 12 weeks
- Equipment: Full-service commercial gym near home, with all standard equipment available (free weights, machines, cardio equipment, etc.)
- Injuries/constraints: none stated
- Location: Vilnius, Lithuania
- Start date: 2026-09-07
- Target event/date: none
- Baseline metric: current body weight = 93 kg (height 182 cm; BMI ≈ 28.1 —
  "overweight" range per standard BMI classification). Target: lose 10 kg
  over 12 weeks (93 kg → ~83 kg), i.e. an average rate of ~0.83 kg/week,
  which falls within the commonly recommended safe range of ~0.5–1 kg/week
  — the stated goal appears feasible given this baseline, though downstream
  subagents (nutrition-advisor, progression-planner) should still confirm
  the week-by-week pacing.

## Assumptions

- Goal type classified as **hybrid** (a mix of resistance training and
  cardio/endurance work): the user only said "weight loss programm" without
  specifying a preference for strength-only or cardio-only training. Fat-loss
  goals are typically best served by a mix of both, and the user has full
  gym equipment access, so hybrid was proposed as the reasonable default.
  The user did not object when this was raised, so it is now treated as
  confirmed.
- Program length: 12 weeks was explicitly stated by the user, so this is not
  an assumption — noted here only to confirm it wasn't defaulted.

## Open questions

None. All required fields are resolved:
- Baseline body weight (93 kg) and height (182 cm) were provided by the
  user, closing the previously open feasibility question.
- Goal-type classification (hybrid) is treated as confirmed since the user
  raised no objection.
