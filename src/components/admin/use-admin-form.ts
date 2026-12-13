"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import type { AdminFormState } from "./form-state";

/**
 * Envoi manuel (l'attribut `action` viderait le formulaire même en cas d'erreur, React 19),
 * focus sur le retour, remise à zéro après succès si demandé (formulaires d'ajout).
 */
export function useAdminForm<F extends string>(
  action: (state: AdminFormState<F>, form: FormData) => Promise<AdminFormState<F>>,
  resetOnSuccess: boolean,
) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "idle") return;
    if (state.status === "success" && resetOnSuccess) formRef.current?.reset();
    feedbackRef.current?.focus();
  }, [state, resetOnSuccess]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  const fieldErrors: Partial<Record<F, string>> = state.status === "error" ? state.fieldErrors : {};
  return { state, pending, formRef, feedbackRef, onSubmit, fieldErrors };
}
