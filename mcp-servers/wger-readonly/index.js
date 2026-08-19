#!/usr/bin/env node
/**
 * wger-readonly MCP server
 *
 * A minimal, genuinely keyless MCP server over wger's PUBLIC read-only
 * exercise-discovery endpoints (https://wger.de/api/v2/), built to replace
 * the published `@juxsta/wger-mcp` npm package.
 *
 * Why this exists: every published wger MCP wrapper on npm (@juxsta/wger-mcp,
 * @cookie223/wger-mcp, wger-mcp) hard-requires WGER_API_KEY or
 * WGER_USERNAME+WGER_PASSWORD at process startup — even though wger's own
 * exercise/muscle/equipment/exerciseinfo endpoints return real data to fully
 * anonymous requests. Confirmed by decompiling all three: they gate the
 * *entire server process* on a credential meant only for their (unused, here)
 * workout-management write tools. This server calls the same public
 * endpoints directly and never sends any credential, so exercise-selector's
 * grounding doesn't depend on every contributor provisioning a wger account.
 *
 * Exposes the same 4 tools exercise-selector.md already documents:
 *   search_exercises, get_exercise_details, list_muscles, list_equipment
 *
 * wger's API has no working free-text name filter server-side (verified:
 * `name__icontains` / `search` query params are silently ignored; only exact
 * `name=` matches). So search_exercises's `term` search fetches the English
 * exercise-translation corpus once per server process (cached in memory) and
 * matches client-side, then narrows via wger's *working* id/muscle/equipment/
 * category filters on /exerciseinfo/.
 */
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { z } = require("zod");

const WGER_API_BASE = "https://wger.de/api/v2";
const REQUEST_TIMEOUT_MS = 10000;
const ENGLISH_LANGUAGE_ID = 2;

// ---- HTTP helper ------------------------------------------------------------

async function wgerGet(path, params = {}) {
  const url = new URL(`${WGER_API_BASE}${path}`);
  url.searchParams.set("format", "json");
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`wger API returned ${res.status} ${res.statusText} for ${url}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}

// ---- in-process caches (per server lifetime — a single workflow run reuses these) ----

let musclesCache = null;
let equipmentCache = null;
let categoriesCache = null;
let translationsCache = null; // English-only, the free-text search corpus

async function getMuscles() {
  if (!musclesCache) {
    const data = await wgerGet("/muscle/", { limit: 200 });
    musclesCache = data.results.map((m) => ({
      id: m.id,
      name: m.name,
      name_en: m.name_en || "",
      is_front: m.is_front,
    }));
  }
  return musclesCache;
}

async function getEquipment() {
  if (!equipmentCache) {
    const data = await wgerGet("/equipment/", { limit: 200 });
    equipmentCache = data.results.map((e) => ({ id: e.id, name: e.name }));
  }
  return equipmentCache;
}

async function getCategories() {
  if (!categoriesCache) {
    const data = await wgerGet("/exercisecategory/", {});
    categoriesCache = data.results.map((c) => ({ id: c.id, name: c.name }));
  }
  return categoriesCache;
}

async function getTranslationCorpus() {
  if (!translationsCache) {
    const data = await wgerGet("/exercise-translation/", {
      language: ENGLISH_LANGUAGE_ID,
      limit: 4000,
    });
    translationsCache = data.results
      .filter((t) => t.language === ENGLISH_LANGUAGE_ID)
      .map((t) => ({ exerciseId: t.exercise, name: t.name }));
  }
  return translationsCache;
}

// Resolve a user-supplied name/id string (e.g. "quads", "7", "Back") against
// a {id, name, name_en?} list: exact id, then exact name, then substring.
// Returns { id: undefined, note } — never throws — so an unmatched filter
// degrades to an explicit note rather than a hard failure.
function resolveToId(list, needle) {
  if (needle === undefined || needle === null || needle === "") {
    return { id: undefined, note: null };
  }
  const asNumber = Number(needle);
  if (Number.isInteger(asNumber) && list.some((item) => item.id === asNumber)) {
    return { id: asNumber, note: null };
  }
  const lower = String(needle).toLowerCase();
  const exact = list.find(
    (item) => item.name.toLowerCase() === lower || (item.name_en && item.name_en.toLowerCase() === lower)
  );
  if (exact) return { id: exact.id, note: null };
  const partial = list.find(
    (item) => item.name.toLowerCase().includes(lower) || (item.name_en && item.name_en.toLowerCase().includes(lower))
  );
  if (partial) return { id: partial.id, note: null };
  return {
    id: undefined,
    note: `no match for "${needle}" among known values (${list.map((i) => i.name).join(", ")})`,
  };
}

function englishTranslation(exerciseInfo) {
  const translations = exerciseInfo.translations || [];
  return translations.find((t) => t.language === ENGLISH_LANGUAGE_ID) || translations[0] || null;
}

function truncate(text, max) {
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function shapeExercise(info, { fullDescription = false } = {}) {
  const translation = englishTranslation(info);
  return {
    id: info.id,
    name: translation ? translation.name : `(untranslated exercise #${info.id})`,
    category: info.category ? info.category.name : null,
    primary_muscles: (info.muscles || []).map((m) => m.name_en || m.name),
    secondary_muscles: (info.muscles_secondary || []).map((m) => m.name_en || m.name),
    equipment: (info.equipment || []).map((e) => e.name),
    aliases: translation ? (translation.aliases || []).map((a) => a.alias) : [],
    description: translation
      ? fullDescription
        ? translation.description_source || ""
        : truncate(translation.description_source || "", 400)
      : "",
    source_url: `https://wger.de/en/exercise/${info.uuid}/view/`,
    api_url: `${WGER_API_BASE}/exerciseinfo/${info.id}/`,
  };
}

