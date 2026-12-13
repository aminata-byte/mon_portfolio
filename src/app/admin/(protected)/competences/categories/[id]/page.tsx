import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminNotice, AdminPageHeader } from "@/components/admin/page-header";
import { TextLink } from "@/components/ui/text-link";
import { deleteSkillGroupAction, updateSkillGroupAction } from "@/features/skills/admin/actions";
import { DeleteZone } from "@/components/admin/delete-zone";
import { SkillGroupForm } from "@/features/skills/admin/components/skill-group-form";
import { getSkillGroupForEdit } from "@/features/skills/admin/queries";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Modifier une catégorie — Administration",
  robots: { index: false, follow: false },
};

const DELETE_ERRORS: Record<string, string> = {
  confirmer: "Cochez la case de confirmation pour supprimer la catégorie.",
  "non-vide":
    "Cette catégorie contient encore des compétences : supprimez-les ou déplacez-les d'abord.",
};

export default function EditSkillGroupPage({
  params,
  searchParams,
}: PageProps<"/admin/competences/categories/[id]">) {
  return (
    <div className="flex max-w-4xl flex-col gap-8">
      <TextLink href="/admin/competences" className="self-start">
        <span aria-hidden="true">← </span>Toutes les compétences
      </TextLink>
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement de la catégorie…
          </p>
        }
      >
        <EditSkillGroup params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function EditSkillGroup({
  params,
  searchParams,
}: PageProps<"/admin/competences/categories/[id]">) {
  await requireAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const group = await getSkillGroupForEdit(id);
  if (!group) notFound();
  const deleteError = DELETE_ERRORS[String(query.suppression ?? "")];
  const skillCount = group._count.skills;

  return (
    <>
      <AdminPageHeader eyebrow="Catégorie de compétences" title={group.name} />
      {deleteError && <AdminNotice tone="error">{deleteError}</AdminNotice>}
      <SkillGroupForm
        action={updateSkillGroupAction.bind(null, group.id)}
        defaults={{
          name: group.name,
          description: group.description ?? "",
          isVisible: group.isVisible,
        }}
        submitLabel="Enregistrer"
        idPrefix="categorie"
      />
      {skillCount > 0 ? (
        <p className="border-t border-ink/15 pt-6 text-sm text-ink-muted">
          Pour supprimer cette catégorie, supprimez ou déplacez d&apos;abord ses {skillCount}{" "}
          compétence{skillCount > 1 ? "s" : ""}. Pour la cacher, décochez « Visible sur le site ».
        </p>
      ) : (
        <DeleteZone
          title="Supprimer la catégorie"
          confirmLabel={`Je confirme la suppression définitive de « ${group.name} »`}
          action={deleteSkillGroupAction.bind(null, group.id)}
        />
      )}
    </>
  );
}
