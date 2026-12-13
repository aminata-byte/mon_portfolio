import type { ReactNode } from "react";
import { SectionEmpty } from "@/components/public/section-shell";
import { getPublishedEducation } from "@/features/education/queries";
import { getPublicContactSettings } from "../queries";

const linkClass =
  "text-ivory underline decoration-gold underline-offset-[6px] transition-colors hover:text-gold";

/** Coordonnées publiques choisies dans les paramètres, plus la formation publiée la plus récente. */
export async function ContactDetails() {
  const [{ publicEmail, publicPhone, location, socialLinks }, education] = await Promise.all([
    getPublicContactSettings(),
    getPublishedEducation(),
  ]);
  const latest = education[0];
  const educationLabel = latest
    ? [
        latest.field ? `${latest.degree} en ${latest.field}` : latest.degree,
        latest.institution,
      ].join(" — ")
    : null;

  const items: { label: string; value: ReactNode }[] = [];
  if (publicEmail) {
    items.push({
      label: "Email",
      value: (
        <a href={`mailto:${publicEmail}`} className={linkClass}>
          {publicEmail}
        </a>
      ),
    });
  }
  if (location) items.push({ label: "Localisation", value: location });
  if (publicPhone) {
    items.push({
      label: "Téléphone",
      value: (
        <a href={publicPhone.href} className={linkClass}>
          {publicPhone.display}
        </a>
      ),
    });
  }
  if (educationLabel) items.push({ label: "Formation", value: educationLabel });

  if (items.length === 0 && socialLinks.length === 0) {
    return <SectionEmpty dark>Écrivez-moi via le formulaire de contact.</SectionEmpty>;
  }

  return (
    <div className="flex flex-col gap-6">
      <h3 className="font-serif text-h3 text-ivory">Contactez-moi</h3>
      <dl className="flex flex-col border-t border-ivory/15">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col gap-1 border-b border-ivory/15 py-4">
            <dt className="text-eyebrow font-medium text-gold uppercase">{item.label}</dt>
            <dd className="text-ivory">{item.value}</dd>
          </div>
        ))}
        {socialLinks.map((link) => (
          <div key={link.url} className="flex flex-col gap-1 border-b border-ivory/15 py-4">
            <dt className="text-eyebrow font-medium text-gold uppercase">{link.label}</dt>
            <dd>
              <a href={link.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {link.url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")}
                <span className="sr-only"> (nouvel onglet)</span>
                <span aria-hidden="true"> ↗</span>
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
