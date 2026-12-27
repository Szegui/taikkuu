"use client";

import { startTransition, useActionState } from "react";
import type { FormState } from "@/lib/actions";

/** Submits without React's automatic form reset, so an error never wipes what someone wrote. */
export default function ActionForm({
  action,
  submitLabel,
  savedMessage,
  children,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  savedMessage?: string;
  children: React.ReactNode;
}) {
  const [state, dispatch, pending] = useActionState(action, {});

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        startTransition(() => dispatch(formData));
      }}
      className="flex flex-col gap-6"
    >
      {children}
      {state.error && (
        <p role="alert" className="font-medium text-pen">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button className="btn btn-main" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </button>
        <span role="status">{state.saved && !pending && savedMessage}</span>
      </div>
    </form>
  );
}
