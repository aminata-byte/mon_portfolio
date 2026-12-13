"use client";

import Link from "next/link";

// Les détails techniques ne sont jamais affichés (spécifications, § États communs).
export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-ivory px-4 py-16 sm:px-6">
      <div role="alert" className="flex w-full max-w-md flex-col gap-4">
        <h1 className="font-serif text-3xl text-ink">Une erreur est survenue</h1>
        <p className="text-ink-muted">
          L&apos;espace d&apos;administration n&apos;a pas pu être chargé. Réessayez dans un
          instant.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="button"
            onClick={() => retry()}
            className="bg-navy px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Réessayer
          </button>
          <Link
            href="/"
            className="text-sm text-ink underline decoration-gold underline-offset-4 hover:decoration-ink"
          >
            Retour au site
          </Link>
        </div>
      </div>
    </main>
  );
}
