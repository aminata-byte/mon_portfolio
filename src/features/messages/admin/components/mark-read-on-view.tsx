"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Marque le message comme lu quand il est réellement affiché (montage côté client),
 * jamais lors d'un préchargement de lien. Puis rafraîchit l'en-tête et le compteur.
 */
export function MarkReadOnView({ action }: { action: () => Promise<void> }) {
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    action()
      .then(() => router.refresh())
      .catch(() => undefined);
  }, [action, router]);
  return null;
}
