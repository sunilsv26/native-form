---
name: component-library-integration-guardian
description: >-
  Protects compatibility with third-party UI component libraries (MUI, Radix UI, Shadcn,
  Headless UI, React-Select, Ant Design). Use when testing or integrating portaled popovers,
  programmatic property updates, or custom segmented controls with Native Form.
---

# Component Library Integration Guardian

This skill prevents regressions and compatibility issues when integrating Native Form with popular React component libraries (Material UI, Radix UI, Shadcn UI, Ant Design, Headless UI).

---

## 1. The Component Library Pitfalls

Component libraries differ significantly from plain HTML5 forms:

### A. Synthetic Portals outside `<form>`
- Libraries like MUI (`Select`, `Autocomplete`) and Radix (`Select`, `Dialog`) render their dropdown menus and popovers into `document.body` via React Portals, **outside the physical `<form>` element**.
- When an option is chosen, the library updates a hidden `<input>` inside the form via React props.

### B. Programmatic `.value` Mutations (No Native Events)
- In JavaScript, assigning `input.value = "foo"` or `input.checked = true` **does not dispatch any DOM event**.
- Browsers only fire `input` or `change` on direct physical human interaction.
- **Rule**: Native Form uses native property descriptor interception (`hookProgrammaticValue`) on registered elements so that any programmatic assignment immediately updates the field and revalidates without requiring the developer to write wrappers.

### C. Radio Groups (MUI Rating, Radix RadioGroup)
- Star ratings and segmented buttons render multiple native `<input type="radio">` controls sharing the same `name`.
- **Rule**: Never read a radio group's value from a single `HTMLInputElement.checked`. Always read the group value via the parent form's `RadioNodeList.value`:
  ```ts
  const group = form.elements.namedItem(name) as RadioNodeList;
  const value = group.value; // Returns the checked radio's value, or "" if none
  ```

---

## 2. Testing Guidelines for Component Libraries

When adding or testing features that interface with component libraries:
1. **Never use `dispatchEvent(new Event("change"))` to simulate component library changes**.
   Instead, simulate how React actually sets values:
   ```ts
   input.value = "new_value";
   ```
2. Verify that validation errors clear automatically on programmatic `.value` updates without wrappers or controllers.
3. Verify that clicking non-first radios in a group updates `runtime.getFieldValue(name)` and `runtime.serialize()`.
