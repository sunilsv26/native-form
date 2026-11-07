---
name: architecture-guardian
description: >-
  Protects the existing architecture of Native Form. Use to enforce non-negotiable
  architectural boundaries, zero runtime dependencies, headless core purity, DOM as
  single source of truth, and React re-render isolation.
---

# Architecture Guardian

The **Architecture Guardian** is the non-negotiable gatekeeper of Native Form's design integrity. It ensures that no code addition or refactoring violates core principles.

---

## 1. Core Architectural Invariants

Whenever reviewing, refactoring, or authoring code, you must enforce:

1. **Zero Runtime Dependencies in Core**:
   `packages/core` MUST have `0` dependencies in `dependencies`. Native Form uses pure DOM APIs. Never import third-party libraries (no lodash, no micro-utilities, no polyfills).
2. **Strict Downward Decoupling**:
   `packages/core` must NEVER import from `@native-form/react`, `react`, `react-dom`, or framework adapters. Adapters wrap the headless core; the core never knows about any UI framework.
3. **DOM as the Single Source of Truth**:
   Native Form is HTML-first. For uncontrolled inputs, the DOM holds the field state. The runtime discovers elements; it does not maintain a parallel duplicate virtual DOM unless explicitly configured (`preserveUnmountedValues`).
4. **Re-render Isolation in Framework Adapters**:
   Typing in field `A` must NEVER trigger re-renders in field `B` or the form root. Components using `useField` or `useWatch` must only re-render when their specific observed slice changes (enforced via `shallowEqual`).

---

## 2. Collaborator Responsibility Boundaries

Ensure code changes are placed in the correct collaborator:

| Collaborator | Location | Allowed Responsibilities | Forbidden Responsibilities |
| :--- | :--- | :--- | :--- |
| **`Runtime`** | `src/runtime/` | Lifecycle orchestration, event listeners, coordinating collaborators. | Direct serialization math, validation logic, rendering error DOM nodes. |
| **`Discovery`** | `src/discovery/` | Traversing `<form>` controls, handling checkbox & radio grouping. | Event listener attachment, validation dispatch. |
| **`FieldNode`** | `src/field/` | Field-local state (`dirty`, `touched`, `value`, `validating`). | Whole-form aggregation, cross-field dependencies. |
| **`Serializer`** | `src/serialization/` | Extracting flat/nested values from controls, type coercion. | Form lifecycle, event dispatch. |
| **`ValidationPipeline`**| `src/validation/`| Running native/schema/async validation with debounce and abort. | Direct DOM mutations or error formatting. |
| **`FieldErrorRenderer`**| `src/errors/` | Updating `aria-invalid`, `aria-describedby`, error DOM containers. | Determining validity or business logic. |

---

## 3. Architecture Guardian Checklist

Before approving any architectural change:
- [ ] No new dependencies added to `packages/core/package.json` (`dependencies` is empty `{}`).
- [ ] No circular imports across packages or within `src/`.
- [ ] Memory safety: event listeners are removed cleanly in `runtime.unmount()`.
- [ ] React 18 & 19 `StrictMode` double-mounting passes without duplicate listeners.
- [ ] Gzip bundle size remains within budget (`pnpm run size:check`).
