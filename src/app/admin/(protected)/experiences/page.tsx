import type { Metadata } from "next";
import { Suspense } from "react";
import { EntryList } from "@/components/admin/entry-list";
import { AdminNotice, AdminPageHeader } from "@/components/admin/page-header";
import { ButtonLink } from "@/components/ui/button";
import { setExperiencePublishedAction } from "@/features/experiences/admin/actions";
import { listExperiencesForAdmin } from "@/features/experiences/admin/queries";
import { requireAdmin } from "@/lib/auth/admin";
import { formatPeriod } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Expériences — Administration",
  robots: { index: false, follow: false },
};

export default function ExperiencesPage({ searchParams }: PageProps<"/admin/experiences">) {
  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <AdminPageHeader
        eyebrow="Contenus"
        title="Expériences"
        description="Section « Parcours professionnel » du site, de la plus récente à la plus ancienne."
        actions={<ButtonLink href="/admin/experiences/nouvelle">Nouvelle expérience</ButtonLink>}
      />
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement des expériences…
          </p>
        }
      >
        <ExperiencesList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ExperiencesList({
  searchParams,
}: Pick<PageProps<"/admin/experiences">, "searchParams">) {
  await requireAdmin();
  const [items, query] = await Promise.all([listExperiencesForAdmin(), searchParams]);

  return (
    <>
      {query.supprime === "1" && <AdminNotice tone="success">Expérience supprimée.</AdminNotice>}
      {items.length === 0 ? (
        <p className="border-l-2 border-ink/30 pl-4 text-sm text-ink">
          Aucune expérience pour l&apos;instant : la section est masquée sur le site.
        </p>
      ) : (
        <EntryList
          entries={items.map((item) => ({
            id: item.id,
            title: item.role,
            subtitle: item.organization,
            period: formatPeriod({
              start: item.startDate,
              end: item.endDate,
              isCurrent: item.isCurrent,
            }),
            isPublished: item.isPublished,
            editHref: `/admin/experiences/${item.id}`,
            publishAction: setExperiencePublishedAction.bind(null, item.id),
          }))}
        />
      )}
    </>
  );
}
