/* @vitest-environment jsdom */

import { describe, expect, it, vi } from "vitest";
import { Runtime } from "../src/Runtime";

function createForm(markup: string): HTMLFormElement {
  const form = document.createElement("form");
  form.innerHTML = markup;
  document.body.append(form);
  return form;
}

describe("Component Libraries Compatibility (MUI, Radix, Shadcn)", () => {
  describe("MUI Rating / Native RadioNodeList resolution", () => {
    it("FieldNode value reflects the checked radio in the group, even if the node wraps a different radio element", () => {
      const form = createForm(`
        <input type="radio" name="vendorRating" value="1" />
        <input type="radio" name="vendorRating" value="2" />
        <input type="radio" name="vendorRating" value="3" />
        <input type="radio" name="vendorRating" value="4" />
        <input type="radio" name="vendorRating" value="5" />
      `);

      const radio1 = form.querySelector('input[value="1"]') as HTMLInputElement;
      const radio4 = form.querySelector('input[value="4"]') as HTMLInputElement;

      // FieldNode wraps radio1
      const runtime = new Runtime();
      runtime.mount(form);

      const fieldNode = (runtime as any).registry.get("vendorRating");
      expect(fieldNode.element).toBe(radio1);

      // Now radio4 is checked (e.g. by React prop or user click on radio4)
      radio4.checked = true;

      // In current code: fieldNode.value checks fieldNode.element.checked (radio1), returning undefined!
      // In fixed code: FieldNode checks RadioNodeList, returning "4"!
      expect(fieldNode.value).toBe("4");

      runtime.unmount();
      form.remove();
    });

    it("correctly resolves value when checking a non-first radio in a group", async () => {
      const form = createForm(`
        <input type="radio" name="vendorRating" value="1" />
        <input type="radio" name="vendorRating" value="2" />
        <input type="radio" name="vendorRating" value="3" />
        <input type="radio" name="vendorRating" value="4" />
        <input type="radio" name="vendorRating" value="5" />
      `);

      const runtime = new Runtime({
        validator: {
          validate: (values: { vendorRating?: string }) => {
            if (!values.vendorRating) {
              return {
                success: false,
                issues: [{ name: "vendorRating", message: "Vendor rating required" }],
              };
            }
            return { success: true, values };
          },
        },
      });
      runtime.mount(form);

      // Initially empty -> submit fails with error
      const initialSubmit = await runtime.submit();
      expect(initialSubmit.success).toBe(false);
      expect(runtime.getFormState().errors.vendorRating).toBe("Vendor rating required");

      // User selects star 4 (clicking or checking the 4th radio)
      const radio4 = form.querySelector('input[value="4"]') as HTMLInputElement;
      radio4.checked = true;
      radio4.dispatchEvent(new Event("change", { bubbles: true }));
      await Promise.resolve();

      // In current code: registry only holds radio1, which is checked=false -> returns undefined
      // In fixed code: RadioNodeList resolves the checked radio value "4"
      expect(runtime.getFieldValue("vendorRating")).toBe("4");
      expect(runtime.serialize().vendorRating).toBe("4");
      expect(runtime.getFormState().errors.vendorRating).toBeUndefined();

      runtime.unmount();
      form.remove();
    });
  });

  describe("MUI Select / Programmatic .value update", () => {
    it("clears validation error when third-party library sets input.value programmatically without DOM events", async () => {
      const form = createForm(`
        <input type="hidden" name="hostingTier" value="" />
      `);

      const runtime = new Runtime({
        mode: "onChange",
        validator: {
          validate: (values: { hostingTier?: string }) => {
            if (!values.hostingTier || values.hostingTier === "") {
              return {
                success: false,
                issues: [{ name: "hostingTier", message: "Hosting tier required" }],
              };
            }
            return { success: true, values };
          },
        },
      });
      runtime.mount(form);

      // Trigger validation error on empty value
      const initialSubmit = await runtime.submit();
      expect(initialSubmit.success).toBe(false);
      expect(runtime.getFormState().errors.hostingTier).toBe("Hosting tier required");

      // Simulate MUI Select: MUI updates input.value purely via JS property setter
      // NO native DOM event (input/change) is dispatched!
      const input = form.querySelector('input[name="hostingTier"]') as HTMLInputElement;
      input.value = "dedicated";

      // Allow microtasks / macro-turns to process
      await new Promise((r) => setTimeout(r, 20));

      // In current code: runtime listener never fired, error remains stuck!
      // In fixed code: property setter interception notifies runtime and revalidates!
      expect(runtime.getFieldValue("hostingTier")).toBe("dedicated");
      expect(runtime.getFormState().errors.hostingTier).toBeUndefined();

      runtime.unmount();
      form.remove();
    });
  });
});
