export interface WorkspaceActionState {
  status: "idle" | "success" | "error";
  message?: string;
  serverFieldError?: { field: string; message: string };
  createdWorkspace?: {
    id: string;
    name: string;
    email: string;
    plan: string;
    seats: number;
  };
}

/**
 * Simulated React 19 Server Action (e.g. Next.js `"use server"`).
 * Demonstrates how Native Form handles instant client-side Zod validation
 * before handing clean, typed JSON directly to a React 19 `useActionState` transition.
 */
export async function createWorkspaceAction(
  _prevState: WorkspaceActionState,
  payload: {
    workspaceName: string;
    ownerEmail: string;
    plan: string;
    seats: number;
  }
): Promise<WorkspaceActionState> {
  // Simulate network latency
  await new Promise((resolve) => setTimeout(resolve, 650));

  // Simulate server-side uniqueness / policy validation
  const normalized = payload.workspaceName.trim().toLowerCase();
  if (normalized === "admin" || normalized === "root") {
    return {
      status: "error",
      message: "Server validation failed.",
      serverFieldError: {
        field: "workspaceName",
        message: `"${payload.workspaceName}" is a reserved workspace name on the server.`,
      },
    };
  }

  return {
    status: "success",
    message: "Workspace provisioned via React 19 Server Action!",
    createdWorkspace: {
      id: `ws_${Math.random().toString(36).slice(2, 8)}`,
      name: payload.workspaceName,
      email: payload.ownerEmail,
      plan: payload.plan,
      seats: payload.seats,
    },
  };
}
