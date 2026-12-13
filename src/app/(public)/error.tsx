"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

/** État d'erreur du site public : message neutre, aucun détail technique. */
export default function PublicError({ retry }: { error: Error; retry: () => void }) {
  return (
    <section className="bg-ivory">
      <div className="container-page flex flex-col gap-6 py-section">
        <p className="text-eyebrow font-medium text-gold-deep uppercase">Erreur</p>
        <h1 className="text-h1">Cette page n&apos;a pas pu être chargée.</h1>
        <p className="max-w-xl text-ink-muted">
          Un problème temporaire empêche l&apos;affichage du contenu. Vous pouvez réessayer dans un
          instant.
        </p>
        <div className="flex flex-wrap items-center gap-6">
          <Button onClick={retry}>Réessayer</Button>
          <Link href="/" className="text-sm underline decoration-gold underline-offset-[6px]">
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </section>
  );
}
