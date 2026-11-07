import { NativeFormElement, NativeFormValue } from "../shared/types";
import { FieldState } from "./FieldState";

/** @public */
export class FieldNode {
  constructor(public readonly element: NativeFormElement) {}
  private dirty = false;

  private touched = false;

  private mounted = true;
  private initialValue: NativeFormValue | undefined = undefined;
  private stateValue: NativeFormValue | undefined = undefined;
  private error?: string;
  private validating = false;

  get name() {
    return this.element.name;
  }

  get tag() {
    return this.element.tagName.toLowerCase();
  }

  get type() {
    if (this.element instanceof HTMLInputElement) {
      return this.element.type;
    }

    if (this.element instanceof HTMLSelectElement) {
      return this.element.multiple ? "select-multiple" : "select";
    }

    return "textarea";
  }

  get value(): unknown {
    if (this.element instanceof HTMLInputElement) {
      switch (this.element.type) {
        case "checkbox":
          return this.element.checked;

        case "radio": {
          const form = this.element.form;
          if (form) {
            const group = form.elements.namedItem(this.name);
            if (
              group &&
              "value" in group &&
              typeof (group as RadioNodeList).value === "string"
            ) {
              const val = (group as RadioNodeList).value;
              return val !== "" ? val : undefined;
            }
          }
          return this.element.checked ? this.element.value : undefined;
        }

        case "number":
        case "range":
          return this.element.value === "" ||
            Number.isNaN(this.element.valueAsNumber)
            ? undefined
            : this.element.valueAsNumber;

        case "file":
          return this.element.files;

        default:
          return this.element.value;
      }
    }

    if (this.element instanceof HTMLSelectElement) {
      return this.element.multiple
        ? Array.from(this.element.selectedOptions).map((o) => o.value)
        : this.element.value;
    }

    return this.element.value;
  }

  focus() {
    this.element.focus();
  }

  blur() {
    this.element.blur();
  }

  get isDirty() {
    return this.dirty;
  }

  get isTouched() {
    return this.touched;
  }

  get isMounted() {
    return this.mounted;
  }

  get isValidating() {
    return this.validating;
  }

  setValidating(validating: boolean) {
    this.validating = validating;
  }

  // --- New state API (replaces FieldStateStore) ---
  public onProgrammaticChange?: (node: FieldNode) => void;
  private unhookSetter?: () => void;

  register(initialValue?: NativeFormValue) {
    this.mounted = true;
    this.initialValue = initialValue;
    this.stateValue = initialValue;
    this.dirty = false;
    this.touched = false;
    this.error = undefined;
    this.validating = false;

    if (!this.unhookSetter) {
      const unhookValue = hookProgrammaticValue(this.element, this, () => {
        this.updateValue();
        this.onProgrammaticChange?.(this);
      });
      const unhookChecked =
        this.element instanceof HTMLInputElement &&
        (this.element.type === "checkbox" || this.element.type === "radio")
          ? hookProgrammaticChecked(this.element, this, () => {
              this.updateValue();
              this.onProgrammaticChange?.(this);
            })
          : undefined;

      this.unhookSetter = () => {
        unhookValue?.();
        unhookChecked?.();
      };
    }
  }

  unregister() {
    this.mounted = false;
    if (this.unhookSetter) {
      this.unhookSetter();
      this.unhookSetter = undefined;
    }
  }

  getState(): FieldState {
    return {
      name: this.name,
      dirty: this.dirty,
      touched: this.touched,
      mounted: this.mounted,
      initialValue: this.initialValue,
      value: this.stateValue,
      error: this.error,
      validating: this.validating,
    };
  }

  updateValue(value?: NativeFormValue) {
    const next = value === undefined ? (this.value as NativeFormValue) : value;
    this.stateValue = next;
    this.dirty = !isEqualValue(this.initialValue, next);
  }

  markTouched() {
    this.touched = true;
  }

  setError(message: string | undefined) {
    this.error = message;
  }

