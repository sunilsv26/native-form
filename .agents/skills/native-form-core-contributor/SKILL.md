---
name: native-form-core-contributor
description: >-
  Production guide for developing, refactoring, and adding features in @native-form/core
  and @native-form/react. Use when implementing core runtime features, modifying DOM discovery,
  or writing React hooks while preserving architectural boundaries, zero-dependency guarantees,
  and re-render performance.
---

# Native Form Core Architecture & Contributor Guide

This skill governs the development and maintenance of `@native-form/core` and `@native-form/react`. Any code modification must adhere to the architectural invariants below.

---

## 1. Non-Negotiable Invariants

1. **Zero External Runtime Dependencies**:
   `@native-form/core` must have **0** runtime dependencies. It interacts directly with the browser's native DOM API. Never add external helper libraries (no lodash, no ramda, no micro-utilities).
2. **Framework Decoupling**:
   `@native-form/core` must remain 100% pure TypeScript/DOM. It must never import from `react`, `react-dom`, or any other framework. Framework adapters wrap the core; they never leak downward into it.
3. **HTML-First & DOM as Single Source of Truth**:
   The DOM is the source of truth for uncontrolled inputs. We do not maintain redundant virtual models of simple input strings that mirror the DOM unless requested (`preserveUnmountedValues` or controlled state).
4. **Re-render Isolation in React**:
   Typing in one field must **NEVER** re-render the entire form or sibling fields. Components subscribing via `useField` or `useWatch` must only re-render when their specific observed slice changes (using `shallowEqual`).

---

## 2. Core Architecture Responsibilities

Collaborators in `packages/core/src/` have strict, separated responsibilities:

| Collaborator | Location | Responsibility & Ownership | What It MUST NOT Own |
| :--- | :--- | :--- | :--- |
| **`Runtime`** | `src/runtime/` | Orchestrates form lifecycle, event dispatch, and coordination between collaborators. | Detailed DOM traversal, validation algorithms, serialization details. |
| **`Discovery`** | `src/discovery/` | Discovers named native form controls in `<form>` and registers them into `FieldRegistry`. Handles checkbox grouping & radio button selection. | Mutation policy, event handlers, validation. |
| **`FieldNode`** | `src/field/` | Owns field-level state: `dirty`, `touched`, `validating`, `initialValue`, `value`, `error`. | Cross-field relations, serialization of the whole form. |
| **`FieldRegistry`** | `src/field/` | Map storage for `FieldNode` instances keyed by field name. | Business logic. |
| **`Serializer`** | `src/serialization/` | Reads DOM values and converts them to flat or nested JS objects (handling typing, booleans, files, select-multiple). | Event listeners or lifecycle. |
| **`ValidationPipeline`**| `src/validation/` | Executes native HTML5 validation, schema validators, or async validators with debounce and abort signals. | DOM manipulation or rendering error messages. |
| **`FieldErrorRenderer`**| `src/errors/` | Projects error messages onto the DOM (`aria-invalid`, `aria-describedby`, error containers). | Computing validation outcomes. |

---

## 3. React Integration Guidelines (`@native-form/react`)

1. **Subscriptions with `useSyncExternalStore`**:
   - `useForm` and `useWatch` subscribe to `runtime.subscribe(listener)`.
   - Never use polling or `setInterval`.
2. **React 18 & 19 Conformance**:
   - Must handle `StrictMode` double-mounting idempotently without duplicating listeners or firing redundant events.
   - Must support SSR without hydration mismatch (`useIsomorphicLayoutEffect` pattern).
3. **Selector Ergonomics**:
   - `useWatch` accepts a selector function: `useWatch({ form, selector: (s) => s.values.email })`.
   - Uses `shallowEqual` to compare previous and next selected values. If equal, bypass React state updates.

---

## 4. Verification Workflow

Before concluding any work on core or react:
1. **Verify Bundle Size**: Run `pnpm run size:check` to ensure `@native-form/core` is <= 18 KB gzip and `@native-form/react` is <= 8 KB gzip.
2. **Run Tests & Thresholds**: Run `pnpm test:coverage` to ensure tests pass and code coverage does not drop.
3. **Audit Public Exports**: If modifying public APIs or types, ensure `PublicExportsContract.test.ts` is updated and matches exports.
