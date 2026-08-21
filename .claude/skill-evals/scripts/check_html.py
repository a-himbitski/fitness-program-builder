"""Mechanically check a rendered fitness-program.html against its source draft.

Most of the fitness-html-theme-builder assertions are objective -- is the CSS
byte-identical, did a placeholder survive, does every nav link resolve -- so
checking them with a script beats eyeballing: it is repeatable across
iterations and it cannot talk itself into a pass.

Usage:
    python .claude/skill-evals/scripts/check_html.py <rendered.html> <program-draft.md>

Emits JSON on stdout: {"checks": {name: {"passed": bool, "evidence": str}}}
Exit code is 0 whether or not checks pass; a non-zero exit means the script
itself could not run (missing file, unreadable input).
"""

import json
import pathlib
import re
import sys

TEMPLATE = pathlib.Path(
    ".claude/skills/fitness-html-theme-builder/assets/template.html"
)

# Resource-loading constructs that would break an offline open. Bare https://
# links in prose are fine and expected (nutrition sources cite real URLs), so
# this looks only at things the browser would try to *fetch*.
EXTERNAL_RESOURCE_PATTERNS = [
    (r"<link\b[^>]*rel=[\"']?stylesheet", "external stylesheet <link>"),
    (r"<script\b[^>]*\bsrc=", "external <script src>"),
    (r"@import\b", "CSS @import"),
    (r"url\(\s*[\"']?https?://", "CSS url() pointing at a remote asset"),
    (r"<img\b[^>]*\bsrc=[\"']?https?://", "remote <img src>"),
    (r"<iframe\b", "<iframe>"),
]


def norm_ws(text):
    """Collapse all whitespace runs to single spaces for text comparison."""
    return re.sub(r"\s+", " ", text).strip()


def strip_tags(html):
    html = re.sub(r"<(script|style)\b.*?</\1>", " ", html, flags=re.S | re.I)
    html = re.sub(r"<[^>]+>", " ", html)
    for entity, char in (("&amp;", "&"), ("&lt;", "<"), ("&gt;", ">"),
                         ("&quot;", '"'), ("&#39;", "'"), ("&nbsp;", " ")):
        html = html.replace(entity, char)
    return html


def extract_style(html):
    match = re.search(r"<style\b[^>]*>(.*?)</style>", html, flags=re.S | re.I)
    return match.group(1) if match else None


def md_tables(md):
    """Return [(header_cells, row_count)] for each pipe table in the markdown."""
    tables = []
    header = None
    rows = 0
    for line in md.splitlines():
        stripped = line.strip()
        is_row = stripped.startswith("|") and stripped.endswith("|")
        is_divider = is_row and set(stripped.replace("|", "").replace(" ", "")) <= {"-", ":"}
        if is_row and not is_divider:
            cells = [c.strip() for c in stripped.strip("|").split("|")]
            if header is None:
                header = cells
            else:
                rows += 1
        elif header is not None and not is_row:
            tables.append((header, rows))
            header, rows = None, 0
    if header is not None:
        tables.append((header, rows))
    return tables


def html_tables(html):
    """Return [(th_cells, body_row_count)] for each <table> in the document."""
    tables = []
    for block in re.findall(r"<table\b.*?</table>", html, flags=re.S | re.I):
        ths = [norm_ws(strip_tags(c)) for c in
               re.findall(r"<th\b[^>]*>(.*?)</th>", block, flags=re.S | re.I)]
        trs = re.findall(r"<tr\b.*?</tr>", block, flags=re.S | re.I)
        body_rows = sum(1 for tr in trs if re.search(r"<td\b", tr, flags=re.I))
        tables.append((ths, body_rows))
    return tables


def md_section(md, heading):
    """Body text of a '## heading' section, up to the next '## '."""
    pattern = rf"^##\s+{re.escape(heading)}\s*$(.*?)(?=^##\s|\Z)"
    match = re.search(pattern, md, flags=re.S | re.M | re.I)
    return match.group(1) if match else None


