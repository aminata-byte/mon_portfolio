import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignInFallback, SignInPanel } from "@/components/admin/sign-in-panel";

export const metadata: Metadata = {
  title: "Connexion — Administration",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 bg-ivory px-4 py-16 sm:px-6">
      <header className="flex w-full max-w-sm flex-col gap-3">
        <p className="text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
          Espace d&apos;administration
        </p>
        <span aria-hidden="true" className="h-px w-12 bg-gold" />
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">Connexion</h1>
        <p className="text-sm text-ink-muted">Accès réservé à l&apos;administration du site.</p>
      </header>

      <div className="flex min-h-[22rem] w-full max-w-sm justify-center">
        <Suspense fallback={<SignInFallback />}>
          <SignInPanel />
        </Suspense>
      </div>

      <Link
        href="/"
        className="text-sm text-ink underline decoration-gold underline-offset-4 hover:decoration-ink"
      >
        Retour au site
      </Link>
    </main>
  );
}
