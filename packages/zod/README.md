# @native-form/zod

Zod schema validation adapter for Native Form.

[![npm version](https://img.shields.io/npm/v/@native-form/zod.svg)](https://www.npmjs.com/package/@native-form/zod)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

> **Microscopic footprint**: Adds only **445 bytes (gzip)** to your application bundle with zero runtime dependencies.

## Installation

```bash
npm install @native-form/zod zod
# or
pnpm add @native-form/zod zod
# or
yarn add @native-form/zod zod
```

## Usage

```tsx
import { useForm } from "@native-form/react";
import { zodResolver } from "@native-form/zod";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  age: z.number().min(18, "Must be at least 18"),
});

export function LoginForm() {
  const { formRef, formState } = useForm({
    schema: zodResolver(loginSchema),
    serializationMode: "typed", // automatically coerces type="number" to JS numbers
    onSubmit: (values) => {
      console.log("Validated values:", values);
    },
  });

  return (
    <form ref={formRef} noValidate>
      <input name="email" type="email" />
      {formState.errors.email && <p>{formState.errors.email}</p>}

      <input name="password" type="password" />
      {formState.errors.password && <p>{formState.errors.password}</p>}

      <input name="age" type="number" />
      {formState.errors.age && <p>{formState.errors.age}</p>}

      <button type="submit">Log In</button>
    </form>
  );
}
```

Works with both [`@native-form/react`](https://www.npmjs.com/package/@native-form/react) and [`@native-form/core`](https://www.npmjs.com/package/@native-form/core).

## License

MIT © [Sunil](https://github.com/sunilsv26)