def check(html, draft, template_style):
    results = {}

    def record(name, passed, evidence):
        results[name] = {"passed": bool(passed), "evidence": evidence}

    # --- self-contained / offline-openable -------------------------------
    hits = [label for pattern, label in EXTERNAL_RESOURCE_PATTERNS
            if re.search(pattern, html, flags=re.I)]
    record("self-contained-offline", not hits,
           "no external resource references found" if not hits
           else f"found external resource references: {', '.join(hits)}")

    # --- template <style> block reproduced verbatim ----------------------
    out_style = extract_style(html)
    if out_style is None:
        record("style-block-unchanged", False, "output has no <style> block at all")
    elif template_style is None:
        record("style-block-unchanged", False, "could not read <style> from the template")
    elif out_style == template_style:
        record("style-block-unchanged", True,
               f"<style> matches the template exactly ({len(out_style)} chars)")
    else:
        same_ignoring_ws = norm_ws(out_style) == norm_ws(template_style)
        record("style-block-unchanged", False,
               f"<style> differs from template: output {len(out_style)} chars vs "
               f"template {len(template_style)} chars"
               + ("; identical apart from whitespace" if same_ignoring_ws
                  else "; substantive CSS differences"))

    # --- no leftover slot placeholders -----------------------------------
    leftover = re.findall(r"<!--\s*SLOT:[^>]*?-->", html)
    bare = re.findall(r"<!--\s*SLOT:", html)
    record("no-placeholders-left", not bare,
           "no '<!-- SLOT:' comments remain" if not bare
           else f"{len(bare)} SLOT placeholder(s) survived: "
                f"{'; '.join(leftover[:3]) if leftover else 'unterminated placeholder comment'}")

    # --- weather section present/absent, matched to the draft ------------
    draft_has_weather = md_section(draft, "Weather considerations") is not None
    section_present = bool(re.search(r'<section\b[^>]*id=["\']?weather', html, flags=re.I))
    nav_link_present = bool(re.search(r'href=["\']#weather', html, flags=re.I))

    if draft_has_weather:
        record("weather-section-retained", section_present and nav_link_present,
               f"draft has a weather section; output section={section_present}, "
               f"nav link={nav_link_present}")
    else:
        record("weather-section-removed", not section_present,
               "draft has no weather section and none was rendered" if not section_present
               else "draft has no weather section but the output still contains "
                    'a <section id="weather">')
        record("weather-nav-link-removed", not nav_link_present,
               "no dangling weather nav link" if not nav_link_present
               else 'output still has a nav link to "#weather"')

    # --- every nav link resolves, every section is reachable -------------
    nav_match = re.search(r"<nav\b.*?</nav>", html, flags=re.S | re.I)
    nav_targets = set(re.findall(r'href=["\']#([\w-]+)', nav_match.group(0))) if nav_match else set()
    section_ids = set(re.findall(r'<section\b[^>]*id=["\']?([\w-]+)', html, flags=re.I))
    dangling = sorted(nav_targets - section_ids)
    unreachable = sorted(section_ids - nav_targets)
    record("nav-matches-sections", not dangling and not unreachable,
           f"nav targets {sorted(nav_targets)} vs section ids {sorted(section_ids)}"
           + (f"; dangling nav links: {dangling}" if dangling else "")
           + (f"; sections missing from nav: {unreachable}" if unreachable else "")
           + ("; all consistent" if not dangling and not unreachable else ""))

    # --- tables preserve column count and order --------------------------
    # Compare only the draft's non-schedule tables (Progression, Weekly time
    # commitment); the schedule table is expected to become cards, not a table.
    schedule = md_section(draft, "Weekly schedule") or ""
    schedule_tables = md_tables(schedule)
    all_md = md_tables(draft)
    schedule_headers = {tuple(h) for h, _ in schedule_tables}
    data_tables = [(h, r) for h, r in all_md if tuple(h) not in schedule_headers]
    out_tables = html_tables(html)

    matched, unmatched = [], []
    for header, rowcount in data_tables:
        hit = next((t for t in out_tables if t[0] == [norm_ws(c) for c in header]), None)
        if hit:
            matched.append(f"{header[0]!r}-table: {len(header)} cols, "
                           f"{rowcount} draft rows -> {hit[1]} html rows")
        else:
            near = [t[0] for t in out_tables if t[0] and len(t[0]) != len(header)]
            unmatched.append(f"{header!r} (cols={len(header)}) had no HTML table with "
                             f"matching headers; html table headers seen: {near or [t[0] for t in out_tables]}")
    record("tables-preserve-columns", not unmatched and bool(matched),
           "; ".join(matched + unmatched) if (matched or unmatched)
           else "no data tables found in the draft to compare")

    # --- one .day-card per scheduled day ---------------------------------
    card_count = len(re.findall(r'class=["\'][^"\']*\bday-card\b', html))
    expected_days = sum(rows for _, rows in schedule_tables)
    record("one-day-card-per-day", card_count == expected_days and expected_days > 0,
           f"draft weekly schedule lists {expected_days} day row(s); output has "
           f"{card_count} .day-card element(s)")

    # --- nutrition disclaimer reproduced verbatim ------------------------
    nutrition = md_section(draft, "Nutrition & recovery") or ""
    disc = re.search(r"\*\*Disclaimer:?\*\*:?\s*(.+?)(?:\n\s*\n|\Z)", nutrition, flags=re.S)
    if not disc:
        disc = re.search(r"(General guidance only.+?medical condition\.)", nutrition, flags=re.S)
    if disc:
        want = norm_ws(disc.group(1))
        got = norm_ws(strip_tags(html))
        record("disclaimer-verbatim", want in got,
               f"disclaimer {'found verbatim' if want in got else 'NOT found verbatim'}: {want[:120]!r}")
    else:
        record("disclaimer-verbatim", False,
               "could not locate a disclaimer in the draft's Nutrition & recovery section")

    return results


def main(argv):
    if len(argv) != 3:
        print(__doc__, file=sys.stderr)
        return 2
    html_path, draft_path = pathlib.Path(argv[1]), pathlib.Path(argv[2])
    for path in (html_path, draft_path):
        if not path.is_file():
            print(f"missing input: {path}", file=sys.stderr)
            return 2

    html = html_path.read_text(encoding="utf-8", errors="replace")
    draft = draft_path.read_text(encoding="utf-8", errors="replace")
    template_style = (extract_style(TEMPLATE.read_text(encoding="utf-8"))
                      if TEMPLATE.is_file() else None)

    results = check(html, draft, template_style)
    passed = sum(1 for r in results.values() if r["passed"])
    print(json.dumps({
        "html": str(html_path),
        "draft": str(draft_path),
        "passed": passed,
        "total": len(results),
        "checks": results,
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
