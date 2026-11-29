#!/usr/bin/env node
/**
 * Antigravity PreToolUse Safety Guard for Native Form
 * Acts as a Human-in-the-Loop (HITL) Approval Gate for autonomous agents.
 * Forces explicit user confirmation before git mutations or npm publishing.
 */

import fs from "node:fs";

let inputRaw = "";
try {
  inputRaw = fs.readFileSync(0, "utf8");
} catch {
  process.stdout.write(JSON.stringify({ decision: "ask" }));
  process.exit(0);
}

let payload = {};
try {
  payload = JSON.parse(inputRaw || "{}");
} catch {
  process.stdout.write(JSON.stringify({ decision: "ask" }));
  process.exit(0);
}

const cmd = String(payload?.toolCall?.args?.CommandLine || "").trim();

const GATED_PATTERNS = [
  /\bgit\s+(commit|push|tag|rebase|reset\s+--hard|clean\s+-f)\b/i,
  /\b(pnpm|npm|yarn)\s+(publish|release)\b/i,
  /\brm\s+-rf\b/i,
];

const matched = GATED_PATTERNS.some((pattern) => pattern.test(cmd));

if (matched) {
  process.stdout.write(
    JSON.stringify({
      decision: "force_ask",
      reason:
        "Human Maintainer Approval Gate: Autonomous agents require explicit confirmation for Git history mutations, pushes, tags, or package publishing.",
    })
  );
} else {
  process.stdout.write(JSON.stringify({ decision: "ask" }));
}
