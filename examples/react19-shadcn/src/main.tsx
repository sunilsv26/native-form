import React, { useActionState, useRef, startTransition } from "react";
import ReactDOM from "react-dom/client";
import { useForm } from "@native-form/react";
import { zodResolver } from "@native-form/zod";
import { z } from "zod";
import { Button, Input, Label, ShadcnSelect } from "./components/ui";
import { createWorkspaceAction, type WorkspaceActionState } from "./actions";
import "./styles.css";

const workspaceSchema = z.object({
  workspaceName: z
    .string()
    .min(2, "Workspace name must be at least 2 characters")
    .max(32, "Workspace name must be under 32 characters"),
  ownerEmail: z.string().email("Enter a valid work email"),
  plan: z.enum(["starter", "pro", "enterprise"], {
    message: "Please select a billing plan",
  }),
  seats: z.number().min(1, "Must have at least 1 seat").max(500, "Max 500 seats"),
});

type WorkspaceValues = z.infer<typeof workspaceSchema>;

const initialActionState: WorkspaceActionState = { status: "idle" };

export function App() {
  const renderCount = useRef(0);
  renderCount.current += 1;

  const [actionState, submitAction, isPending] = useActionState(
    createWorkspaceAction,
    initialActionState
  );

  const { formRef, formState } = useForm({
    mode: "onSubmit",
    schema: zodResolver(workspaceSchema),
    serializationMode: "typed",
    selector: (s) => s.errors,
    onSubmit: (values) => {
      startTransition(() => {
        submitAction(values as WorkspaceValues);
      });
    },
  });

  const workspaceError =
    formState.errors.workspaceName ||
    (actionState.serverFieldError?.field === "workspaceName"
      ? actionState.serverFieldError.message
      : undefined);

  return (
    <div style={{ maxWidth: 520, margin: "48px auto", padding: "0 20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>
          Shadcn + React 19 Actions
        </h1>
        <span
          style={{
            fontSize: 12,
            fontWeight: 600,
            padding: "4px 10px",
            borderRadius: 9999,
            background: "#ecfdf5",
            color: "#047857",
            border: "1px solid #a7f3d0",
          }}
        >
          Form Renders: {renderCount.current}
        </span>
      </div>

      <p style={{ color: "#64748b", fontSize: 14, margin: "0 0 24px", lineHeight: 1.5 }}>
        Built with <strong>@radix-ui/react-select</strong>, <strong>React 19{" "}
        <code>useActionState</code></strong>, and <strong>Native Form</strong>. Type in the
        inputs—notice the <em>Form Renders</em> counter stays frozen until validation or
        submission changes state!
      </p>

      <div className="shadcn-card">
        <form
          ref={formRef}
          noValidate
          style={{ display: "flex", flexDirection: "column", gap: 18 }}
        >
          <div>
            <Label htmlFor="workspaceName">Workspace Name</Label>
            <Input
              id="workspaceName"
              name="workspaceName"
              placeholder='Try "acme" (or "admin" for a server error)'
              aria-invalid={Boolean(workspaceError)}
            />
            {workspaceError && <p className="shadcn-error">{workspaceError}</p>}
          </div>

          <div>
            <Label htmlFor="ownerEmail">Owner Email</Label>
            <Input
              id="ownerEmail"
              name="ownerEmail"
              type="email"
              placeholder="founder@acme.dev"
              aria-invalid={Boolean(formState.errors.ownerEmail)}
            />
            {formState.errors.ownerEmail && (
              <p className="shadcn-error">{formState.errors.ownerEmail}</p>
            )}
          </div>

          <div>
            <Label>Billing Plan (Radix / Shadcn Select — Zero Controller)</Label>
            <ShadcnSelect
              name="plan"
              placeholder="Select a plan..."
              invalid={Boolean(formState.errors.plan)}
              options={[
                { value: "starter", label: "Starter ($0 / mo)" },
                { value: "pro", label: "Pro ($29 / mo)" },
                { value: "enterprise", label: "Enterprise (Custom)" },
              ]}
            />
            {formState.errors.plan && (
              <p className="shadcn-error">{formState.errors.plan}</p>
            )}
          </div>

          <div>
            <Label htmlFor="seats">Team Seats</Label>
            <Input
              id="seats"
              name="seats"
              type="number"
              defaultValue={5}
              aria-invalid={Boolean(formState.errors.seats)}
            />
            {formState.errors.seats && (
              <p className="shadcn-error">{formState.errors.seats}</p>
            )}
          </div>

          <Button type="submit" disabled={isPending || formState.submitting}>
            {isPending ? "Running React 19 Server Action..." : "Create Workspace"}
          </Button>
        </form>
      </div>

      {actionState.status === "success" && actionState.createdWorkspace && (
        <div
          style={{
            marginTop: 20,
            padding: 16,
            borderRadius: 10,
            background: "#f0fdf4",
            border: "1px solid #bbf7d0",
          }}
        >
          <p style={{ margin: "0 0 8px", fontWeight: 600, fontSize: 14, color: "#166534" }}>
            ✅ {actionState.message}
          </p>
          <pre
            style={{
              margin: 0,
              fontSize: 12,
              color: "#15803d",
              overflowX: "auto",
            }}
          >
            {JSON.stringify(actionState.createdWorkspace, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
