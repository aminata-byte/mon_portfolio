import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminNotice, AdminPageHeader } from "@/components/admin/page-header";
import { buttonClasses } from "@/components/ui/button";
import { replaceResumeAction, setResumeActiveAction } from "@/features/resume/actions";
import { ResumeForm } from "@/features/resume/components/resume-form";
import { getResumeForAdmin } from "@/features/resume/queries";
import { requireAdmin } from "@/lib/auth/admin";
import { formatDateTime } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Documents — Administration",
  robots: { index: false, follow: false },
};

const STATUS_NOTICES: Record<string, string> = {
  publie: "CV publié : le lien de téléchargement est visible sur le site.",
  retire: "CV retiré du site : le fichier est conservé ici.",
};

export default function DocumentsPage({ searchParams }: PageProps<"/admin/documents">) {
  return (
    <div className="flex max-w-4xl flex-col gap-8">
      <AdminPageHeader
        eyebrow="Documents"
        title="CV"
        description="Le CV proposé au téléchargement sur le site (section « À propos » et pied de page)."
      />
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement du CV…
          </p>
        }
      >
        <ResumeManager searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const headingClass = "text-xs font-medium tracking-[0.2em] text-ink-muted uppercase";

async function ResumeManager({
  searchParams,
}: Pick<PageProps<"/admin/documents">, "searchParams">) {
  await requireAdmin();
  const [resume, query] = await Promise.all([getResumeForAdmin(), searchParams]);
  const status = Array.isArray(query.statut) ? query.statut[0] : query.statut;
  const notice = STATUS_NOTICES[status ?? ""];

  return (
    <>
      {notice && <AdminNotice tone="success">{notice}</AdminNotice>}

      <section aria-labelledby="titre-cv-actuel" className="flex flex-col gap-4">
        <h2 id="titre-cv-actuel" className={headingClass}>
          Document actuel
        </h2>
        {resume ? (
          <>
            <dl className="flex flex-col border-t border-ink/15">
              {[
                { label: "Fichier", value: resume.originalFilename },
                { label: "Taille", value: resume.sizeLabel },
                {
                  label: "Mis à jour",
                  value: (
                    <time dateTime={resume.updatedAt.toISOString()}>
                      {formatDateTime(resume.updatedAt)}
                    </time>
                  ),
                },
                {
                  label: "Sur le site",
                  value: resume.isActive ? "Publié — téléchargeable" : "Retiré — non visible",
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="grid gap-1 border-b border-ink/15 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4"
                >
                  <dt className="text-sm text-ink-muted">{row.label}</dt>
                  <dd className="text-sm break-words text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-3">
              <a
                href={resume.url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses("outline")}
              >
                Ouvrir le PDF<span className="sr-only"> (nouvel onglet)</span>
              </a>
              <form action={setResumeActiveAction.bind(null, resume.id)}>
                <input type="hidden" name="isActive" value={resume.isActive ? "false" : "true"} />
                <button type="submit" className={buttonClasses("outline")}>
                  {resume.isActive ? "Retirer du site" : "Publier sur le site"}
                </button>
              </form>
            </div>
          </>
        ) : (
          <p className="border-l-2 border-ink/30 pl-4 text-sm text-ink">
            Aucun CV pour l&apos;instant : le lien de téléchargement est masqué sur le site.
          </p>
        )}
      </section>

      <section
        aria-labelledby="titre-cv-envoi"
        className="flex flex-col gap-4 border-t border-ink/15 pt-6"
      >
        <h2 id="titre-cv-envoi" className={headingClass}>
          {resume ? "Remplacer le CV" : "Ajouter un CV"}
        </h2>
        <ResumeForm action={replaceResumeAction} hasResume={resume !== null} />
      </section>
    </>
  );
}
