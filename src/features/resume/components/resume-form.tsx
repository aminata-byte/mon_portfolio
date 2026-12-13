"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Button } from "@/components/ui/button";
import { RESUME_UPLOAD, type ResumeFormState } from "../limits";

const INITIAL: ResumeFormState = { status: "idle" };

/** Envoi d'un nouveau CV (PDF). Contrôles rapides ici, contrôles stricts côté serveur. */
export function ResumeForm({
  action,
  hasResume,
}: {
  action: (state: ResumeFormState, form: FormData) => Promise<ResumeFormState>;
  hasResume: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, INITIAL);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    if (state.status === "idle") return;
    feedbackRef.current?.focus();
    if (state.status === "success" && inputRef.current) inputRef.current.value = "";
  }, [state]);

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setFileError(null);
    if (!file) return;
    if (!/\.pdf$/i.test(file.name)) {
      setFileError("Le fichier doit être un PDF (extension .pdf).");
    } else if (file.size > RESUME_UPLOAD.maxBytes) {
      setFileError(`Le PDF dépasse ${RESUME_UPLOAD.maxLabel}.`);
    } else {
      return;
    }
    event.target.value = "";
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  const error = fileError ?? (state.status === "error" ? state.message : null);

  return (
    <form onSubmit={onSubmit} aria-busy={pending} className="flex flex-col gap-5">
      <div ref={feedbackRef} tabIndex={-1} role="status" className="outline-offset-4 empty:hidden">
        {state.status === "success" && (
          <p className="border-l-2 border-gold-deep pl-4 text-sm text-ink">{state.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="resume" className="text-sm font-medium text-ink">
          {hasResume ? "Nouveau CV (remplace le fichier actuel)" : "Fichier du CV"}
        </label>
        <p id="resume-aide" className="text-xs text-ink-muted">
          PDF uniquement, {RESUME_UPLOAD.maxLabel} maximum. Le nouveau fichier est publié dès
          l&apos;envoi ; l&apos;ancien est supprimé.
        </p>
        <input
          ref={inputRef}
          id="resume"
          name="resume"
          type="file"
          accept={RESUME_UPLOAD.accept}
          required
          onChange={onFileChange}
          aria-describedby={error ? "resume-aide resume-erreur" : "resume-aide"}
          aria-invalid={error ? true : undefined}
          className="block w-full max-w-md text-sm text-ink file:mr-4 file:min-h-11 file:border file:border-ink/30 file:bg-transparent file:px-4 file:text-sm file:font-medium file:text-ink hover:file:border-ink"
        />
        {error && (
          <p id="resume-erreur" role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
      </div>
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Envoi en cours…" : hasResume ? "Remplacer le CV" : "Publier le CV"}
        </Button>
      </div>
    </form>
  );
}