  reset(value: NativeFormValue | undefined) {
    this.initialValue = value;
    this.stateValue = value;
    this.dirty = false;
    this.touched = false;
    this.error = undefined;
    this.validating = false;
  }

  // --- Lifecycle helpers ---
  // Called when the browser emits input on the control
  handleInput(value?: NativeFormValue) {
    this.updateValue(value);
  }

  // Called when the browser emits change on the control
  handleChange(value?: NativeFormValue) {
    this.updateValue(value);
  }

  // Called when the control is blurred
  handleBlur() {
    this.markTouched();
  }

  // Called when the form is reset
  handleReset(value?: NativeFormValue) {
    const initial =
      value ?? this.initialValue ?? (this.value as NativeFormValue);
    this.reset(initial);
    this.setError(undefined);
  }

  // Called when the form is submitted (mark touched)
  handleSubmit() {
    this.markTouched();
  }
}

function isEqualValue(
  left: NativeFormValue | undefined,
  right: NativeFormValue | undefined,
): boolean {
  if (Array.isArray(left) || Array.isArray(right)) {
    if (!Array.isArray(left) || !Array.isArray(right)) {
      return false;
    }

    if (left.length !== right.length) {
      return false;
    }

    return left.every((value, index) => value === right[index]);
  }

  return left === right;
}

function hookProgrammaticValue(
  element: NativeFormElement,
  node: FieldNode,
  onUpdate: () => void,
): (() => void) | undefined {
  if (
    !(
      element instanceof HTMLInputElement ||
      element instanceof HTMLSelectElement ||
      element instanceof HTMLTextAreaElement
    )
  ) {
    return undefined;
  }

  let proto = Object.getPrototypeOf(element);
  let descriptor: PropertyDescriptor | undefined;

  while (proto && proto !== Object.prototype) {
    descriptor = Object.getOwnPropertyDescriptor(proto, "value");
    if (descriptor && descriptor.set) {
      break;
    }
    proto = Object.getPrototypeOf(proto);
  }

  if (!descriptor || !descriptor.set) {
    return undefined;
  }

  const originalSet = descriptor.set;
  const originalGet = descriptor.get;

  Object.defineProperty(element, "value", {
    configurable: true,
    enumerable: true,
    get() {
      return originalGet ? originalGet.call(element) : "";
    },
    set(val: string) {
      const currentVal = originalGet ? originalGet.call(element) : undefined;
      originalSet.call(element, val);
      if (currentVal !== val) {
        queueMicrotask(() => {
          const domVal = originalGet ? originalGet.call(element) : undefined;
          if (domVal !== undefined && domVal !== node.getState().value) {
            onUpdate();
          }
        });
      }
    },
  });

  return () => {
    try {
      delete (element as any).value;
    } catch {
      // Ignored
    }
  };
}

function hookProgrammaticChecked(
  element: HTMLInputElement,
  node: FieldNode,
  onUpdate: () => void,
): (() => void) | undefined {
  let proto = Object.getPrototypeOf(element);
  let descriptor: PropertyDescriptor | undefined;

  while (proto && proto !== Object.prototype) {
    descriptor = Object.getOwnPropertyDescriptor(proto, "checked");
    if (descriptor && descriptor.set) {
      break;
    }
    proto = Object.getPrototypeOf(proto);
  }

  if (!descriptor || !descriptor.set) {
    return undefined;
  }

  const originalSet = descriptor.set;
  const originalGet = descriptor.get;

  Object.defineProperty(element, "checked", {
    configurable: true,
    enumerable: true,
    get() {
      return originalGet ? originalGet.call(element) : false;
    },
    set(val: boolean) {
      const currentVal = originalGet ? originalGet.call(element) : undefined;
      originalSet.call(element, val);
      if (currentVal !== val) {
        queueMicrotask(() => {
          const domVal = originalGet ? originalGet.call(element) : undefined;
          if (domVal !== undefined && domVal !== node.getState().value) {
            onUpdate();
          }
        });
      }
    },
  });

  return () => {
    try {
      delete (element as any).checked;
    } catch {
      // Ignored
    }
  };
}
