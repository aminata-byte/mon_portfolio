import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  BlockLoading,
  DashboardBlock,
  DashboardSummary,
  RecentMessages,
  RecentProjects,
  SiteOverviewBlock,
} from "@/features/dashboard/components/dashboard-sections";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Tableau de bord — Administration",
  robots: { index: false, follow: false },
};

/**
 * Tableau de bord (CMS-01) : comptages réels, contenus récents, aperçu du site.
 * Aucune statistique d'audience : aucune source analytics n'est connectée.
 * Chaque bloc revérifie le rôle ADMIN avant de lire la base (défense en profondeur).
 */
export default function AdminDashboardPage() {
  return (
    <div className="flex max-w-6xl flex-col gap-12">
      <header className="flex flex-col gap-3">
        <p className="text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">
          Tableau de bord
        </p>
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">Vue d&apos;ensemble</h1>
        <Suspense fallback={<BlockLoading label="du compte" />}>
          <SignedInAs />
        </Suspense>
      </header>

      <DashboardBlock id="resume-contenus" title="Contenus">
        <Suspense fallback={<BlockLoading label="des chiffres" />}>
          <Guarded>
            <DashboardSummary />
          </Guarded>
        </Suspense>
      </DashboardBlock>

      <div className="grid gap-12 lg:grid-cols-2">
        <DashboardBlock id="projets-recents" title="Projets récemment modifiés">
          <Suspense fallback={<BlockLoading label="des projets" />}>
            <Guarded>
              <RecentProjects />
            </Guarded>
          </Suspense>
        </DashboardBlock>

        <DashboardBlock id="messages-recents" title="Derniers messages">
          <Suspense fallback={<BlockLoading label="des messages" />}>
            <Guarded>
              <RecentMessages />
            </Guarded>
          </Suspense>
        </DashboardBlock>
      </div>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <DashboardBlock id="apercu-site" title="Aperçu du site">
          <Suspense fallback={<BlockLoading label="de l'aperçu" />}>
            <Guarded>
              <SiteOverviewBlock />
            </Guarded>
          </Suspense>
        </DashboardBlock>

        <DashboardBlock id="actions-rapides" title="Actions rapides">
          <ul className="flex flex-col border-t border-ink/15 text-sm">
            <QuickAction href="/admin/projets/nouveau" label="Nouveau projet" />
            <QuickAction href="/admin/projets" label="Gérer les projets" />
            <QuickAction href="/admin/messages" label="Lire les messages" />
            <QuickAction href="/" label="Voir le site public" />
            <QuickAction href="/#contact" label="Tester le formulaire de contact" />
          </ul>
          <p className="text-xs text-ink-muted">
            Les autres créations (compétence, expérience…) s&apos;ajouteront ici avec leurs modules.
          </p>
        </DashboardBlock>
      </div>
    </div>
  );
}

function QuickAction({ href, label }: { href: string; label: string }) {
  return (
    <li className="border-b border-ink/15">
      <Link
        href={href}
        className="group flex items-center justify-between py-3 text-ink transition-colors hover:text-gold-deep"
      >
        {label}
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:translate-x-1"
        >
          →
        </span>
      </Link>
    </li>
  );
}

/** Revérifie le rôle avant tout accès aux données, indépendamment du layout. */
async function Guarded({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return children;
}

async function SignedInAs() {
  const { email } = await requireAdmin();
  if (!email) return null;
  return (
    <p className="text-sm text-ink-muted">
      Connectée en tant que <span className="font-medium text-ink">{email}</span>
    </p>
  );
}
