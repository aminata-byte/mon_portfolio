import { SkipLink } from "@/components/ui/skip-link";
import { SignOutButton } from "@clerk/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { getAdminStatus } from "@/lib/auth/admin";
import { AdminNav } from "@/components/admin/admin-nav";
import { UserMenu } from "@/components/admin/user-menu";
import { countUnreadMessages } from "@/features/messages/admin/service";
import { Button } from "@/components/ui/button";
import { Monogram } from "@/components/ui/monogram";

export const metadata: Metadata = {
  title: "Administration — Aminata DIANE",
  robots: { index: false, follow: false },
};

/**
 * Accès refusé par défaut : rien du shell CMS n'est rendu tant que le rôle ADMIN
 * n'est pas confirmé côté serveur. La garde enveloppe donc tout le shell
 * (navigation comprise) et non le seul contenu.
 */
export default function ProtectedAdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}

async function AdminGate({ children }: { children: ReactNode }) {
  const status = await getAdminStatus();

  if (status.state === "signed-out") redirect("/admin/login");
  if (status.state === "forbidden") return <AccessDenied />;

  // Lu seulement une fois le rôle ADMIN confirmé.
  const unreadMessages = await countUnreadMessages();
  return <AdminShell unreadMessages={unreadMessages}>{children}</AdminShell>;
}

function AdminLoading() {
  return (
    <div className="flex flex-1 items-center justify-center bg-ivory px-6 py-24">
      <p role="status" aria-live="polite" className="text-sm text-ink-muted">
        Vérification de l&apos;accès à l&apos;espace d&apos;administration…
      </p>
    </div>
  );
}

function AccessDenied() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-ivory px-4 py-16 sm:px-6">
      <div className="flex w-full max-w-md flex-col gap-4">
        <p className="text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
          Espace d&apos;administration
        </p>
        <span aria-hidden="true" className="h-px w-12 bg-gold" />
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">Accès refusé</h1>
        <p className="text-ink-muted">
          Ce compte est connecté mais ne dispose pas des droits d&apos;administration.
          Déconnectez-vous puis reconnectez-vous avec le compte administrateur.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
          <SignOutButton redirectUrl="/admin/login">
            <Button>Se déconnecter</Button>
          </SignOutButton>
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

function AdminShell({ children, unreadMessages }: { children: ReactNode; unreadMessages: number }) {
  return (
    <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <SkipLink />

      <header className="on-dark bg-navy text-ivory lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-r lg:border-ivory/10">
        <div className="flex items-center justify-between gap-4 px-4 py-4 lg:px-6 lg:py-6">
          <Link
            href="/admin"
            className="flex items-baseline gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            <Monogram className="text-2xl" />
            <span className="text-xs tracking-[0.2em] text-mist uppercase">Administration</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="lg:hidden">
              <ViewSiteLink />
            </span>
            <UserMenu />
          </div>
        </div>

        <span aria-hidden="true" className="mx-4 mb-3 block h-px bg-ivory/15 lg:mx-6 lg:mb-4" />

        <AdminNav unreadMessages={unreadMessages} />

        <div className="hidden lg:mt-auto lg:block lg:border-t lg:border-ivory/15 lg:px-6 lg:py-5">
          <ViewSiteLink />
        </div>
      </header>

      <main
        id="contenu"
        tabIndex={-1}
        className="flex-1 bg-ivory px-4 py-8 focus:outline-none sm:px-8 lg:px-12 lg:py-12"
      >
        {children}
      </main>
    </div>
  );
}

function ViewSiteLink() {
  return (
    <Link
      href="/"
      className="text-sm text-mist underline decoration-gold underline-offset-4 hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      Voir le site
    </Link>
  );
}
