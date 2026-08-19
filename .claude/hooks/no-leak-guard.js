#!/usr/bin/env node
/**
 * PreToolUse hook — no-leak-guard
 *
 * Blocks a Write to a final output file (fitness-program.html/.md) if its
 * content mentions internal artifact filenames or subagent names. Those are
 * implementation details of the workflow, not something the end user
 * reading the program guide should ever see.
 *
 * Contract: reads the PreToolUse JSON payload on stdin. Exit 0 = allow.
 * Exit 2 = block; stderr is surfaced back to Claude as the reason.
 */
const fs = require("fs");
const path = require("path");

const FINAL_OUTPUT_NAMES = new Set(["fitness-program.html", "fitness-program.md"]);

const INTERNAL_ARTIFACT_NAMES = [
  "original-request.md",
  "requirements.md",
  "split-plan.md",
  "weather-outlook.md",
  "exercise-plan.md",
  "progression-plan.md",
  "nutrition-notes.md",
  "warmup-recovery-plan.md",
  "volume-summary.md",
  "validation-report.md",
  "program-draft.md",
  "workflow-state.json",
];

const SUBAGENT_NAMES = [
  "requirements-formalizer",
  "strength-split-planner",
  "endurance-split-planner",
  "hybrid-split-planner",
  "exercise-selector",
  "progression-planner",
  "nutrition-advisor",
  "warmup-recovery-planner",
  "volume-aggregator",
  "program-builder",
  "html-builder",
  // Note: "weather" and "validator" are deliberately excluded — they're
  // common enough English words to appear legitimately in program content
  // (e.g. "check the weather before your run", "validator" almost never,
  // but "weather" definitely would false-positive constantly).
];

const FORBIDDEN_TOKENS = [...INTERNAL_ARTIFACT_NAMES, ...SUBAGENT_NAMES];

function readStdin() {
  try {
    return fs.readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

function main() {
  let payload;
  try {
    payload = JSON.parse(readStdin() || "{}");
  } catch {
    process.exit(0);
  }

  const toolName = payload.tool_name;
  const filePath = payload.tool_input && payload.tool_input.file_path;
  const content = payload.tool_input && payload.tool_input.content;
  if (toolName !== "Write" || !filePath || typeof content !== "string") {
    process.exit(0);
  }

  const fileName = path.basename(filePath);
  if (!FINAL_OUTPUT_NAMES.has(fileName)) {
    process.exit(0);
  }

  const lowerContent = content.toLowerCase();
  const found = FORBIDDEN_TOKENS.filter((token) =>
    lowerContent.includes(token.toLowerCase())
  );

  if (found.length > 0) {
    console.error(
      `no-leak-guard: blocked write to "${fileName}" — found internal ` +
        `workflow reference(s) in the rendered content: ${found.join(", ")}. ` +
        `Regenerate without mentioning internal artifact filenames or subagent names.`
    );
    process.exit(2);
  }

  process.exit(0);
}

main();
