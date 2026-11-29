---
name: autonomous-orchestrator
description: >-
  Orchestrates end-to-end multi-agent TDD development and pre-release audits in Native Form
  using Antigravity's `run_workflow` tool. Use when asked to autonomously implement a feature,
  fix a bug end-to-end with multiple agents, or run a full multi-agent release audit.
---

# Autonomous Multi-Agent Orchestrator

Native Form includes built-in Antigravity multi-agent pipelines in `.agents/workflows/` protected by a Human-in-the-Loop (HITL) safety gate in `.agents/hooks.json`.

---

## 1. End-to-End TDD Feature & Bugfix Pipeline

When the user asks to autonomously implement a feature or fix a bug end-to-end (e.g. *"Run the autonomous pipeline to fix X"* or *"Implement Y with multi-agent TDD"*), execute `.agents/workflows/tdd_pipeline.py` using `run_workflow`:

```json
{
  "ScriptPath": "d:/workspace/projects/native-form/.agents/workflows/tdd_pipeline.py",
  "Description": "Autonomous TDD pipeline: Architect -> RED -> GREEN -> Parallel Guardians",
  "Args": {
    "task": "<exact description of the feature or bug fix>"
  }
}
```

### Pipeline Stages
1. **Lead Architect**: Analyzes scope, affected packages, and invariants from `AGENTS.md`.
2. **TDD QA Engineer (RED)**: Writes failing test in `packages/*/test/` and confirms RED before any source edit.
3. **Developer (GREEN)**: Implements minimal fix in `packages/*/src/` and runs `pnpm verify`.
4. **Parallel Guardian Audit**: Simultaneously validates:
   - `Architecture Guardian` (0 deps in core, DOM single source of truth).
   - `Backward Compatibility Guardian` (`PublicExportsContract.test.ts` + `api:extract`).
   - `Coverage & Size Auditor` (`pnpm test:coverage`, `pnpm run size:check`, `pnpm run release:verify`).

---

## 2. Pre-Release Audit Pipeline

Before cutting a release or tagging, run `.agents/workflows/release_audit.py` using `run_workflow`:

```json
{
  "ScriptPath": "d:/workspace/projects/native-form/.agents/workflows/release_audit.py",
  "Description": "Parallel pre-release verification, coverage, API extract, and tarball audit"
}
```

---

## 3. Human-in-the-Loop (HITL) Safety Gate

`.agents/hooks.json` runs `.agents/scripts/safety-guard.mjs` before every `run_command` call:
- Safe commands (`pnpm test`, `pnpm verify`, `pnpm run size:check`, `git status`, `git diff`) proceed normally.
- **Gated commands** (`git commit`, `git push`, `git tag`, `pnpm publish`, `npm publish`, `rm -rf`) trigger `decision: "force_ask"`, guaranteeing that no autonomous agent can mutate Git history or publish to npm without explicit human confirmation.
