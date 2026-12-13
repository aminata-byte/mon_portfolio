import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNotice, AdminPageHeader } from "@/components/admin/page-header";
import {
  createSkillAction,
  createSkillGroupAction,
  moveSkillAction,
  moveSkillGroupAction,
  setSkillGroupVisibleAction,
  setSkillVisibleAction,
} from "@/features/skills/admin/actions";
import { AddSkillForm } from "@/features/skills/admin/components/add-skill-form";
import { SkillGroupForm } from "@/features/skills/admin/components/skill-group-form";
import { listSkillGroupsForAdmin, type AdminSkillGroup } from "@/features/skills/admin/queries";
import { requireAdmin } from "@/lib/auth/admin";
import { cx } from "@/lib/utils/cx";

export const metadata: Metadata = {
  title: "Compétences — Administration",
  robots: { index: false, follow: false },
};

const DELETE_NOTICES: Record<string, string> = {
  categorie: "Catégorie supprimée.",
  competence: "Compétence supprimée.",
};

export default function SkillsPage({ searchParams }: PageProps<"/admin/competences">) {
  return (
    <div className="flex max-w-5xl flex-col gap-10">
      <AdminPageHeader
        eyebrow="Contenus"
        title="Compétences"
        description="Catégories et compétences affichées dans la section « Technologies et méthodes » du site, dans cet ordre."
      />
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement des compétences…
          </p>
        }
      >
        <SkillsManager searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const smallButton =
  "min-h-9 border border-ink/20 px-3 text-xs font-medium text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";
const smallLink = cx(smallButton, "inline-flex items-center");

async function SkillsManager({
  searchParams,
}: Pick<PageProps<"/admin/competences">, "searchParams">) {
  await requireAdmin();
  const [groups, query] = await Promise.all([listSkillGroupsForAdmin(), searchParams]);
  const deleted = Array.isArray(query.supprime) ? query.supprime[0] : query.supprime;
  const notice = DELETE_NOTICES[deleted ?? ""];

  return (
    <>
      {notice && <AdminNotice tone="success">{notice}</AdminNotice>}

      {groups.length === 0 ? (
        <p className="border-l-2 border-ink/30 pl-4 text-sm text-ink">
          Aucune catégorie pour l&apos;instant : la section compétences est masquée sur le site.
          Créez une première catégorie ci-dessous.
        </p>
      ) : (
        <ol className="flex flex-col gap-12">
          {groups.map((group, index) => (
            <GroupBlock
              key={group.id}
              group={group}
              isFirst={index === 0}
              isLast={index === groups.length - 1}
            />
          ))}
        </ol>
      )}

      <section
        aria-labelledby="titre-nouvelle-categorie"
        className="flex flex-col gap-4 border-t border-ink/15 pt-8"
      >
        <h2
          id="titre-nouvelle-categorie"
          className="text-xs font-medium tracking-[0.2em] text-ink-muted uppercase"
        >
          Nouvelle catégorie
        </h2>
        <SkillGroupForm
          action={createSkillGroupAction}
          submitLabel="Créer la catégorie"
          idPrefix="nouvelle-categorie"
        />
      </section>
    </>
  );
}

function GroupBlock({
  group,
  isFirst,
  isLast,
}: {
  group: AdminSkillGroup;
  isFirst: boolean;
  isLast: boolean;
}) {
  const move = moveSkillGroupAction.bind(null, group.id);
  const visibility = setSkillGroupVisibleAction.bind(null, group.id);
  const titleId = `categorie-${group.id}`;
  const visibleCount = group.skills.filter((skill) => skill.isVisible).length;

  return (
    <li aria-labelledby={titleId} className="flex flex-col gap-5 border-t border-ink pt-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 id={titleId} className="font-serif text-2xl text-ink">
            {group.name}
          </h2>
          <p className="text-sm text-ink-muted">
            {group.isVisible
              ? visibleCount > 0
                ? "Visible sur le site"
                : "Masquée sur le site : aucune compétence visible"
              : "Masquée sur le site"}
            {group.description && <> · {group.description}</>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <MoveButtons action={move} label={group.name} isFirst={isFirst} isLast={isLast} />
          <form action={visibility}>
            <input type="hidden" name="isVisible" value={group.isVisible ? "false" : "true"} />
            <button type="submit" className={smallButton}>
              {group.isVisible ? "Masquer" : "Afficher"}
              <span className="sr-only"> la catégorie {group.name}</span>
            </button>
          </form>
          <Link href={`/admin/competences/categories/${group.id}`} className={smallLink}>
            Modifier<span className="sr-only"> la catégorie {group.name}</span>
          </Link>
        </div>
      </div>

      {group.skills.length === 0 ? (
        <p className="text-sm text-ink-muted">Aucune compétence dans cette catégorie.</p>
      ) : (
        <ol className="flex flex-col border-t border-ink/15">
          {group.skills.map((skill, index) => (
            <li
              key={skill.id}
              className="flex flex-col gap-2 border-b border-ink/15 py-2.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className={cx("text-sm", skill.isVisible ? "text-ink" : "text-ink-muted")}>
                {skill.name}
                {!skill.isVisible && <span className="ml-2 text-xs">(masquée)</span>}
              </span>
              <div className="flex flex-wrap gap-2">
                <MoveButtons
                  action={moveSkillAction.bind(null, skill.id)}
                  label={skill.name}
                  isFirst={index === 0}
                  isLast={index === group.skills.length - 1}
                />
                <form action={setSkillVisibleAction.bind(null, skill.id)}>
                  <input
                    type="hidden"
                    name="isVisible"
                    value={skill.isVisible ? "false" : "true"}
                  />
                  <button type="submit" className={smallButton}>
                    {skill.isVisible ? "Masquer" : "Afficher"}
                    <span className="sr-only"> {skill.name}</span>
                  </button>
                </form>
                <Link href={`/admin/competences/${skill.id}`} className={smallLink}>
                  Modifier<span className="sr-only"> {skill.name}</span>
                </Link>
              </div>
            </li>
          ))}
        </ol>
      )}

      <AddSkillForm action={createSkillAction} groupId={group.id} groupName={group.name} />
    </li>
  );
}

function MoveButtons({
  action,
  label,
  isFirst,
  isLast,
}: {
  action: (form: FormData) => Promise<void>;
  label: string;
  isFirst: boolean;
  isLast: boolean;
}) {
  return (
    <form action={action} className="flex gap-2">
      <button type="submit" name="direction" value="up" disabled={isFirst} className={smallButton}>
        Monter<span className="sr-only"> {label}</span>
      </button>
      <button type="submit" name="direction" value="down" disabled={isLast} className={smallButton}>
        Descendre<span className="sr-only"> {label}</span>
      </button>
    </form>
  );
}
