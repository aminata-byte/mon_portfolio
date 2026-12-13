import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { updateSettingsAction } from "@/features/settings/admin/actions";
import { SettingsForm } from "@/features/settings/admin/components/settings-form";
import { getSettingsForEdit } from "@/features/settings/admin/queries";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Paramètres — Administration",
  robots: { index: false, follow: false },
};

export default function SettingsAdminPage() {
  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <AdminPageHeader
        eyebrow="Site"
        title="Paramètres"
        description="Coordonnées publiques, liens professionnels et référencement. Publiés dès l'enregistrement."
      />
      <Suspense
        fallback={
          <p role="status" className="text-sm text-ink-muted">
            Chargement des paramètres…
          </p>
        }
      >
        <SettingsEditor />
      </Suspense>
    </div>
  );
}

async function SettingsEditor() {
  await requireAdmin();
  const settings = await getSettingsForEdit();
  return (
    <SettingsForm
      action={updateSettingsAction}
      defaults={{
        publicEmail: settings.publicEmail,
        publicPhone: settings.publicPhone,
        location: settings.location,
        socialLinks: settings.socialLinks,
        seoTitle: settings.seoTitle,
        seoDescription: settings.seoDescription,
      }}
    />
  );
}
