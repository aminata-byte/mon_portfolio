import type { Metadata } from "next";
import { Suspense } from "react";
import { EntryList } from "@/components/admin/entry-list";
import { AdminNotice, AdminPageHeader } from "@/components/admin/page-header";
import { ButtonLink } from "@/components/ui/button";
import { setEducationPublishedAction } from "@/features/education/admin/actions";
import { listEducationForAdmin } from "@/features/education/admin/queries";
import { requireAdmin } from "@/lib/auth/admin";
import { educationPeriod, educationTitle } from "@/features/education/display";

export const metadata: Metadata = {
  title: "Formations — Administration",
  robots: { index: false, follow: false },
};

export default function EducationPage({ searchParams }: PageProps<"/admin/formations">) {
  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <AdminPageHeader
        eyebrow="Contenus"
        title="Formations"
        description="Section « Parcours académique » du site : diplômes du plus récent au plus ancien, puis certifications."
        actions={<ButtonLink href="/admin/formations/nouvelle">Nouvelle formation</ButtonLink>}
      />
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement des formations…
          </p>
        }
      >
        <EducationList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function EducationList({
  searchParams,
}: Pick<PageProps<"/admin/formations">, "searchParams">) {
  await requireAdmin();
  const [items, query] = await Promise.all([listEducationForAdmin(), searchParams]);

  return (
    <>
      {query.supprime === "1" && <AdminNotice tone="success">Formation supprimée.</AdminNotice>}
      {items.length === 0 ? (
        <p className="border-l-2 border-ink/30 pl-4 text-sm text-ink">
          Aucune formation pour l&apos;instant : la section est masquée sur le site.
        </p>
      ) : (
        <EntryList
          entries={items.map((item) => ({
            id: item.id,
            title: educationTitle(item),
            subtitle: item.institution,
            period: educationPeriod(item).label,
            isPublished: item.isPublished,
            editHref: `/admin/formations/${item.id}`,
            publishAction: setEducationPublishedAction.bind(null, item.id),
          }))}
        />
      )}
    </>
  );
}
