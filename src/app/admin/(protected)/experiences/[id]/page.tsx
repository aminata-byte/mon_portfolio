import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteZone } from "@/components/admin/delete-zone";
import { AdminNotice, AdminPageHeader } from "@/components/admin/page-header";
import { PublishToggle } from "@/components/admin/publish-toggle";
import { TextLink } from "@/components/ui/text-link";
import {
  deleteExperienceAction,
  setExperiencePublishedAction,
  updateExperienceAction,
} from "@/features/experiences/admin/actions";
import { ExperienceForm } from "@/features/experiences/admin/components/experience-form";
import { getExperienceForEdit } from "@/features/experiences/admin/queries";
import { toMonthValue } from "@/features/periods/schema";
import { requireAdmin } from "@/lib/auth/admin";
import { formatDateTime } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Modifier une expérience — Administration",
  robots: { index: false, follow: false },
};

export default function EditExperiencePage({
  params,
  searchParams,
}: PageProps<"/admin/experiences/[id]">) {
  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <TextLink href="/admin/experiences" className="self-start">
        <span aria-hidden="true">← </span>Toutes les expériences
      </TextLink>
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement de l&apos;expérience…
          </p>
        }
      >
        <EditExperience params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function EditExperience({ params, searchParams }: PageProps<"/admin/experiences/[id]">) {
  await requireAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const item = await getExperienceForEdit(id);
  if (!item) notFound();

  return (
    <>
      <AdminPageHeader
        eyebrow={`Expérience · ${item.isPublished ? "Publiée" : "Non publiée"}`}
        title={item.role}
        description={
          <>
            {item.organization} · modifiée le{" "}
            <time dateTime={item.updatedAt.toISOString()}>{formatDateTime(item.updatedAt)}</time>
          </>
        }
        actions={
          <PublishToggle
            action={setExperiencePublishedAction.bind(null, item.id)}
            isPublished={item.isPublished}
            label={item.role}
          />
        }
      />
      {query.cree === "1" && (
        <AdminNotice tone="success">
          Expérience créée, non publiée. Publiez-la quand elle est prête.
        </AdminNotice>
      )}
      {query.suppression === "confirmer" && (
        <AdminNotice tone="error">
          Cochez la case de confirmation pour supprimer l&apos;expérience.
        </AdminNotice>
      )}
      <ExperienceForm
        action={updateExperienceAction.bind(null, item.id)}
        defaults={{
          role: item.role,
          organization: item.organization,
          location: item.location ?? "",
          description: item.description,
          startDate: toMonthValue(item.startDate),
          endDate: toMonthValue(item.endDate),
          isCurrent: item.isCurrent,
        }}
        submitLabel="Enregistrer les modifications"
      />
      <DeleteZone
        title="Supprimer l'expérience"
        confirmLabel={`Je confirme la suppression définitive de « ${item.role} »`}
        hint="Pour simplement la cacher du site, utilisez « Retirer du site »."
        action={deleteExperienceAction.bind(null, item.id)}
      />
    </>
  );
}
