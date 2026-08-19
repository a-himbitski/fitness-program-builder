#!/usr/bin/env node
/**
 * PostToolUse hook — post-write-state
 *
 * After any successful Write inside a runs/<run-id>/ folder, records a
 * ground-truth log entry in that run's workflow-state.json under the
 * top-level "artifacts" map: { "<filename>": { status, writtenAt } }.
 *
 * This is deliberately separate from the coordinator's own richer
 * pipeline-stage tracking (requirements / groupA / groupB / groupC /
 * validation / programDraft / approval / finalOutput, as documented in
 * CLAUDE.md) — the two live under different top-level keys in the same
 * file and never collide. This hook's job is a simple, code-level record
 * of "this file was actually written, and when," independent of whatever
 * the model believes it did.
 *
 * Contract: reads the PostToolUse JSON payload on stdin. This hook never
 * blocks (the write already happened) — it always exits 0.
 */
const fs = require("fs");
const path = require("path");

function readStdin() {
  try {
    return fs.readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

function isInsideRunsFolder(filePath) {
  const normalized = filePath.split(path.sep).join("/");
  return /(^|\/)runs\/[^/]+\//.test(normalized);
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
  if (toolName !== "Write" || !filePath || !isInsideRunsFolder(filePath)) {
    process.exit(0);
  }

  const fileName = path.basename(filePath);
  if (fileName === "workflow-state.json") {
    process.exit(0); // avoid self-referential updates
  }

  const runDir = path.dirname(filePath);
  const statePath = path.join(runDir, "workflow-state.json");

  let state = {};
  try {
    state = JSON.parse(fs.readFileSync(statePath, "utf8"));
  } catch {
    state = { runId: path.basename(runDir) };
  }

  state.artifacts = state.artifacts || {};
  state.artifacts[fileName] = {
    status: "done",
    writtenAt: new Date().toISOString(),
  };

  try {
    fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + "\n", "utf8");
  } catch (err) {
    // Non-fatal: this is a best-effort audit log, not the primary state
    // write path (the coordinator itself also writes workflow-state.json).
    console.error(`post-write-state: failed to update ${statePath}: ${err.message}`);
  }

  process.exit(0);
}

main();
