import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { updateAboutAction } from "@/features/settings/admin/actions";
import { AboutForm } from "@/features/settings/admin/components/about-form";
import { getSettingsForEdit } from "@/features/settings/admin/queries";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "À propos — Administration",
  robots: { index: false, follow: false },
};

export default function AboutAdminPage() {
  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <AdminPageHeader
        eyebrow="Contenus"
        title="À propos"
        description="Textes du haut de page et de la section « À propos ». Publiés dès l'enregistrement."
      />
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement des textes…
          </p>
        }
      >
        <AboutEditor />
      </Suspense>
    </div>
  );
}

async function AboutEditor() {
  await requireAdmin();
  const settings = await getSettingsForEdit();
  return (
    <AboutForm
      action={updateAboutAction}
      defaults={{
        tagline: settings.tagline,
        availability: settings.availability,
        shortBio: settings.shortBio,
      }}
    />
  );
}
