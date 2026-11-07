/* @vitest-environment jsdom */

import { describe, expect, it } from "vitest";
import { createValidator, StandardSchemaV1, Validator } from "../src/Validation";

describe("createValidator & StandardSchema adapter", () => {
  it("returns plain validator untouched when ~standard is absent", async () => {
    const customValidator: Validator<{ username: string }> = {
      validate: async (values) => ({
        success: true,
        values,
      }),
    };

    const adapted = createValidator(customValidator);
    expect(adapted).toBe(customValidator);

    const result = await adapted.validate({ username: "alice" });
    expect(result).toEqual({ success: true, values: { username: "alice" } });
  });

  it("adapts StandardSchemaV1 validation success correctly", async () => {
    const standardSchema: StandardSchemaV1<{ count: number }> = {
      "~standard": {
        version: 1,
        vendor: "test-schema",
        validate: (values) => ({
          value: { count: Number(values.count) },
        }),
      },
    };

    const validator = createValidator(standardSchema);
    const result = await validator.validate({ count: "42" });

    expect(result).toEqual({
      success: true,
      values: { count: 42 },
    });
  });

  it("adapts StandardSchemaV1 validation failure with string, object keys, and empty paths", async () => {
    const standardSchemaWithIssues: StandardSchemaV1 = {
      "~standard": {
        version: 1,
        vendor: "test-schema",
        validate: () => ({
          issues: [
            {
              message: "Username is too short",
              path: ["user", "name"],
            },
            {
              message: "Index item invalid",
              path: [{ key: "items" }, { key: 0 }, { key: "title" }],
            },
            {
              message: "Root level error",
              path: [],
            },
            {
              message: "Undefined path error",
              path: undefined,
            },
          ],
        }),
      },
    };

    const validator = createValidator(standardSchemaWithIssues);
    const result = await validator.validate({});

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.issues).toEqual([
        { name: "user.name", message: "Username is too short" },
        { name: "items.0.title", message: "Index item invalid" },
        { name: "", message: "Root level error" },
        { name: "", message: "Undefined path error" },
      ]);
    }
  });
});
