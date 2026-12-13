import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { TextLink } from "@/components/ui/text-link";
import { createEducationAction } from "@/features/education/admin/actions";
import {
  EMPTY_EDUCATION,
  EducationForm,
} from "@/features/education/admin/components/education-form";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Nouvelle formation — Administration",
  robots: { index: false, follow: false },
};

export default function NewEducationPage() {
  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <TextLink href="/admin/formations" className="self-start">
        <span aria-hidden="true">← </span>Toutes les formations
      </TextLink>
      <AdminPageHeader
        eyebrow="Formations"
        title="Nouvelle formation"
        description="Elle reste invisible sur le site jusqu'à sa publication."
      />
      <Suspense fallback={null}>
        <Guarded />
      </Suspense>
    </div>
  );
}

async function Guarded() {
  await requireAdmin();
  return (
    <EducationForm
      action={createEducationAction}
      defaults={EMPTY_EDUCATION}
      submitLabel="Créer la formation"
    />
  );
}
