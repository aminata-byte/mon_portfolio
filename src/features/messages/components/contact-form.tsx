"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { CONTACT_LIMITS, type ContactField, type ContactResponse } from "../limits";

type FormState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success" }
  | { status: "error"; message: string; fieldErrors: Partial<Record<ContactField, string>> };

const ERROR_MESSAGES = {
  validation: "Certains champs sont à corriger.",
  rate_limited: "Trop de messages envoyés récemment. Merci de réessayer un peu plus tard.",
  invalid_request: "Le message n'a pas pu être envoyé. Merci de réessayer.",
  server: "Le message n'a pas pu être envoyé suite à un incident. Merci de réessayer plus tard.",
  network: "Connexion impossible. Vérifiez votre réseau puis réessayez : votre texte est conservé.",
} as const;

function isContactResponse(value: unknown): value is ContactResponse {
  return typeof value === "object" && value !== null && "ok" in value;
}

function readField(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

/**
 * Formulaire de contact (PUB-04). Validation native pour l'UX, validation stricte côté serveur.
 * En cas d'échec, les champs ne sont pas vidés : le texte saisi est conservé.
 */
export function ContactForm() {
  const [state, setState] = useState<FormState>({ status: "idle" });
  const feedbackRef = useRef<HTMLDivElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.status === "submitting") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const subject = readField(data, "subject");
    const payload = {
      name: readField(data, "name"),
      email: readField(data, "email"),
      ...(subject.trim() && { subject }),
      message: readField(data, "message"),
      website: readField(data, "website"),
    };

    setState({ status: "submitting" });
    let next: FormState;
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body: unknown = await response.json().catch(() => null);
      if (isContactResponse(body) && body.ok) {
        form.reset();
        next = { status: "success" };
      } else {
        const error = isContactResponse(body) && !body.ok ? body.error : "server";
        const fieldErrors = isContactResponse(body) && !body.ok ? (body.fieldErrors ?? {}) : {};
        next = { status: "error", message: ERROR_MESSAGES[error], fieldErrors };
      }
    } catch {
      next = { status: "error", message: ERROR_MESSAGES.network, fieldErrors: {} };
    }
    setState(next);
    requestAnimationFrame(() => feedbackRef.current?.focus());
  }

  const submitting = state.status === "submitting";
  const fieldErrors = state.status === "error" ? state.fieldErrors : {};

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="titre-formulaire-contact"
      aria-busy={submitting}
      className="on-light relative flex flex-col gap-6 bg-ivory p-6 text-ink sm:p-8"
    >
      <h3 id="titre-formulaire-contact" className="font-serif text-h3 text-ink">
        Écrire un message
      </h3>

      <div ref={feedbackRef} tabIndex={-1} role="status" className="outline-offset-2 empty:hidden">
        {state.status === "success" && (
          <p className="border-l-2 border-gold-deep pl-4 text-sm text-ink">
            Merci, votre message a bien été envoyé.
          </p>
        )}
        {state.status === "error" && (
          <p className="border-l-2 border-danger pl-4 text-sm font-medium text-danger">
            {state.message}
          </p>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          id="contact-name"
          name="name"
          label="Nom"
          required
          autoComplete="name"
          minLength={CONTACT_LIMITS.name.min}
          maxLength={CONTACT_LIMITS.name.max}
          error={fieldErrors.name}
        />
        <TextField
          id="contact-email"
          name="email"
          type="email"
          label="Email"
          required
          autoComplete="email"
          maxLength={CONTACT_LIMITS.email.max}
          error={fieldErrors.email}
        />
      </div>
      <TextField
        id="contact-subject"
        name="subject"
        label="Sujet"
        maxLength={CONTACT_LIMITS.subject.max}
        error={fieldErrors.subject}
      />
      <TextAreaField
        id="contact-message"
        name="message"
        label="Message"
        required
        rows={6}
        minLength={CONTACT_LIMITS.message.min}
        maxLength={CONTACT_LIMITS.message.max}
        hint={`Entre ${CONTACT_LIMITS.message.min} et ${CONTACT_LIMITS.message.max} caractères.`}
        error={fieldErrors.message}
      />

      {/* Champ piège : invisible et hors du parcours clavier ; un humain le laisse vide. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Ne pas remplir ce champ</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {/* Mention validée par Aminata (2026-12-13). */}
      <p id="contact-confidentialite" className="text-sm text-ink-muted">
        Vos informations servent uniquement à répondre à votre message. Elles ne sont ni partagées
        ni utilisées à d&apos;autres fins.
      </p>

      <div>
        <Button
          type="submit"
          aria-describedby="contact-confidentialite"
          disabled={submitting}
          className="w-full sm:w-auto sm:min-w-44"
        >
          {submitting ? "Envoi en cours…" : "Envoyer le message"}
        </Button>
      </div>
    </form>
  );
}
