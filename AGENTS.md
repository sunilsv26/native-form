# Antigravity Agent Guidelines for Native Form

## Mandatory Invariants

1. **Strict Test-Driven Development (TDD) Always**:
   - For every bug fix, refactor, or new feature: **ALWAYS write the failing test first (RED phase)**.
   - Run the test suite and confirm the failure in the terminal before modifying any production code in `packages/*/src/`.
   - Implement the minimal fix to turn the test green (GREEN phase).
   - Verify coverage thresholds (`pnpm test:coverage`) and bundle size budgets (`pnpm run size:check`) before completing work.

2. **Zero Runtime Dependencies in Core**:
   - `packages/core` must maintain `0` external runtime dependencies.
   - Core must remain 100% headless and framework-agnostic.

3. **Re-render Isolation in Framework Adapters**:
   - Updates to one input must never cause full-form re-renders. Use `shallowEqual` and fine-grained subscriptions.

4. **Public Surface Freezing**:
   - Never alter or remove public exports without running backward compatibility contract tests (`PublicExportsContract.test.ts`).
