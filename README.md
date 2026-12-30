# Native Form

> **Zero-Registration, Native HTML-First Form Engine for Modern Web Apps.**

[![npm version](https://img.shields.io/npm/v/@native-form/core.svg?style=flat&color=0284c7)](https://www.npmjs.com/package/@native-form/core)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@native-form/core?style=flat&color=10b981&label=core%20size)](https://bundlephobia.com/package/@native-form/core)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Tests: 318 Passing](https://img.shields.io/badge/tests-318%20passing-success.svg)](https://github.com/sunilsv26/native-form)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-Strict-3178c6.svg)](https://github.com/sunilsv26/native-form)

Traditional React form libraries force you to wrap every single field in state hooks or registration spreads (`{...register('email')}`) and custom `<Controller>` wrappers. 

**Native Form** flips the paradigm: it treats the browser's native HTML5 DOM as the single source of truth. Form controls are automatically discovered via standard `name` attributes using `MutationObserver`, giving you **uncontrolled DOM performance**, pure HTML JSX, and automatic typed schema validation.

<p align="center">
  <img src="assets/demo.gif" alt="Native Form with Shadcn UI, Radix Select, Zod, and React 19 useActionState" width="540" />
</p>

---

## ⚡️ Try It In 5 Seconds

Test the interactive playground directly in your browser without cloning or installing anything:

👉 **[Launch Interactive Playground (Shadcn + React 19 `useActionState`) on StackBlitz](https://stackblitz.com/github/sunilsv26/native-form?file=examples/react19-shadcn/src/main.tsx&startScript=dev:shadcn)**

---

## 🥊 Native Form vs. Traditional Form Libraries

| Feature | Native Form | React Hook Form | Formik |
| :--- | :---: | :---: | :---: |
| **Field State Model** | **Uncontrolled DOM-First** (`name="..."`) | Ref Binding (`{...register()}`) | React Context (`getFieldProps`) |
| **Custom UI Wrappers** | **0 wrappers** (works with Shadcn / MUI) | `<Controller>` required | `<Field>` / `<FastField>` wrappers |
| **Keystroke Re-renders** | **0 keystroke re-renders** | Minimal (Uncontrolled) | Re-renders on every change |
| **Type Coercion** | **Automatic** (`number`, `boolean`, `array`) | Per-field flag (`valueAsNumber`) | Manual conversion |
| **Multi-Step Memory** | **Built-in** (`preserveUnmountedValues`) | `shouldUnregister: false` | Manual state store |
| **Framework Support** | **Framework-Agnostic Core** + React 18/19 | React Only | React Only |
| **StrictMode & SSR** | ✅ **Verified** ([StrictMode](packages/react/test/StrictModeAndSSR.test.tsx) / [SSR](packages/react/test/ssr.test.tsx)) | ✅ Supported | ⚠️ Legacy warnings |

```tsx
// ❌ Traditional React Form Libraries (Boilerplate-heavy)
<input {...register("user.email", { required: true })} />
<Controller name="age" control={control} render={({ field }) => <input {...field} />} />

// ✅ Native Form (Clean, standard HTML)
<input name="user.email" type="email" required />
<input name="user.age" type="number" />
```

---

## 🌐 Cross-Platform Modular Architecture

Native Form is decoupled into lightweight, composable packages. Use the framework-agnostic core in Vanilla JS, Svelte, or Vue, or use the React hooks adapter:

```
                       ┌───────────────────────┐
                       │   @native-form/core   │ (Vanilla JS, Svelte, Vue, Custom Elements)
                       └───────────┬───────────┘
                                   │
              ┌────────────────────┼────────────────────┐
              ▼                    ▼                    ▼
   ┌─────────────────────┐ ┌───────────────┐ ┌────────────────────┐
   │  @native-form/react │ │ Schema Adapters│ │ Framework Adapters │
   │ (React 18 & 19 Hooks│ │ (Zod/Yup/Vali)│ │(Vue/Svelte Roadmap)│
   └─────────────────────┘ └───────────────┘ └────────────────────┘
```

| Package | Purpose | Install Command |
| :--- | :--- | :--- |
| **[`@native-form/react`](packages/react/README.md)** | Idiomatic React 18 & 19 hooks (`useForm`, `useField`, `useWizard`) | `npm i @native-form/react` |
| **[`@native-form/core`](packages/core/README.md)** | Headless, framework-agnostic core DOM runtime & serializer | `npm i @native-form/core` |
| **[`@native-form/zod`](packages/zod/README.md)** | Ultra-lightweight (~445B gzip) Zod schema resolver | `npm i @native-form/zod zod` |
| **[`@native-form/valibot`](packages/valibot/README.md)** | Ultra-lightweight (~457B gzip) Valibot schema resolver | `npm i @native-form/valibot valibot` |
| **[`@native-form/yup`](packages/yup/README.md)** | Ultra-lightweight (~519B gzip) Yup schema resolver | `npm i @native-form/yup yup` |

---

## 🚀 Quick Start (React + Zod)

### 1. Install

```bash
npm install @native-form/react @native-form/zod zod
```

### 2. Write Your Form

```tsx
import React from "react";
import { useForm } from "@native-form/react";
import { zodResolver } from "@native-form/zod";
import { z } from "zod";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  age: z.number().min(18, "Must be at least 18"),
});

export function LoginForm() {
  const { formRef, formState } = useForm({
    schema: zodResolver(schema),
    serializationMode: "typed", // Automatically coerces type="number" to JS numbers
    onSubmit: (values) => console.log("Validated JSON:", values),
  });

  return (
    <form ref={formRef} noValidate>
      <div>
        <label>Email</label>
        <input name="email" type="email" placeholder="jane@example.com" />
        {formState.errors.email && <p style={{ color: "red" }}>{formState.errors.email}</p>}
      </div>

      <div>
        <label>Age</label>
        <input name="age" type="number" placeholder="25" />
        {formState.errors.age && <p style={{ color: "red" }}>{formState.errors.age}</p>}
      </div>

      <button type="submit" disabled={formState.submitting}>
        {formState.submitting ? "Validating..." : "Submit"}
      </button>
    </form>
  );
}
```

---

## ⚡️ Next.js (App Router & Server Actions)

Native Form is 100% compatible with Next.js App Router, SSR, and Server Actions. Just add `'use client'` at the top:

```tsx
'use client';

import { useForm } from "@native-form/react";
import { zodResolver } from "@native-form/zod";
import { loginAction } from "@/app/actions";
import { loginSchema } from "@/app/schemas";

export default function LoginPage() {
  const { formRef, formState } = useForm({
    schema: zodResolver(loginSchema),
    onSubmit: async (values) => {
      // Pass typed, validated values directly into your Server Action
      await loginAction(values);
    },
  });

  return (
    <form ref={formRef}>
      <input name="email" type="email" />
      <input name="password" type="password" />
      <button type="submit" disabled={formState.submitting}>Sign In</button>
    </form>
  );
}
```

---

## 🧩 UI Libraries & React 19 `useActionState` (Zero `<Controller>`)

Native Form `v0.1.6+` automatically tracks programmatic `.value`/`.checked` updates and native `RadioNodeList` groups, so **Shadcn/Radix UI** and **Material UI** work without `<Controller>` wrappers:

```tsx
const { formRef, formState } = useForm({
  schema: zodResolver(workspaceSchema),
  serializationMode: "typed",
  // Zero keystroke re-renders: only re-render when validation errors change
  selector: (s) => s.errors,
  onSubmit: (values) => startTransition(() => submitAction(values)),
});

return (
  <form ref={formRef} noValidate>
    <Input name="workspaceName" />
    <ShadcnSelect name="plan" options={plans} />
    <button type="submit" disabled={isPending}>Create</button>
  </form>
);
```

See the full runnable demo in [`examples/react19-shadcn`](examples/react19-shadcn/src/main.tsx).

---

## 🌐 Works Outside React (Vanilla JS / Vue / Svelte / Web Components)

`@native-form/core` has **zero runtime dependencies** and attaches directly to any `<form>` element without a framework:

```ts
import { Runtime } from "@native-form/core";
import { zodResolver } from "@native-form/zod";
import { z } from "zod";

const form = document.querySelector("form")!;

const runtime = new Runtime({
  mode: "onSubmit",
  serializationMode: "typed",
  schema: zodResolver(z.object({ email: z.string().email(), age: z.number().min(18) })),
  onSubmit: (values) => console.log("Validated:", values),
});

runtime.mount(form);
```

See [`packages/core/README.md`](packages/core/README.md) for Vanilla JS, Vue, Svelte, and Web Component examples.

---

## ⚖️ Best Fit

- **Native HTML & UI Libraries**: Ideal for standard HTML forms, Shadcn/Radix/MUI components, Next.js Server Actions, React 19 `useActionState`, and multi-step wizards with zero `{...register()}` boilerplate and zero keystroke re-renders.
- **Custom Non-DOM Widgets**: Rich-text editors or custom widgets without a native `<input>` can still integrate cleanly using `useField` or a synced `<input type="hidden" name="..." />`.

---

## 🔍 Auditable Test Proof

All lifecycle and rendering claims are backed by automated tests:
- **React 18/19 StrictMode**: Mount → unmount → remount idempotency, 1:1 event listener detachment, observer disconnects, and in-flight timer cancellations are verified in [`packages/react/test/StrictModeAndSSR.test.tsx`](packages/react/test/StrictModeAndSSR.test.tsx).
- **SSR & Hydration**: Pure Node SSR rendering (`renderToString`) without DOM globals (`window`/`document`), zero `useLayoutEffect` warnings, client hydration (`hydrateRoot`) with zero mismatches, and dynamic post-hydration field discovery are verified in [`packages/react/test/ssr.test.tsx`](packages/react/test/ssr.test.tsx) and [`packages/react/test/StrictModeAndSSR.test.tsx`](packages/react/test/StrictModeAndSSR.test.tsx).

---

## 🤝 Contributing & Community

Contributions, issues, and feature requests are welcome!

- **Report a Bug or Request a Feature**: Open an issue on [GitHub Issues](https://github.com/sunilsv26/native-form/issues)
- **Contribution Guide**: Read our [CONTRIBUTING.md](docs/CONTRIBUTING.md) to set up the local monorepo and run tests.

---

## 📄 License

MIT © [Sunil S V](https://github.com/sunilsv26)
