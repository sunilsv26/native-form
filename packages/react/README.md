# @native-form/react

React hooks and components for Native Form — native HTML-first forms with zero manual registration.

[![npm version](https://img.shields.io/npm/v/@native-form/react.svg)](https://www.npmjs.com/package/@native-form/react)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

`@native-form/react` wraps the framework-agnostic `@native-form/core` runtime with React-idiomatic hooks, providing uncontrolled DOM performance without unnecessary re-renders.

<p align="center">
  <img src="https://raw.githubusercontent.com/sunilsv26/native-form/main/assets/demo.gif" alt="Native Form with Shadcn UI, Radix Select, Zod, and React 19 useActionState" width="540" />
</p>

👉 **[Launch Interactive Playground (Shadcn + React 19 `useActionState`) on StackBlitz](https://stackblitz.com/github/sunilsv26/native-form?file=examples/react19-shadcn/src/main.tsx&startScript=dev:shadcn)**

---

## Features

- **Ultralight (~4.3 KB gzip)**: Zero external runtime dependencies (only peer dependency on React 18 or 19).
- **No `register()` or `<Controller>` Boilerplate**: Native `<input>`, `<select>`, `<textarea>`, and third-party UI components (Shadcn/Radix UI, Material UI) work directly via standard `name` attributes.
- **Zero Keystroke Re-renders**: Uncontrolled DOM-first inputs keep keystrokes in the browser DOM. Use `selector: (s) => s.errors` to skip form re-renders even on `dirty`/`touched` transitions.
- **Granular Subscriptions (`useWatch`)**: Re-render only the specific components that need to react to field changes or validity.
- **Field-Level State (`useField`)**: Track `touched`, `dirty`, `validating`, and `error` states for individual fields.
- **Dynamic Field Arrays (`useFieldArray`)**: Append, prepend, insert, remove, swap, and move array items with automatic DOM synchronization.
- **Multi-Step Wizards (`useWizard`)**: Build multi-step forms with step-level validation gating and memory preservation.
- **React 18 & 19 Ready**: Full compatibility with React 18, React 19, Next.js (App & Pages Router), Remix, and Vite.

---

## Installation

```bash
npm install @native-form/react
# or
pnpm add @native-form/react
# or
yarn add @native-form/react
```

---

## Quick Start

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
    serializationMode: "typed", // automatically coerces type="number" and range to numbers
    onSubmit: (values) => console.log("Submitted:", values),
  });

  return (
    <form ref={formRef} noValidate>
      <div>
        <label>Email</label>
        <input name="email" type="email" placeholder="jane@example.com" />
        {formState.errors.email && (
          <p style={{ color: "red" }}>{formState.errors.email}</p>
        )}
      </div>

      <div>
        <label>Age</label>
        <input name="age" type="number" placeholder="25" />
        {formState.errors.age && (
          <p style={{ color: "red" }}>{formState.errors.age}</p>
        )}
      </div>

      <button type="submit" disabled={formState.submitting}>
        {formState.submitting ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
}
```

---

## Schema Validation Adapters

Native Form provides dedicated validation adapters for your schema library of choice:

### Zod (`@native-form/zod`)
```bash
npm install @native-form/zod zod
```
```tsx
import { zodResolver } from "@native-form/zod";
import { z } from "zod";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  age: z.number().min(18, "Must be at least 18"),
});

const form = useForm({
  schema: zodResolver(schema),
  serializationMode: "typed", // coerces age to number
  onSubmit: (values) => console.log(values),
});
```

### Yup (`@native-form/yup`)
```bash
npm install @native-form/yup yup
```
```tsx
import { yupResolver } from "@native-form/yup";
import * as yup from "yup";

const schema = yup.object({
  email: yup.string().email().required(),
});

const form = useForm({
  schema: yupResolver(schema),
});
```

### Valibot (`@native-form/valibot`)
```bash
npm install @native-form/valibot valibot
```
```tsx
import { valibotResolver } from "@native-form/valibot";
import * as v from "valibot";

const schema = v.object({
  email: v.pipe(v.string(), v.email()),
});

const form = useForm({
  schema: valibotResolver(schema),
});
```

---

## Advanced Hooks

### Isolated Field State (`useField`)

Use `useField` to create isolated, reusable input components that only re-render when their own field-level state changes (`error`, `touched`, `dirty`, `validating`), without re-rendering the parent form:

```tsx
import { useField, UseFormResult } from "@native-form/react";

interface CustomInputProps {
  form: UseFormResult;
  name: string;
  label: string;
  type?: string;
}

