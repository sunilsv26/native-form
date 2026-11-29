"""
Native Form — End-to-End Autonomous TDD Pipeline for Antigravity
Orchestrates: Architect -> TDD QA (RED) -> Developer (GREEN) -> Parallel Guardians.

Usage via Antigravity `run_workflow`:
  Args: {"task": "Describe the bug fix or feature to implement"}
"""

task = args.get("task", "").strip()
if not task:
    raise ValueError("Missing required workflow argument: args['task']")

phase("1. Architect & Scope")
scope = await agent(
    f"""You are the Lead Architect for Native Form.
Read AGENTS.md and analyze the following engineering task:
"{task}"

Determine:
1. Which packages are affected (e.g. @native-form/core, @native-form/react, @native-form/zod, etc.).
2. Exact test files to add or update in packages/*/test/.
3. Exact source files likely affected in packages/*/src/.
4. Architectural constraints (zero deps in core, headless DOM truth, re-render isolation).

Do NOT edit any files. Return a concise JSON plan.""",
    schema={
        "type": "object",
        "properties": {
            "packages": {"type": "array", "items": {"type": "string"}},
            "testFiles": {"type": "array", "items": {"type": "string"}},
            "sourceFiles": {"type": "array", "items": {"type": "string"}},
            "acceptanceCriteria": {"type": "array", "items": {"type": "string"}},
        },
        "required": ["packages", "testFiles", "sourceFiles", "acceptanceCriteria"],
    },
    role="Lead Architect",
)
log(f"Architect scoped packages: {scope['packages']}")

phase("2. TDD QA Engineer (RED Phase)")
red_result = await agent(
    f"""You are the Regression Test Engineer for Native Form.
Read AGENTS.md and .agents/skills/regression-test-engineer/SKILL.md.

Task: "{task}"
Architect Scope: {scope}

STRICT TDD RULE (RED PHASE):
1. Write a failing reproduction or feature test in the appropriate packages/*/test/ file.
2. Do NOT modify any production code in packages/*/src/.
3. Run the relevant test suite (`pnpm --filter <pkg> test`) and CONFIRM it fails.
4. Report the exact test file, test name, and failure output.""",
    schema={
        "type": "object",
        "properties": {
            "testFile": {"type": "string"},
            "testName": {"type": "string"},
            "confirmedRed": {"type": "boolean"},
            "failureSummary": {"type": "string"},
        },
        "required": ["testFile", "testName", "confirmedRed", "failureSummary"],
    },
    role="TDD QA (RED)",
)
if not red_result["confirmedRed"]:
    raise RuntimeError(f"TDD RED phase failed: test did not fail before implementation: {red_result}")
log(f"RED confirmed in {red_result['testFile']} :: {red_result['testName']}")

phase("3. Core / Adapter Developer (GREEN Phase)")
green_result = await agent(
    f"""You are the Core & Adapter Developer for Native Form.
Read AGENTS.md and .agents/skills/native-form-core-contributor/SKILL.md.

Task: "{task}"
Failing Test: {red_result['testFile']} ({red_result['testName']})
Failure: {red_result['failureSummary']}

STRICT TDD RULE (GREEN PHASE):
1. Implement the minimal, clean production fix in packages/*/src/ to make the failing test pass.
2. Maintain 0 runtime dependencies in packages/core.
3. Maintain uncontrolled DOM truth and shallowEqual re-render isolation in framework adapters.
4. Run `pnpm verify` (builds, bundle size checks, and all tests) and confirm ALL tests pass.
5. Do NOT commit any changes.""",
    schema={
        "type": "object",
        "properties": {
            "modifiedFiles": {"type": "array", "items": {"type": "string"}},
            "allTestsGreen": {"type": "boolean"},
            "summary": {"type": "string"},
        },
        "required": ["modifiedFiles", "allTestsGreen", "summary"],
    },
    role="Developer (GREEN)",
)
if not green_result["allTestsGreen"]:
    raise RuntimeError(f"Developer GREEN phase failed: {green_result}")
log(f"GREEN confirmed. Modified: {green_result['modifiedFiles']}")

phase("4. Parallel Guardian Audit")
audits = await parallel(
    [
        {
            "role": "Architecture Guardian",
            "skill": ".agents/skills/architecture-guardian/SKILL.md",
            "focus": "Verify 0 runtime dependencies in packages/core/package.json, headless core purity, and re-render isolation.",
        },
        {
            "role": "Compat Guardian",
            "skill": ".agents/skills/backward-compatibility-guardian/SKILL.md",
            "focus": "Verify PublicExportsContract.test.ts passes and run `pnpm run api:extract` to confirm zero unintended breaking changes.",
        },
        {
            "role": "Coverage & Size Auditor",
            "skill": ".agents/skills/release-manager/SKILL.md",
            "focus": "Run `pnpm test:coverage`, `pnpm run size:check`, and `pnpm run release:verify` to confirm all thresholds and gzip budgets pass.",
        },
    ],
    lambda item: agent(
        f"""You are the {item['role']} for Native Form.
Read {item['skill']}.
Focus: {item['focus']}
Modified files: {green_result['modifiedFiles']}
New/updated test: {red_result['testFile']}

Run the required verification commands and report whether the audit PASSES or FAILS.""",
        schema={
            "type": "object",
            "properties": {
                "passed": {"type": "boolean"},
                "findings": {"type": "string"},
            },
            "required": ["passed", "findings"],
        },
        role=item["role"],
    ),
)

for idx, audit in enumerate(audits):
    log(f"Audit #{idx + 1} passed={audit['passed']}: {audit['findings']}")

if not all(a["passed"] for a in audits):
    raise RuntimeError(f"One or more Guardian audits failed: {audits}")

log("Pipeline complete. All changes remain uncommitted for Human Maintainer review.")
