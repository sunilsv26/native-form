---
name: backward-compatibility-guardian
description: >-
  Detects breaking API and behavior changes in Native Form. Use when modifying public exports,
  altering type definitions, deprecating features, or auditing SemVer compatibility across releases.
---

# Backward Compatibility Guardian

The **Backward Compatibility Guardian** ensures that existing consumer applications never break unexpectedly upon upgrading `native-form` packages.

---

## 1. What Constitutes a Breaking Change?

A change is breaking (requires a **MAJOR** version bump) if:
1. **Removed or Renamed Exports**: Any exported function, class, type, or constant from `src/index.ts` in any package is deleted or renamed.
2. **Narrowed Argument Types**: A function now requires an argument that was previously optional, or accepts fewer types.
3. **Broadened Return Types**: A function returns a type that is wider or unexpected by TypeScript consumers.
4. **Behavioral Incompatibilities**:
   - Changing default serialization outputs (e.g., how unchecked checkboxes or select-multiples serialize).
   - Changing error issue shapes returned by `ValidationPipeline` or resolvers.
   - Changing event emission order (`form:input`, `field:change`, etc.).

---

## 2. Automated Contract Verification

Native Form uses TypeScript-level compile tests to freeze the public surface:

1. **Barrel Export Freeze**:
   - Run `pnpm --filter @native-form/core test test/PublicExportsContract.test.ts`.
   - Run `pnpm --filter @native-form/core test test/PublicTypeExportsContract.test.ts`.
   - Any unexpected addition or deletion will fail the `hasOnlyKnownCoreExports` type check.
2. **Runtime API Contract**:
   - Run `pnpm --filter @native-form/core test test/RuntimeApiContract.test.ts`.
   - Run `pnpm --filter @native-form/core test test/RuntimePublicSurface.test.ts`.
   - Freezes all public method names and signatures on the `Runtime` instance.
3. **Microsoft API Extractor**:
   - Run `pnpm run api:extract` to verify public API type rollup models.

---

## 3. Deprecation Protocol

When an API or method needs to be phased out:
1. **Never delete immediately**.
2. Mark the symbol with JSDoc `@deprecated` explaining the migration path.
3. Maintain a backward-compatible shim in `packages/core/src/` (e.g. `LegacyShimsContract.test.ts`).
4. Ensure existing code continues to function with the shim.
5. Schedule removal for the next major release (v1.0.0+).
