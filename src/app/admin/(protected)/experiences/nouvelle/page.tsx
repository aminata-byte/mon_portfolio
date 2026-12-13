import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { TextLink } from "@/components/ui/text-link";
import { createExperienceAction } from "@/features/experiences/admin/actions";
import {
  EMPTY_EXPERIENCE,
  ExperienceForm,
} from "@/features/experiences/admin/components/experience-form";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Nouvelle expérience — Administration",
  robots: { index: false, follow: false },
};

export default function NewExperiencePage() {
  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <TextLink href="/admin/experiences" className="self-start">
        <span aria-hidden="true">← </span>Toutes les expériences
      </TextLink>
      <AdminPageHeader
        eyebrow="Expériences"
        title="Nouvelle expérience"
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
    <ExperienceForm
      action={createExperienceAction}
      defaults={EMPTY_EXPERIENCE}
      submitLabel="Créer l'expérience"
    />
  );
}
