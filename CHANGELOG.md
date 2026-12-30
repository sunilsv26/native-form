# Changelog

All notable changes to this project are documented in this file.

## 0.1.8 - 2026-12-30

### Changed

- Defaulted `useForm` validation `mode` in `@native-form/react` to `"onSubmit"` (while keeping `reValidateMode: "onChange"`), ensuring zero keystroke re-renders out of the box before form submission.

### Documentation

- Added an interactive demo GIF (`assets/demo.gif`) to the root `README.md` and `@native-form/react` README showcasing Shadcn UI, Radix Select, Zod, and React 19 `useActionState` with zero keystroke re-renders.
- Polished GitHub and npm package READMEs (`@native-form/core`, `@native-form/react`, `@native-form/zod`, `@native-form/valibot`, `@native-form/yup`) with Vanilla JS usage, unified comparison table, and accurate gzip bundle sizes.

## 0.1.7 - 2026-11-29

### Fixed

- Memoized the `errors` object reference returned by `Runtime.getFormState()` in `@native-form/core` when error keys and messages are unchanged, preventing unnecessary React re-renders with `useForm` object selectors (e.g., `selector: (s) => ({ errors: s.errors, submitting: s.submitting })`).

### Added

- Added `examples/react19-shadcn` playground demonstrating **Shadcn / Radix UI Select** (`@radix-ui/react-select`) + **React 19 `useActionState`** with zero `<Controller>` wrappers and a live render counter.
- Added Antigravity native multi-agent TDD and release orchestration pipelines (`.agents/workflows/tdd_pipeline.py`, `.agents/workflows/release_audit.py`) and HITL safety hooks (`.agents/hooks.json`).
- Updated GitHub and npm package READMEs (`@native-form/core`, `@native-form/react`) with verified bundle sizes, `318+` test metrics, and React 19 / Shadcn usage.

## 0.1.6 - 2026-11-07

### Added

- Native UI component library compatibility for `@native-form/core`:
  - Hooked programmatic `.value` and `.checked` assignments with microtask coalescing to automatically detect changes made by UI libraries (e.g., Material UI, Radix UI, Shadcn, Headless UI) without requiring synthetic event wrappers.
  - Radio group value resolution via browser-native `RadioNodeList` in `FieldNode` and `Serializer`, enabling seamless support for segmented controls and star ratings (e.g. `<Rating />`).
- Architectural guardian skills (`architecture-guardian`, `backward-compatibility-guardian`, `regression-test-engineer`, `release-manager`, `component-library-integration-guardian`).
- Zero-dependency bundle size enforcement (`tools/check-bundle-size.mjs`) and pre-release validation (`tools/verify-release.mjs`).

### Fixed

- Fixed MUI Select / dropdown validation errors not clearing when selecting an item from synthetic portal menus.
- Fixed MUI Rating / radio groups returning `undefined` or `NaN` validation errors when selecting stars.
- Fixed duplicate `field:change` and `field:update` events during form reset flows.

### Verification

- 318 / 318 tests passing across all packages.
- Strict test coverage threshold gates enforced (`@native-form/core` >= 85%, `@native-form/react` >= 90%).
- Bundle size budgets verified (< 18 KB core, < 8 KB react, < 800 B resolvers).
- Pre-release tarball verification passed cleanly across all packages.

## 0.5.0-rc.1 - 2026-10-23

### Added

- Field array path utilities in `@native-form/core`:
  - `splitPath`, `parseArrayItemPath`, `isArrayItemPath`, `matchArrayItemPath`, `shiftArrayItemIndex`, `remapArrayItemIndex`.
- `useWatch` hook in `@native-form/react` supporting single-field, multi-field, and custom selector subscriptions with default values.
- `useField` selector option for fine-grained field slice subscriptions (e.g. error-only).
- `useForm` `selector` and `subscribe: false` options for decoupled form-level rendering.
- Synchronous `form.watch` helper on `UseFormResult`.
- `@native-form/yup` validation adapter (`yupResolver`).
- `@native-form/adapter-contracts` shared adapter test matrix and fixtures.
- `shallowEqual` structural equality utility for objects and arrays.

### Changed

- Stabilized indexed field lifecycle in `Runtime`: existing fields retain `dirty` and `touched` states during dynamic additions, and removed fields have stale error UI and records cleared.
- Fixed control rename and re-index discovery in `Discovery` and `FieldRegistry` to unregister stale registry keys.
- Exported `FieldEvents`, `ValidationEvents`, `FormEvents`, and `NativeFormElement` from `@native-form/core` entry point, resolving all API Extractor warnings.

### Verification

- `pnpm verify` passes (146 tests across core, react, zod, and yup).
- `api:extract` passes cleanly for core, react, zod, and yup with 0 errors and 0 warnings.
- Workspace production build passes across all packages and the Vite example app.

## 0.1.0-rc.1 - 2026-07-09

### Added

- Browser edge-case runtime coverage for native controls and lifecycle behavior, including:
  - checkbox, radio, select multiple, disabled field serialization semantics
  - dynamic field mount and unmount handling
  - dotted field name and nested value submit scenarios
  - rapid input value stability and submit-during-validation behavior

### Changed

- Runtime async cancellation semantics now enforce latest-wins behavior for overlapping validations.
- Stale or aborted validation completions no longer trigger submit or invalid callback side effects.

### Verification

- `pnpm verify` passes from repository root.
- `@native-form/core` contract and public surface tests pass.
- Workspace build passes for all packages and example app.
