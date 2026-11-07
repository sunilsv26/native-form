/* @vitest-environment jsdom */

import { act } from "react";
import { describe, expect, it } from "vitest";
import { useForm, useField } from "../src";
import { renderReact } from "./testUtils";

describe("Component Libraries React Integration (MUI / Radix)", () => {
  it("MUI Select pattern: clears validation error when hidden input.value is changed programmatically", async () => {
    let capturedForm!: ReturnType<typeof useForm>;

    function MuiSelectSimulatedForm() {
      const form = useForm({
        mode: "onChange",
        validator: {
          validate: (values: { hostingTier?: string }) => {
            if (!values.hostingTier) {
              return {
                success: false as const,
                issues: [{ name: "hostingTier", message: "Hosting tier required" }],
              };
            }
            return {
              success: true as const,
              values,
            };
          },
        },
      });
      capturedForm = form;

      return (
        <form ref={form.formRef}>
          {/* MUI Select renders a hidden input with name and value */}
          <input type="hidden" name="hostingTier" defaultValue="" />
          <button type="submit">Submit</button>
        </form>
      );
    }

    const view = await renderReact(<MuiSelectSimulatedForm />);

    // Trigger validation error via submit
    const submitBtn = view.container.querySelector("button")!;
    await act(async () => {
      submitBtn.click();
      await Promise.resolve();
    });

    expect(capturedForm.formState.errors.hostingTier).toBe("Hosting tier required");

    // Simulate MUI Menu selection: React updates input.value directly without native DOM events
    const hiddenInput = view.container.querySelector('input[name="hostingTier"]') as HTMLInputElement;
    await act(async () => {
      hiddenInput.value = "dedicated";
      await new Promise((r) => setTimeout(r, 20));
    });

    // The error should now be automatically cleared!
    expect(capturedForm.formState.errors.hostingTier).toBeUndefined();
    expect(capturedForm.formState.values.hostingTier).toBe("dedicated");

    await view.cleanup();
  });

  it("MUI Rating pattern: correctly tracks rating value when radio group stars are clicked", async () => {
    let capturedForm!: ReturnType<typeof useForm>;

    function MuiRatingSimulatedForm() {
      const form = useForm({
        mode: "onChange",
      });
      capturedForm = form;

      return (
        <form ref={form.formRef}>
          {/* MUI Rating renders a sequence of radios */}
          <input type="radio" name="rating" value="1" />
          <input type="radio" name="rating" value="2" />
          <input type="radio" name="rating" value="3" />
          <input type="radio" name="rating" value="4" />
          <input type="radio" name="rating" value="5" />
        </form>
      );
    }

    const view = await renderReact(<MuiRatingSimulatedForm />);

    const star4 = view.container.querySelector('input[value="4"]') as HTMLInputElement;

    await act(async () => {
      star4.checked = true;
      star4.dispatchEvent(new Event("change", { bubbles: true }));
      await Promise.resolve();
    });

    expect(capturedForm.formState.values.rating).toBe("4");

    await view.cleanup();
  });
});
