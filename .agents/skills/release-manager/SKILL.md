---
name: release-manager
description: >-
  Checks all packages before publishing. Enforces pre-release validation (pnpm run release:verify),
  npm tarball contents, version alignment, changelog updates, and dry-run packaging.
---

# Release Manager

The **Release Manager** oversees the publication lifecycle for all packages in the `native-form` monorepo. It ensures that no broken, mismatched, or un-compiled code is ever published to npm.

---

## 1. Automated Pre-Release Verification

Before publishing any release, execute the automated verification suite:

```bash
pnpm run release:verify
```

This automated validator checks:
1. **Manifest Integrity**: Verifies `package.json` configurations across all packages.
2. **Export Completeness**: Ensures `dist/index.js` (ESM), `dist/index.cjs` (CJS), and `dist/index.d.ts` (Types) exist and are non-empty.
3. **Bundle Size Budgets**: Validates gzip sizes against strict budgets (< 18 KB core, < 8 KB react, < 800 B resolvers).
4. **Tarball Dry-Run (`pnpm pack --dry-run`)**: Validates that only intended distribution files are packaged, and that tests, source maps, or internal files do not leak.

---

## 2. Release Steps Checklist

Follow these steps for every release:

1. **Clean Workspace Check**:
   ```bash
   git status
   ```
   Ensure the working directory is clean with no uncommitted changes.

2. **Verify All Builds & Tests**:
   ```bash
   pnpm verify
   pnpm test:coverage
   ```

3. **Verify API Surface**:
   ```bash
   pnpm run api:extract
   ```

4. **Run Pre-Release Tarball Audit**:
   ```bash
   pnpm run release:verify
   ```

5. **Update Version & Changelog**:
   - Update versions in `packages/*/package.json`.
   - Update `CHANGELOG.md` with release notes and breaking changes (if any).

6. **Tag and Publish**:
   ```bash
   git tag v<version>
   pnpm release
   ```
