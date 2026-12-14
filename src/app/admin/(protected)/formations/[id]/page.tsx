import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteZone } from "@/components/admin/delete-zone";
import { AdminNotice, AdminPageHeader } from "@/components/admin/page-header";
import { PublishToggle } from "@/components/admin/publish-toggle";
import { TextLink } from "@/components/ui/text-link";
import {
  deleteEducationAction,
  setEducationPublishedAction,
  updateEducationAction,
} from "@/features/education/admin/actions";
import { EducationForm } from "@/features/education/admin/components/education-form";
import { getEducationForEdit } from "@/features/education/admin/queries";
import { educationTitle } from "@/features/education/display";
import { toMonthValue } from "@/features/periods/schema";
import { requireAdmin } from "@/lib/auth/admin";
import { formatDateTime } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Modifier une formation — Administration",
  robots: { index: false, follow: false },
};

export default function EditEducationPage({
  params,
  searchParams,
}: PageProps<"/admin/formations/[id]">) {
  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <TextLink href="/admin/formations" className="self-start">
        <span aria-hidden="true">← </span>Toutes les formations
      </TextLink>
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement de la formation…
          </p>
        }
      >
        <EditEducation params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function EditEducation({ params, searchParams }: PageProps<"/admin/formations/[id]">) {
  await requireAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const item = await getEducationForEdit(id);
  if (!item) notFound();

  return (
    <>
      <AdminPageHeader
        eyebrow={`${item.kind === "CERTIFICATION" ? "Certification" : "Formation"} · ${item.isPublished ? "Publiée" : "Non publiée"}`}
        title={educationTitle(item)}
        description={
          <>
            {item.institution} · modifiée le{" "}
            <time dateTime={item.updatedAt.toISOString()}>{formatDateTime(item.updatedAt)}</time>
          </>
        }
        actions={
          <PublishToggle
            action={setEducationPublishedAction.bind(null, item.id)}
            isPublished={item.isPublished}
            label={item.degree}
          />
        }
      />
      {query.cree === "1" && (
        <AdminNotice tone="success">
          Formation créée, non publiée. Publiez-la quand elle est prête.
        </AdminNotice>
      )}
      {query.suppression === "confirmer" && (
        <AdminNotice tone="error">
          Cochez la case de confirmation pour supprimer la formation.
        </AdminNotice>
      )}
      <EducationForm
        action={updateEducationAction.bind(null, item.id)}
        defaults={{
          kind: item.kind,
          degree: item.degree,
          field: item.field ?? "",
          institution: item.institution,
          description: item.description ?? "",
          startDate: toMonthValue(item.startDate),
          endDate: toMonthValue(item.endDate),
          isCurrent: item.isCurrent,
        }}
        submitLabel="Enregistrer les modifications"
      />
      <DeleteZone
        title="Supprimer la formation"
        confirmLabel={`Je confirme la suppression définitive de « ${item.degree} — ${item.institution} »`}
        hint="Pour simplement la cacher du site, utilisez « Retirer du site »."
        action={deleteEducationAction.bind(null, item.id)}
      />
    </>
  );
}