export function CustomInput({ form, name, label, type = "text" }: CustomInputProps) {
  const { error, touched, dirty, validating } = useField({ form, name });

  return (
    <div className="form-field">
      <label>{label}</label>
      <input name={name} type={type} aria-invalid={Boolean(error)} />
      {validating && <span className="validating">Validating...</span>}
      {touched && error && <span className="error">{error}</span>}
    </div>
  );
}
```

### Dynamic Arrays (`useFieldArray`)
```tsx
import { useForm, useFieldArray } from "@native-form/react";

export function TeamForm() {
  const form = useForm();
  const teammates = useFieldArray({
    form,
    name: "teammates",
    keyField: "id", // assigns stable unique ids
  });

  return (
    <form ref={form.formRef}>
      {teammates.fields.map((field, idx) => (
        <div key={field.id}>
          <input name={`teammates.${idx}.name`} defaultValue={field.name} />
          <button type="button" onClick={() => teammates.remove(idx)}>Remove</button>
        </div>
      ))}

      <button type="button" onClick={() => teammates.append({ name: "" })}>
        Add Teammate
      </button>
    </form>
  );
}
```

### Multi-Step Wizard (`useWizard`) & Async Step Submission

`useWizard` coordinates multi-step forms with step-level validation gating. `wizard.next()` returns `Promise<boolean>` indicating whether the current step passed validation before proceeding:

```tsx
import { useForm, useWizard } from "@native-form/react";

