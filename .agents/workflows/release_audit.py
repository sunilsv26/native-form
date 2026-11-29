"""
Native Form — Pre-Release Audit Workflow for Antigravity
Performs parallel verification of builds, coverage, API surface, bundle sizes,
version alignment, and npm dry-run tarballs before publishing.
"""

phase("1. Workspace Verification & API Surface")
verify_res = await parallel(
    [
        {"name": "verify", "cmd": "pnpm verify"},
        {"name": "coverage", "cmd": "pnpm test:coverage"},
        {"name": "api_extract", "cmd": "pnpm run api:extract"},
        {"name": "release_verify", "cmd": "pnpm run release:verify"},
    ],
    lambda check: agent(
        f"""Run `{check['cmd']}` in the workspace root and report if it succeeds cleanly with exit code 0.
Do not modify any files.""",
        schema={
            "type": "object",
            "properties": {
                "passed": {"type": "boolean"},
                "summary": {"type": "string"},
            },
            "required": ["passed", "summary"],
        },
        role=f"Check: {check['name']}",
        model="flash",
    ),
)

for item in verify_res:
    log(f"Check passed={item['passed']}: {item['summary']}")

if not all(r["passed"] for r in verify_res):
    raise RuntimeError(f"Pre-release checks failed: {verify_res}")

phase("2. Version Alignment & Changelog Audit")
manifest_audit = await agent(
    """Read `.agents/skills/release-manager/SKILL.md`.
Check:
1. All publishable `packages/*/package.json` versions are aligned.
2. `CHANGELOG.md` includes an entry for the current version.
3. `git status` is clean or only contains intended release changes.
Do NOT commit, tag, or publish.""",
    schema={
        "type": "object",
        "properties": {
            "ready": {"type": "boolean"},
            "version": {"type": "string"},
            "notes": {"type": "string"},
        },
        "required": ["ready", "version", "notes"],
    },
    role="Release Manager",
)
log(f"Release Manager ready={manifest_audit['ready']} (v{manifest_audit['version']}): {manifest_audit['notes']}")
