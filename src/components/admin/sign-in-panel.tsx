"use client";

import { SignIn } from "@clerk/nextjs";
import { useSyncExternalStore } from "react";

// Pas d'inscription publique : le lien « S'inscrire » du pied de carte Clerk est masqué.
// La garantie réelle repose sur le mode d'inscription « restricted » de l'instance Clerk.
const signInAppearance = {
  elements: {
    footerAction: { display: "none" },
    card: { boxShadow: "none", border: "1px solid #EAE2D4" },
  },
};

const noopSubscribe = () => () => {};

/** Vrai seulement après l'hydratation : le serveur et le premier rendu client affichent le même état. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function SignInFallback() {
  return (
    <p role="status" aria-live="polite" className="py-16 text-sm text-ink-muted">
      Chargement du formulaire de connexion…
    </p>
  );
}

/**
 * Formulaire Clerk monté après l'hydratation, pour éviter l'erreur d'hydratation
 * de <SignIn> (rendu différent entre serveur et client).
 */
export function SignInPanel() {
  const hydrated = useHydrated();
  if (!hydrated) return <SignInFallback />;
  return (
    <SignIn
      path="/admin/login"
      routing="path"
      withSignUp={false}
      fallbackRedirectUrl="/admin"
      appearance={signInAppearance}
    />
  );
}
