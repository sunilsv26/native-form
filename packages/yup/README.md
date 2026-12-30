# @native-form/yup

Yup schema validation adapter for Native Form.

[![npm version](https://img.shields.io/npm/v/@native-form/yup.svg)](https://www.npmjs.com/package/@native-form/yup)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

> **Microscopic footprint**: Adds only **519 bytes (gzip)** to your application bundle with zero runtime dependencies.

## Installation

```bash
npm install @native-form/yup yup
# or
pnpm add @native-form/yup yup
# or
yarn add @native-form/yup yup
```

## Usage

```tsx
import { useForm } from "@native-form/react";
import { yupResolver } from "@native-form/yup";
import * as yup from "yup";

const loginSchema = yup.object({
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup.string().min(8, "Password must be at least 8 characters").required(),
});

export function LoginForm() {
  const { formRef, formState } = useForm({
    schema: yupResolver(loginSchema),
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

      <button type="submit">Log In</button>
    </form>
  );
}
```

Works with both [`@native-form/react`](https://www.npmjs.com/package/@native-form/react) and [`@native-form/core`](https://www.npmjs.com/package/@native-form/core).

## License

MIT © [Sunil](https://github.com/sunilsv26)

