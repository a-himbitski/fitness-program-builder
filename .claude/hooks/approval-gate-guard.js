#!/usr/bin/env node
/**
 * PreToolUse hook — approval-gate-guard
 *
 * Deterministically blocks any Write call that targets a final output file
 * (fitness-program.html / fitness-program.md) unless the run's persisted
 * workflow-state.json already records approval.status === "approved".
 *
 * This is intentionally independent of the coordinator's own prompt-level
 * judgment: a mistake in the coordinator's reasoning cannot bypass this
 * gate because the check happens in code, not in the model.
 *
 * Contract: reads the PreToolUse JSON payload on stdin. Exit 0 = allow the
 * tool call. Exit 2 = block it; stderr is surfaced back to Claude as the
 * reason.
 */
const fs = require("fs");
const path = require("path");

const FINAL_OUTPUT_NAMES = new Set(["fitness-program.html", "fitness-program.md"]);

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
    // Malformed input: fail open rather than blocking unrelated tool calls.
    process.exit(0);
  }

  const toolName = payload.tool_name;
  const filePath = payload.tool_input && payload.tool_input.file_path;
  if (toolName !== "Write" || !filePath) {
    process.exit(0);
  }

  const fileName = path.basename(filePath);
  if (!FINAL_OUTPUT_NAMES.has(fileName)) {
    process.exit(0); // Not a final-output write — nothing for this gate to do.
  }

  const runDir = path.dirname(filePath);
  const statePath = path.join(runDir, "workflow-state.json");

  let state;
  try {
    state = JSON.parse(fs.readFileSync(statePath, "utf8"));
  } catch {
    console.error(
      `approval-gate-guard: blocked write to "${fileName}" — no readable ` +
        `workflow-state.json found at ${statePath}, so approval cannot be verified.`
    );
    process.exit(2);
  }

  const status = state && state.approval && state.approval.status;
  if (status !== "approved") {
    console.error(
      `approval-gate-guard: blocked write to "${fileName}" — ` +
        `workflow-state.json reports approval.status = ${JSON.stringify(status)}, ` +
        `not "approved". Complete the human-approval stage before writing final output.`
    );
    process.exit(2);
  }

  process.exit(0);
}

main();
