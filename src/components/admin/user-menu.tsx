"use client";

import { UserButton } from "@clerk/nextjs";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Bouton de compte Clerk, rendu uniquement côté navigateur.
 * Rendu côté serveur, son HTML diffère de celui du client : React reconstruisait alors
 * toute la page à l'hydratation, ce qui effaçait une saisie en cours (fichier choisi, texte).
 * Un emplacement de même taille évite le décalage visuel.
 */
export function UserMenu() {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? <UserButton /> : <span aria-hidden="true" className="block size-7" />;
}
