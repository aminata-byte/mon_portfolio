import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminNotice, AdminPageHeader } from "@/components/admin/page-header";
import { TextLink } from "@/components/ui/text-link";
import { deleteSkillAction, updateSkillAction } from "@/features/skills/admin/actions";
import { DeleteZone } from "@/components/admin/delete-zone";
import { SkillForm } from "@/features/skills/admin/components/skill-form";
import { getSkillForEdit, listSkillGroupOptions } from "@/features/skills/admin/queries";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Modifier une compétence — Administration",
  robots: { index: false, follow: false },
};

export default function EditSkillPage({
  params,
  searchParams,
}: PageProps<"/admin/competences/[id]">) {
  return (
    <div className="flex max-w-4xl flex-col gap-8">
      <TextLink href="/admin/competences" className="self-start">
        <span aria-hidden="true">← </span>Toutes les compétences
      </TextLink>
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement de la compétence…
          </p>
        }
      >
        <EditSkill params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function EditSkill({ params, searchParams }: PageProps<"/admin/competences/[id]">) {
  await requireAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [skill, groups] = await Promise.all([getSkillForEdit(id), listSkillGroupOptions()]);
  if (!skill) notFound();

  return (
    <>
      <AdminPageHeader eyebrow="Compétence" title={skill.name} />
      {query.suppression === "confirmer" && (
        <AdminNotice tone="error">
          Cochez la case de confirmation pour supprimer la compétence.
        </AdminNotice>
      )}
      <SkillForm action={updateSkillAction.bind(null, skill.id)} defaults={skill} groups={groups} />
      <DeleteZone
        title="Supprimer la compétence"
        confirmLabel={`Je confirme la suppression définitive de « ${skill.name} »`}
        hint="Pour simplement la cacher du site, décochez « Visible sur le site »."
        action={deleteSkillAction.bind(null, skill.id)}
      />
    </>
  );
}
