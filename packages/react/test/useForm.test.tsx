/* @vitest-environment jsdom */

import { act, useEffect } from "react";
import { describe, expect, it, vi } from "vitest";

import { useForm } from "../src";
import { renderReact } from "./testUtils";

describe("useForm", () => {
  it("mounts and unmounts the runtime with the form element", async () => {
    const onRuntime = vi.fn();

    function Probe() {
      const form = useForm();

      useEffect(() => {
        onRuntime(form.runtime);

        return () => {
          onRuntime(null);
        };
      }, [form.runtime]);

      return (
        <form ref={form.formRef}>
          <input name="email" defaultValue="user@example.com" />
        </form>
      );
    }

    const view = await renderReact(<Probe />);

    expect(onRuntime).toHaveBeenCalled();
    expect(onRuntime.mock.calls.at(-1)?.[0]).not.toBeNull();

    await view.cleanup();

    expect(onRuntime.mock.calls.at(-1)?.[0]).toBeNull();
  });

  it("populates formState.values and form.watch() with typed primitives when serializationMode is typed", async () => {
    let capturedForm!: ReturnType<typeof useForm>;
    const onSubmit = vi.fn();

    function TypedFormApp() {
      const form = useForm({
        serializationMode: "typed",
        onSubmit,
      });
      capturedForm = form;

      return (
        <form ref={form.formRef}>
          <input name="age" type="number" defaultValue="25" />
          <input name="accepted" type="checkbox" defaultChecked />
          <input name="newsletter" type="checkbox" />
          <button type="submit">Submit</button>
        </form>
      );
    }

    const view = await renderReact(<TypedFormApp />);

    expect(capturedForm.formState.values).toEqual({
      age: 25,
      accepted: true,
      newsletter: false,
    });

    expect(capturedForm.watch()).toEqual({
      age: 25,
      accepted: true,
      newsletter: false,
    });
    expect(capturedForm.watch("age")).toBe(25);
    expect(capturedForm.watch("accepted")).toBe(true);
    expect(capturedForm.watch("newsletter")).toBe(false);

    const button = view.container.querySelector("button")!;
    await act(async () => {
      button.click();
      await Promise.resolve();
    });

    expect(onSubmit).toHaveBeenCalledWith(
      {
        age: 25,
        accepted: true,
        newsletter: false,
      },
      expect.anything(),
    );

    await view.cleanup();
  });

  it("populates formState.values, onSubmit, and watch with nested object/array structures when nesting is nested", async () => {
    let capturedForm!: ReturnType<typeof useForm>;
    const onSubmit = vi.fn();

    function NestedFormApp() {
      const form = useForm({
        nesting: "nested",
        onSubmit,
      });
      capturedForm = form;

      return (
        <form ref={form.formRef}>
          <input name="user.name" defaultValue="Alice" />
          <input name="user.contact[email]" defaultValue="alice@example.com" />
          <input name="items[0].title" defaultValue="Item 1" />
          <input name="items[1].title" defaultValue="Item 2" />
          <button type="submit">Submit</button>
        </form>
      );
    }

    const view = await renderReact(<NestedFormApp />);

    expect(capturedForm.formState.values).toEqual({
      user: {
        name: "Alice",
        contact: {
          email: "alice@example.com",
        },
      },
      items: [
        { title: "Item 1" },
        { title: "Item 2" },
      ],
    });

    expect(capturedForm.watch()).toEqual({
      user: {
        name: "Alice",
        contact: {
          email: "alice@example.com",
        },
      },
      items: [
        { title: "Item 1" },
        { title: "Item 2" },
      ],
    });

    const button = view.container.querySelector("button")!;
    await act(async () => {
      button.click();
      await Promise.resolve();
    });

    expect(onSubmit).toHaveBeenCalledWith(
      {
        user: {
          name: "Alice",
          contact: {
            email: "alice@example.com",
          },
        },
        items: [
          { title: "Item 1" },
          { title: "Item 2" },
        ],
      },
      expect.anything(),
    );

    await view.cleanup();
  });

  it("does not re-render component on keystrokes when mode is onSubmit and error state does not change", async () => {
    let renderCount = 0;

    function TestComponent() {
      renderCount++;
      const { formRef } = useForm({ mode: "onSubmit" });

      return (
        <form ref={formRef}>
          <input name="username" defaultValue="" />
        </form>
      );
    }

    const view = await renderReact(<TestComponent />);
    // Initial mount: render count is 2 due to React StrictMode in renderReact testUtils
    const initialRenderCount = renderCount;

    const input = view.container.querySelector("input[name='username']") as HTMLInputElement;

    await act(async () => {
      input.value = "John";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      await Promise.resolve();
    });

    const rendersAfterDirty = renderCount;

    // Subsequent keystrokes while dirty do NOT re-render!
    await act(async () => {
      input.value = "John Doe";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      await Promise.resolve();
    });

    expect(renderCount).toBe(rendersAfterDirty);

    await view.cleanup();
  });

  it("supports watch() on unmounted form and safely returns empty fallbacks", async () => {
    let capturedForm!: ReturnType<typeof useForm>;

    function UnmountedProbe() {
      const form = useForm();
      capturedForm = form;
      // Intentionally NOT attaching ref to any <form> element
      return <div>Unmounted</div>;
    }

    const view = await renderReact(<UnmountedProbe />);

    // Watch single field on unmounted form returns undefined
    expect(capturedForm.watch("role")).toBeUndefined();

    // Watch array of fields returns record of undefined values
    expect(capturedForm.watch(["role", "tier"])).toEqual({
      role: undefined,
      tier: undefined,
    });

    // Watch all values returns empty object
    expect(capturedForm.watch()).toEqual({});

    // Watch with selector function passes unmounted formState
    expect(capturedForm.watch((s) => s.dirty)).toBe(false);

    await view.cleanup();
  });

  it("defaults to mode: 'onSubmit' so typing before submit causes zero re-renders", async () => {
    let renderCount = 0;
    let validateCalls = 0;

    function DefaultModeForm() {
      renderCount += 1;
      const { formRef, formState } = useForm({
        selector: (s) => s.errors,
        validator: {
          validate: (values) => {
            validateCalls += 1;
            const issues: Array<{ name: string; message: string }> = [];
            if (!values.username || String(values.username).length < 3) {
              issues.push({ name: "username", message: "Min 3 characters" });
            }
            if (!values.email || !String(values.email).includes("@")) {
              issues.push({ name: "email", message: "Valid email required" });
            }
            return issues.length > 0
              ? { success: false, issues }
              : { success: true, data: values };
          },
        },
      });

      return (
        <form ref={formRef}>
          <input name="username" />
          <input name="email" />
          <span data-testid="errors">{JSON.stringify(formState.errors)}</span>
        </form>
      );
    }

    const view = await renderReact(<DefaultModeForm />);
    const rendersAfterMount = renderCount;
    const usernameInput = view.container.querySelector(
      'input[name="username"]',
    ) as HTMLInputElement;
    const emailInput = view.container.querySelector(
      'input[name="email"]',
    ) as HTMLInputElement;

    // Typing into multiple fields before submit must not validate or re-render
    await act(async () => {
      usernameInput.value = "a";
      usernameInput.dispatchEvent(new Event("input", { bubbles: true }));
      usernameInput.value = "alice";
      usernameInput.dispatchEvent(new Event("input", { bubbles: true }));
      emailInput.value = "alice@example.com";
      emailInput.dispatchEvent(new Event("input", { bubbles: true }));
      await Promise.resolve();
    });

    expect(validateCalls).toBe(0);
    expect(renderCount).toBe(rendersAfterMount);

    await view.cleanup();
  });
});
