# wger-readonly — a genuinely keyless wger MCP server

## Why this exists

This workflow originally used the published `@juxsta/wger-mcp` npm package.
Every published wger MCP wrapper we could find — `@juxsta/wger-mcp`,
`@cookie223/wger-mcp`, and plain `wger-mcp` — hard-requires `WGER_API_KEY`
(or a username+password) just to **start the process**, even though the
only tools this workflow needs (exercise search/lookup, muscle/equipment
lists) hit wger's genuinely public, unauthenticated endpoints. One of them
(`@cookie223/wger-mcp`) even documents itself as working without auth for
discovery — but its `config.js` is an unmodified copy of `@juxsta`'s, with
the same hard `throw` at startup. None of the three actually deliver on
that claim.

Confirmed directly against `https://wger.de/api/v2/`: `muscle/`,
`equipment/`, `exercise/`, and `exerciseinfo/` all return `200` to a fully
anonymous request. The auth requirement in those npm packages exists only
because they also expose write/workout-management tools (unused here) and
gate the whole server on a credential meant for those.

So this is a small, dependency-light, in-repo server that calls those same
public endpoints directly and never sends a credential. It's a drop-in
replacement: it exposes the same 4 tools `exercise-selector.md` already
expects (`search_exercises`, `get_exercise_details`, `list_muscles`,
`list_equipment`), so no other agent file needed to change.

## Setup (one-time, per clone)

```sh
cd mcp-servers/wger-readonly
npm install
```

That's it — no account, no API key, ever. `.mcp.json` (at the repo root)
already points the `wger` server at this folder's `index.js`.

## Tools

| Tool | Input | Notes |
|---|---|---|
| `list_muscles` | — | wger's muscle taxonomy: id, name, `is_front`. |
| `list_equipment` | — | wger's equipment taxonomy: id, name. |
| `search_exercises` | `term?`, `muscle?`, `equipment?`, `category?`, `limit?` | `muscle`/`equipment`/`category` accept a wger id or a name (case-insensitive, substring-matched). All filters combine with AND. |
| `get_exercise_details` | `exercise_id` | Full detail for one exercise (all translations, images, full description). |

Every tool returns a plain-text JSON payload in `content[0].text`. Failures
(network error, unresolvable id) come back as `isError: true` with a
human-readable message — never a fabricated result — matching this
project's rule that an artifact should say "the lookup failed" rather than
invent data (see `CLAUDE.md` rule 10).

## Implementation notes

- **No working free-text search on wger's API.** Verified: `?search=` and
  `?name__icontains=` on `/exercise-translation/` are silently ignored
  (same result count with or without them); only an exact, case-sensitive
  `?name=` match works, which is useless for fuzzy search. So `term`
  search fetches the full English `exercise-translation` corpus once per
  server process (cached in memory — a few thousand rows, one HTTP call)
  and matches client-side, then narrows further using wger's *actually
  working* `muscles`/`equipment`/`category`/`id__in` filters on
  `/exerciseinfo/`.
- **English is hardcoded as language id `2`** — this is stable across
  wger's public instance (verified against live data) but would need
  updating if wger ever renumbers languages.
- **Corporate TLS-inspection proxies**: if your machine requires
  `NODE_EXTRA_CA_CERTS` (or similar) for outbound HTTPS to succeed, note
  that the MCP stdio transport does **not** inherit your full shell
  environment by default — only a small safe allowlist (`PATH`, `TEMP`,
  etc. on Windows). `.mcp.json`'s `env` block explicitly passes
  `NODE_EXTRA_CA_CERTS` through for exactly this reason. If your outbound
  HTTPS needs a different variable (a proxy CA bundle under another name,
  `HTTPS_PROXY`, etc.), add it to `.mcp.json`'s `env` for both MCP servers
  the same way.
