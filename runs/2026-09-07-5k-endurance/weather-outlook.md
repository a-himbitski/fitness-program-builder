# Weather outlook — Kraków, Poland

Fetched via direct Open-Meteo API call (WebFetch) in this simulated run; production workflow calls the open-meteo MCP server configured in .mcp.json.

Program window: 2026-09-07 to 2026-11-01

**Method note:** Today's date is 2026-08-18. Open-Meteo's forecast endpoint only
covers ~16 days ahead (through roughly 2026-09-03), which is before this
program even starts (2026-09-07). Every week below therefore falls outside
the live forecast horizon. Per the fallback procedure, all 8 weeks use
**prior-year (2025) same-week actuals** from Open-Meteo's archive API
(lat 50.06143, lon 19.93658) as a **seasonal-normal estimate** — this is
climatological guidance, not a forecast, and actual 2026 conditions may
differ. Re-run this outlook against the live forecast endpoint roughly 2
weeks before each week begins for an actual forecast.

## Week 1 (2026-09-07 to 2026-09-13)
- Conditions (2025 same-week actuals): highs 18.8–24.8°C, lows 13.0–15.5°C, mild early-autumn warmth. Rain on 4 of 7 days, including one heavy day (16.3 mm) and one moderate day (9.5 mm); ~32 mm total for the week.
- Outdoor-session risk: rain
- Notes: Generally comfortable running temps. One day plausibly needs an **indoor-fallback** (heavy rain, ~16 mm/day, in the seasonal-normal sample) — build in a flexible/movable session or indoor bodyweight substitute for that slot.

## Week 2 (2026-09-14 to 2026-09-20)
- Conditions: highs 16.7–28.0°C, lows 9.7–15.6°C. Rain early in the week (9.0 mm, 10.9 mm on days 1 and 3), then a dry, warming trend into a warm 28.0°C day at week's end.
- Outdoor-session risk: rain (early week), mild heat (late week)
- Notes: Early-week sessions may be wet underfoot; late-week the 28°C day warrants earlier start times and extra hydration, but doesn't require indoor fallback on its own.

## Week 3 (2026-09-21 to 2026-09-27)
- Conditions: a sharp swing — starts hot (29.0°C, 25.9°C on days 1–2) then drops abruptly to 14.6°C and 11.8°C by days 3–4, with lows falling to 5.5°C by day 7. Light-to-moderate rain mid-week (0.6–4.6 mm).
- Outdoor-session risk: heat (start of week) transitioning to cold (end of week)
- Notes: A genuine seasonal changeover week in the sample year. Early sessions should hydrate/pace for near-30°C heat; by the weekend, lows near 5–6°C call for layers. Worth flagging to the runner as a week where morning vs. afternoon conditions can differ a lot.

## Week 4 (2026-09-28 to 2026-10-04)
- Conditions: highs 9.8–14.7°C, lows 0.2–7.3°C — first near-freezing morning of the program (0.2°C low). Rain on 3 of 7 days (4.1–5.8 mm).
- Outdoor-session risk: cold
- Notes: Early-morning starts risk near-freezing temps; recommend later start times or extra warm-up/layering. Not extreme enough alone to force indoor fallback, but the coldest morning is close to the line — keep an eye on live forecast closer to the date.

## Week 5 (2026-10-05 to 2026-10-11)
- Conditions: highs 11.6–13.6°C, lows 5.7–10.1°C. Rain on 6 of 7 days, including two moderately heavy days (7.5 mm, 5.6 mm, 5.3 mm) — the wettest week of the program in the seasonal sample.
- Outdoor-session risk: rain
- Notes: Persistent, near-daily rain in the sample year. Recommend a standing **indoor-fallback plan** for this week specifically (e.g., treadmill/indoor cardio substitute), since multiple sessions may land on wet days.

## Week 6 (2026-10-12 to 2026-10-18)
- Conditions: highs 8.4–13.7°C, lows 3.3–10.6°C. Light rain most days (0–3.5 mm), generally cool and damp rather than severe.
- Outdoor-session risk: rain (light), cold (mild)
- Notes: Cool, overcast autumn conditions typical for mid-October. No indoor fallback needed based on the seasonal sample, but footing may be damp — caution on trail/path surfaces.

## Week 7 (2026-10-19 to 2026-10-25)
- Conditions: lows dip **below freezing** on days 1–3 (3.1°C, -0.9°C, -1.6°C), then warm back up to highs of 15.7–19.5°C by mid-week, followed by a very heavy rain day (19.2 mm) on day 6.
- Outdoor-session risk: cold (early week), rain (heavy, mid/late week)
- Notes: Two distinct **indoor-fallback** triggers in the seasonal sample: (1) sub-zero morning lows early week — early starts risk frost/ice underfoot; (2) a ~19 mm heavy-rain day later in the week. Recommend flexible scheduling or an indoor substitute session for whichever day lands on the heavy-rain slot, plus later start times on the coldest mornings.

## Week 8 (2026-10-26 to 2026-11-01)
- Conditions: highs 9.3–17.0°C, lows 1.1–7.6°C. Mostly dry with light rain on 3 days (0.3–2.6 mm); the final day's low drops to 1.1°C.
- Outdoor-session risk: cold (mild, late week)
- Notes: Generally mild for late October/early November, no severe risk in the seasonal sample. Watch for frost potential on the final day given the 1.1°C low.

## Summary — weeks flagged for indoor-fallback consideration
- **Week 1**: one heavy-rain day (~16 mm)
- **Week 5**: multiple rain days across the week (wettest week overall)
- **Week 7**: sub-zero morning lows early week + a ~19 mm heavy-rain day later — the program's highest-risk week

All other weeks carry routine seasonal rain/cold/heat that a normal outdoor-training adjustment (later start time, layering, hydration) should cover without a full indoor substitute.
