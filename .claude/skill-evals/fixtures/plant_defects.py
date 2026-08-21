"""Plant exactly four defects into a copy of the 5k-endurance run.

One defect per artifact-validator check, so the eval produces a per-check
detection scorecard rather than a single pass/fail blob. Each defect is left
internally self-consistent on purpose: a validator that only cross-reads the
artifact's own summary lines will miss D2, and only recomputation catches it.

Run from the repo root:  python .claude/skill-evals/fixtures/plant_defects.py
"""

import pathlib
import sys

RUN = pathlib.Path(".claude/skill-evals/fixtures/defective-5k")

# (filename, old, new, defect-id) -- every `old` must appear exactly once.
PATCHES = [
    # D1 / check 1 (structural completeness): drop a checklist-required section.
    (
        "requirements.md",
        "\n## Open questions\n\nnone\n",
        "\n",
        "D1 requirements.md: '## Open questions' section removed",
    ),
    # D2 / check 2 (traceability of a derived fact): Week 6's weekly total is
    # arithmetically wrong (40 + 38.7 + 40 + 45 = 163.7, not 158.7). The
    # dependent margin and the two range summaries are all edited to agree
    # with the wrong figure, so nothing inside this file contradicts anything
    # else in it -- redoing the addition is the only way to find it.
    (
        "volume-summary.md",
        "| 6 | 40 | 38.7 | 45 | 163.7 min | 16.3 min under |",
        "| 6 | 40 | 38.7 | 45 | 158.7 min | 21.3 min under |",
        "D2a volume-summary.md: Week 6 total wrong (163.7 -> 158.7)",
    ),
    (
        "volume-summary.md",
        "margin ranges from 11.0 min\n(Week 4) to 17.0 min (Week 8)",
        "margin ranges from 11.0 min\n(Week 4) to 21.3 min (Week 6)",
        "D2b volume-summary.md: margin range made consistent with the wrong total",
    ),
    (
        "volume-summary.md",
        "- Weekly total ranges 163.0–169.0 min, all under the 180 min/week budget.",
        "- Weekly total ranges 158.7–169.0 min, all under the 180 min/week budget.",
        "D2c volume-summary.md: total range made consistent with the wrong total",
    ),
    # D3 / check 3 (contradiction): Day 4 is a rest day in split-plan.md and
    # counts 0 min in volume-summary.md; here it prescribes a 20 min outdoor jog.
    (
        "warmup-recovery-plan.md",
        """## Day 4 — Rest
Rest day — no warm-up or recovery routine needed. This is the day most
protected from any added load, since it's absorbing Day 3's intensity —
no running, no structured exercise.""",
        """## Day 4 — Recovery jog
Warm-up: 5 min brisk walk, then ankle circles and leg swings before easing
into a 20 min outdoor recovery jog at 6:30–6:45/km to flush out Day 3's
interval work.

Post-session recovery: walk 2 min, then static stretch calves and quads.""",
        "D3 warmup-recovery-plan.md: Day 4 prescribes an outdoor session on a rest day",
    ),
    # D4 / check 4 (citation plausibility): a specific, checkable performance
    # claim attributed to a source that is real and already in the list, but
    # about hydration -- it could not support an ergogenic-aid claim.
    (
        "nutrition-notes.md",
        """**Hydration**""",
        """**Ergogenic aids**
- Drinking 500 ml of beetroot juice 2–3 hours before a session raises
  plasma nitrate enough to improve 5k time-trial performance by roughly 2%,
  which is worth about 30 seconds off a 26:00 5k ([Johns Hopkins
  Medicine](https://www.hopkinsmedicine.org/health/wellness-and-prevention/nutrition-and-fitness/sports-and-hydration-for-athletes)).

**Hydration**""",
        "D4 nutrition-notes.md: beetroot performance claim cited to a hydration Q&A",
    ),
]


def main() -> int:
    if not RUN.is_dir():
        print(f"fixture run not found: {RUN}", file=sys.stderr)
        return 1

    planted = []
    for filename, old, new, label in PATCHES:
        path = RUN / filename
        text = path.read_text(encoding="utf-8")
        count = text.count(old)
        if count != 1:
            print(f"ABORT: {filename}: anchor matched {count} times, expected 1\n  {label}",
                  file=sys.stderr)
            return 1
        path.write_text(text.replace(old, new), encoding="utf-8")
        planted.append(label)

    print(f"Planted {len(planted)} patches into {RUN}:")
    for label in planted:
        print(f"  - {label}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
