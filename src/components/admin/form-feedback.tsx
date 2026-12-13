import type { RefObject } from "react";
import type { AdminFormState } from "./form-state";

export function FormFeedback<F extends string>({
  state,
  feedbackRef,
}: {
  state: AdminFormState<F>;
  feedbackRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div ref={feedbackRef} tabIndex={-1} role="status" className="outline-offset-4 empty:hidden">
      {state.status === "error" && (
        <p className="border-l-2 border-danger pl-4 text-sm font-medium text-danger">
          {state.message}
        </p>
      )}
      {state.status === "success" && (
        <p className="border-l-2 border-gold-deep pl-4 text-sm text-ink">{state.message}</p>
      )}
    </div>
  );
}

export function VisibleCheckbox({
  defaultChecked,
  label,
}: {
  defaultChecked: boolean;
  label: string;
}) {
  return (
    <label className="flex items-center gap-3 text-sm text-ink">
      <input
        type="checkbox"
        name="isVisible"
        defaultChecked={defaultChecked}
        className="size-4 accent-navy"
      />
      {label}
    </label>
  );
}