export function WizardForm() {
  const form = useForm({ preserveUnmountedValues: true });
  const wizard = useWizard({
    form,
    steps: [
      { id: "personal", title: "Personal Info", fields: ["fullName", "email"] },
      { id: "shipping", title: "Shipping Address", fields: ["address", "zipCode"] },
      { id: "confirm", title: "Confirmation" },
    ],
  });

  // Handling async per-step submission to a backend:
  const handleNext = async () => {
    // 1. Validates the current step's fields
    const isValid = await wizard.next();
    if (!isValid) return;

    // 2. Submit partial step values to your backend API
    const stepData = form.watch();
    await fetch(`/api/save-step/${wizard.stepConfig.id}`, {
      method: "POST",
      body: JSON.stringify(stepData),
    });
  };

  return (
    <form ref={form.formRef}>
      <p>Step {wizard.currentStep + 1} of {wizard.totalSteps}: {wizard.stepConfig.title}</p>

      {wizard.currentStep === 0 && (
        <>
          <input name="fullName" placeholder="Full name" />
          <input name="email" type="email" placeholder="Email" />
        </>
      )}

      {wizard.currentStep === 1 && (
        <>
          <input name="address" placeholder="Address" />
          <input name="zipCode" placeholder="ZIP code" />
        </>
      )}

      {wizard.currentStep === 2 && <p>Review and place your order.</p>}

      <button type="button" onClick={wizard.prev} disabled={wizard.isFirstStep}>
        Back
      </button>

      {!wizard.isLastStep ? (
        <button type="button" onClick={handleNext}>
          Save & Next
        </button>
      ) : (
        <button type="submit">Place Order</button>
      )}
    </form>
  );
}
```

---

## Configuration Options (`useForm`)

When invoking `useForm(options)`, the following configuration options are available:

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `mode` | `"onSubmit" \| "onBlur" \| "onChange" \| "onTouched" \| "all"` | `"onSubmit"` | Initial validation trigger strategy. |
| `reValidateMode` | `"onChange" \| "onBlur" \| "onSubmit"` | `"onChange"` | Re-validation strategy for fields with active errors. Automatically re-validates discrete controls (`checkbox`, `radio`, `select`) on change so corrected errors clear immediately. |
| `renderDomErrors` | `boolean` | `false` | Whether to automatically inject native DOM error elements after inputs. Defaults to `false` in React because error messages are rendered declaratively via `formState.errors`. |
| `serializationMode` | `"native" \| "typed"` | `"native"` | Whether values are serialized as raw FormData strings or coerced typed values (numbers, booleans, arrays). |
| `nesting` | `"flat" \| "nested"` | `"flat"` | Whether dot/bracket notation paths are converted into deep nested objects (e.g. `user.email` -> `{ user: { email } }`). |
| `preserveUnmountedValues` | `boolean` | `false` | When `true`, caches values from fields that unmount from the DOM (e.g. multi-step wizards or conditional inputs). |
| `debounceMs` | `number` | `300` | Debounce delay in milliseconds for async field validation. |
| `asyncValidators` | `Record<string, AsyncFieldValidator>` | `undefined` | Mapping of field names to async validator functions with automatic `AbortSignal` cancellation. |
| `schema` | `SchemaLike` | `undefined` | Schema adapter resolver (`zodResolver`, `yupResolver`, `valibotResolver`). |
| `validator` | `Validator` | `undefined` | Custom validator object with a `validate(values, context)` method. |
| `selector` | `(state: RuntimeFormState) => TSelected` | `undefined` | Fine-grained state selector to subscribe only to specific parts of the form state, preventing unnecessary component re-renders. |
| `subscribe` | `boolean` | `true` | When set to `false`, disables automatic component re-renders on state changes for maximum performance. |
| `onSubmit` | `(values, event?) => void \| Promise<void>` | `undefined` | Async/sync callback invoked upon successful, validated form submission. |
| `onInvalid` | `(errors, values, event?) => void` | `undefined` | Callback invoked when submission fails validation. |

### Return Value (`UseFormResult`)

`useForm()` returns an object with the following properties:

```tsx
const {
  formRef,   // React.RefObject<HTMLFormElement | null> - attach to <form ref={formRef}>
  formState, // RuntimeFormState: { valid, submitting, dirty, touched, errors, values }
  runtime,   // Underlying @native-form/core Runtime instance
  watch,     // Field watcher function: watch(), watch("fieldName"), watch(["f1", "f2"])
} = useForm();
```

---

## React 18/19 StrictMode & Next.js SSR Compatibility

> **Automated Test Proof**: Every claim below is verified by automated test suites in:
> - [`test/StrictModeAndSSR.test.tsx`](test/StrictModeAndSSR.test.tsx) (StrictMode double-mount idempotency, 100% listener/observer cleanup, client hydration, and dynamic post-hydration fields)
> - [`test/ssr.test.tsx`](test/ssr.test.tsx) (Pure Node SSR execution without `window` or `document` and zero `useLayoutEffect` warnings)

### 1. React 18 & 19 StrictMode (Double Mount)
In React 18 and 19 development mode, effects are mounted, unmounted, and remounted immediately to detect resource cleanup issues. `useForm` is fully idempotent:
- **Clean Teardown**: Upon unmount, `runtime.unmount()` removes all DOM event listeners (`submit`, `input`, `change`, `blur`, `reset`), disconnects internal `MutationObserver` instances, aborts active validation requests via `AbortController`, and clears all debounce timers.
- **Fresh Reconnection**: On remount, a fresh runtime instance attaches to `formRef.current` and synchronizes with the DOM without duplicate event firing or state corruption ([verified: submit fires exactly once](test/StrictModeAndSSR.test.tsx)).

### 2. Next.js & Remix SSR (Server-Side Rendering)
- **Zero Hydration Mismatch**: In SSR frameworks (Next.js App/Pages Router, Remix, Astro), standard `<form>` and `<input>` elements render directly into pure HTML on the server. `useForm` injects zero virtual DOM wrappers or client-only attributes, ensuring 100% hydration consistency ([verified via `ReactDOMClient.hydrateRoot`](test/StrictModeAndSSR.test.tsx)).
- **Safe Server Execution**: Uses isomorphic effect hooks so `renderToString` executes in Node environments without accessing DOM globals (`window` or `document`), emitting zero `"useLayoutEffect does nothing on the server"` warnings ([verified in Node SSR](test/ssr.test.tsx)).
- **Dynamic Post-Hydration Fields**: Conditional inputs mounted after client hydration (e.g. toggled by React state) are automatically discovered by `MutationObserver` and validated against schemas without requiring manual re-registration ([verified post-hydration](test/StrictModeAndSSR.test.tsx)).

---

## 📊 Architecture & Design Comparison

| Architectural Feature | Native Form (`@native-form/react`) | React Hook Form | Formik |
| :--- | :---: | :---: | :---: |
| **Field State Model** | **Uncontrolled DOM-First** | Ref Binding (`{...register()}`) | React Context (`getFieldProps`) |
| **Component Boilerplate** | **0 wrappers** (Standard HTML `<input>`) | `<Controller>` required for custom UI | `<Field>` / `<FastField>` wrappers |
| **Re-render Profile** | **Minimal** (Uncontrolled DOM) | Minimal (Uncontrolled) | Re-renders on every change |
| **DOM-to-Schema Type Coercion** | **Automatic** (`number`, `boolean`, `array`) | Per-field flag (`valueAsNumber`) | Manual conversion |
| **Runtime Architecture** | **Framework-Agnostic** (Core runtime) | React Only | React Only |
| **Multi-Step Memory Gating** | **Built-in** (`preserveUnmountedValues`) | `shouldUnregister: false` | Manual state store |
| **React 18 & 19 StrictMode** | ✅ **Verified idempotent lifecycle** | ✅ Supported | ⚠️ Legacy warnings |
| **Next.js SSR Hydration** | ✅ **100% Native HTML match** | ✅ Supported | ⚠️ Component mismatches |

---

## License

MIT © [Sunil S V](https://github.com/sunilsv26)
