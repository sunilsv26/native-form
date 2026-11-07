---
name: native-form-qa-and-regression-testing
description: >-
  Production quality engineering and regression verification protocol for Native Form.
  Use when writing unit or integration tests, debugging edge cases, auditing test coverage,
  or fixing reported bugs to prevent regressions across releases.
---

# Native Form QA & Regression Testing Protocol

This skill enforces the testing standards and regression prevention protocols for the `native-form` monorepo.

---

## 1. The Reproduction-First Rule for Bug Fixes

Whenever a bug is reported or an edge-case behavior is identified:
1. **Never write implementation code first**.
2. Create a test reproducing the bug in the package's `test/` directory.
3. Run the test suite: verify that the test **fails** for the exact reason reported.
4. Implement the fix in the source code.
5. Re-run tests: verify that the new test **passes** and no existing tests break.
6. The reproduction test remains permanently in the test suite to guarantee zero regression.

---

## 2. Senior QA Test Matrix Requirements

All significant features or architectural changes must be tested against the Senior QA Matrix:

### A. DOM Conformance & Edge Shapes
- Single checkbox, multi-checkbox sharing the same `name`, radio button groups, `<select multiple>`, dynamic `<input type="file">`, and `<input type="range">`.
- Huge forms: Verify that forms with 200+ inputs mount, validate, and serialize cleanly under 50ms without performance bottlenecks (`FailureModesAndBoundaries.test.ts`).
- Corrupted/Degraded DOM: Fields removed from DOM without notice, elements missing name attributes, or detached form elements.

### B. Concurrency & Async Race Conditions
- Fast keystrokes with slow server-side validation: Ensure an older in-flight response never overwrites a newer keystroke validation outcome.
- AbortController cancellations: When submitting or unmounting while async validation is in-flight, ensure controller aborts cleanly without throwing unhandled rejections.

### C. React StrictMode & SSR
- React StrictMode double-mounting: Mounting -> Unmounting -> Remounting must not create duplicate listeners, duplicate error spans, or corrupted state.
- SSR pre-rendering: Initial render in Node environment (without `window`/`document`) must return safe default state without throwing.

### D. Security & Prototype Safety
- Prevent prototype pollution keys: Fields with names like `__proto__`, `constructor`, or `prototype` must not pollute JavaScript object prototypes.

---

## 3. Coverage & Verification Commands

Always run and verify these commands before concluding work:

```bash
# 1. Run all tests with V8 coverage thresholds
pnpm test:coverage

# 2. Check bundle size budgets across all packages
pnpm run size:check

# 3. Full monorepo verify (build + size check + test)
pnpm verify

# 4. Verify public API surface contracts
pnpm run api:extract
```

### Coverage Threshold Rules:
- `@native-form/react`: Minimum **90% Lines**, **85% Branches**, **95% Functions**.
- `@native-form/core`: Minimum **85% Lines**, **85% Branches**, **90% Functions**.
- Any PR that drops coverage below these gates is considered blocked.