function errorResult(context, err) {
  return {
    isError: true,
    content: [{ type: "text", text: `${context}: ${err.message}` }],
  };
}

function jsonResult(payload) {
  return { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }] };
}

// ---- MCP server -------------------------------------------------------------

const server = new McpServer({ name: "wger-readonly", version: "1.0.0" });

server.registerTool(
  "list_muscles",
  {
    title: "List wger muscles",
    description:
      "List every muscle in wger's taxonomy (id, name, whether it's front-of-body). Use this to find the exact muscle name/id to pass into search_exercises.",
  },
  async () => {
    try {
      return jsonResult({ muscles: await getMuscles() });
    } catch (err) {
      return errorResult("wger muscle list failed", err);
    }
  }
);

server.registerTool(
  "list_equipment",
  {
    title: "List wger equipment",
    description:
      "List every equipment type in wger's taxonomy (id, name). Use this to map a user's stated equipment onto wger's exact vocabulary before calling search_exercises.",
  },
  async () => {
    try {
      return jsonResult({ equipment: await getEquipment() });
    } catch (err) {
      return errorResult("wger equipment list failed", err);
    }
  }
);

server.registerTool(
  "search_exercises",
  {
    title: "Search wger exercises",
    description:
      "Search wger's public exercise database by free-text term and/or muscle group and/or equipment and/or category — all optional, combined with AND. muscle/equipment/category accept a wger id or a name (case-insensitive, substring-matched against list_muscles/list_equipment).",
    inputSchema: {
      term: z.string().optional().describe('Free-text search against exercise names, e.g. "squat"'),
      muscle: z.string().optional().describe('Muscle name or id, e.g. "quads" or "10"'),
      equipment: z.string().optional().describe('Equipment name or id, e.g. "dumbbell" or "3"'),
      category: z.string().optional().describe('Category name or id, e.g. "Legs"'),
      limit: z.number().int().positive().max(50).optional().describe("Max results, default 10"),
    },
  },
  async ({ term, muscle, equipment, category, limit }) => {
    try {
      const notes = [];
      const max = limit || 10;

      const [muscles, equipmentList, categories] = await Promise.all([
        getMuscles(),
        getEquipment(),
        getCategories(),
      ]);

      const muscleResolved = resolveToId(muscles, muscle);
      const equipmentResolved = resolveToId(equipmentList, equipment);
      const categoryResolved = resolveToId(categories, category);
      [muscleResolved, equipmentResolved, categoryResolved].forEach((r) => {
        if (r.note) notes.push(r.note);
      });

      const filterParams = {
        muscles: muscleResolved.id,
        equipment: equipmentResolved.id,
        category: categoryResolved.id,
        limit: max,
      };

      if (term && term.trim()) {
        const corpus = await getTranslationCorpus();
        const needle = term.trim().toLowerCase();
        const matchedIds = [
          ...new Set(corpus.filter((t) => t.name.toLowerCase().includes(needle)).map((t) => t.exerciseId)),
        ];
        if (matchedIds.length === 0) {
          return jsonResult({ results: [], notes: [...notes, `no exercises matched term "${term}"`] });
        }
        filterParams.id__in = matchedIds.slice(0, 200).join(",");
      }

      const data = await wgerGet("/exerciseinfo/", filterParams);
      const results = data.results.slice(0, max).map((info) => shapeExercise(info));
      return jsonResult({ results, total_matches: data.count, notes });
    } catch (err) {
      return errorResult("wger exercise search failed", err);
    }
  }
);

server.registerTool(
  "get_exercise_details",
  {
    title: "Get wger exercise details",
    description:
      "Fetch full details (all muscles, equipment, translations/aliases, images, full description) for one exercise by its wger id, as returned by search_exercises.",
    inputSchema: {
      exercise_id: z.union([z.number().int().positive(), z.string()]).describe("The exercise id from search_exercises' results"),
    },
  },
  async ({ exercise_id }) => {
    try {
      const info = await wgerGet(`/exerciseinfo/${exercise_id}/`, {});
      const shaped = shapeExercise(info, { fullDescription: true });
      shaped.all_translations = (info.translations || []).map((t) => ({ language: t.language, name: t.name }));
      shaped.images = (info.images || []).map((img) => img.image);
      return jsonResult(shaped);
    } catch (err) {
      return errorResult(`wger lookup failed for exercise_id ${exercise_id}`, err);
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error(`wger-readonly MCP server failed to start: ${err.message}`);
  process.exit(1);
});
