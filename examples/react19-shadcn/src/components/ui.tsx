import React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";

export function Label({
  children,
  htmlFor,
}: {
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="shadcn-label">
      {children}
    </label>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className="shadcn-input" {...props} />;
}

export function Button({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className="shadcn-button" {...props}>
      {children}
    </button>
  );
}

export interface ShadcnSelectProps {
  name: string;
  placeholder?: string;
  options: Array<{ value: string; label: string }>;
  invalid?: boolean;
  defaultValue?: string;
}

/**
 * Drop-in Shadcn/Radix Select component.
 * Notice: ZERO `<Controller>`, ZERO `register()`, and ZERO custom form context!
 * Radix renders a portaled menu in `document.body` and updates its internal
 * `<select name={name}>`, which `@native-form/core` discovers & tracks natively.
 */
export function ShadcnSelect({
  name,
  placeholder = "Select an option...",
  options,
  invalid,
  defaultValue,
}: ShadcnSelectProps) {
  return (
    <SelectPrimitive.Root name={name} defaultValue={defaultValue}>
      <SelectPrimitive.Trigger
        className="shadcn-select-trigger"
        aria-invalid={invalid ? "true" : undefined}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon aria-hidden="true">▾</SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          className="shadcn-select-content"
          position="popper"
          sideOffset={4}
        >
          <SelectPrimitive.Viewport className="shadcn-select-viewport">
            {options.map((opt) => (
              <SelectPrimitive.Item
                key={opt.value}
                value={opt.value}
                className="shadcn-select-item"
              >
                <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
