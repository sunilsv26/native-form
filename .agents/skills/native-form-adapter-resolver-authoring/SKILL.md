---
name: native-form-adapter-resolver-authoring
description: >-
  Production runbook for creating or updating framework adapters (Vue, Svelte, Solid)
  and schema resolvers (Zod, Valibot, Yup, ArkType, Superstruct) for Native Form.
  Ensures 100% compliance with @native-form/adapter-contracts, Standard Schema specifications,
  and micro bundle size budgets (< 800 B for resolvers, < 8 KB for adapters).
---

# Native Form Adapter & Resolver Authoring Runbook

Use this runbook when authoring, updating, or maintaining framework adapters (e.g., `@native-form/vue`, `@native-form/svelte`) or schema validation resolvers (e.g., `@native-form/arktype`, `@native-form/zod`).

---

## 1. Schema Resolver Standards

Every schema resolver must adhere to the following rules:

### A. Standard Schema v1 Compliance
Resolvers must conform to the [Standard Schema specification](https://standardschema.dev/):
- Return `{ success: true, values: ... }` when valid.
- Return `{ success: false, issues: [{ name: "path.to.field", message: "..." }] }` when invalid.
- Normalize issues path: string keys or `{ key }` objects must be converted to standard dot-notation (`user.profile.name` or `items.0.title`).

### B. Size Ceiling (< 800 Bytes Gzip)
Schema resolvers must be ultra-thin shims:
- **Never bundle the validation library itself** (e.g. do not bundle `zod`, `valibot`, `yup`, or `arktype`).
- Always list the validation library in `peerDependencies` and `devDependencies`, and mark it as `--external` in `tsup` build.
- Gzip size must stay **under 800 Bytes**.

### C. Adapter Contract Parity Suite
Every resolver package must import and execute the shared contract suite from `@native-form/adapter-contracts`:

```ts
import { runAdapterContractTests } from "@native-form/adapter-contracts";
import { describe } from "vitest";
import { myResolver } from "../src";

describe("myResolver adapter contract compliance", () => {
  runAdapterContractTests({
    createResolver: myResolver,
    // Provide sample schema definitions matching the schema library
  });
});
```

---

## 2. Framework Adapter Standards (Vue, Svelte, Solid)

When creating a new framework adapter (e.g. `@native-form/vue`):
1. **Core Dependency**:
   - Depend on `@native-form/core: "workspace:*"`.
   - Never re-implement discovery, serialization, or validation in the adapter.
2. **Reactivity & Subscriptions**:
   - Use the framework's idiomatic reactivity system (e.g., `shallowRef` in Vue 3, runes `$state` in Svelte 5, signals in SolidJS).
   - Subscribe to `runtime.subscribe(listener)` on mount, and detach cleanly on unmount.
3. **Form Ref Binding**:
   - Expose a template ref or directive to bind the `<form>` element to the runtime.
4. **Size Ceiling (< 8 KB Gzip)**:
   - Ensure externalization of the host framework (`vue`, `svelte`, `solid-js`).
   - Add the new package to `tools/check-bundle-size.mjs` with an appropriate budget.

---

## 3. Checklist for New Packages

- [ ] Add package folder under `packages/<name>` with `package.json` and `tsconfig.json`.
- [ ] Set `type: "module"` with dual ESM/CJS exports via `tsup`.
- [ ] Run adapter contract tests from `@native-form/adapter-contracts`.
- [ ] Add budget entry to `tools/check-bundle-size.mjs`.
- [ ] Register package in `turbo.json` and root `package.json` scripts if needed.
- [ ] Verify `pnpm verify` and `pnpm test:coverage` pass cleanly.
