import Link from "next/link";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { Monogram } from "@/components/ui/monogram";
import { ResumeDownload } from "@/features/resume/components/resume-download";
import { getPublicContactSettings } from "@/features/settings/queries";
import { CONTACT_HREF, PUBLIC_NAV_ITEMS } from "./nav-items";

const linkClass = "text-mist transition-colors duration-200 hover:text-ivory";
const headingClass = "font-sans text-eyebrow font-medium text-gold uppercase";

/**
 * Pied de page : identité, navigation, coordonnées publiques, mentions.
 * Séparé de la section Contact (même fond navy) par un filet.
 */
export function SiteFooter() {
  return (
    <footer className="on-dark border-t border-ivory/15 bg-navy text-ivory">
      <div className="container-page grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,4fr)]">
        <div className="flex flex-col gap-5">
          <Link href="/" className="flex items-center gap-4" aria-label="Aminata DIANE — accueil">
            <Monogram className="text-3xl" />
            <span aria-hidden="true" className="h-6 w-px bg-ivory/25" />
            <span className="text-xs font-medium tracking-[0.25em] uppercase">Aminata Diane</span>
          </Link>
          <p className="max-w-xs text-sm text-mist">
            Développeuse web junior, diplômée en Génie Logiciel (ISI, Dakar).
          </p>
          <Suspense fallback={null}>
            <ResumeDownload variant="footer" />
          </Suspense>
        </div>

        <nav aria-labelledby="titre-footer-nav" className="flex flex-col gap-4">
          <h2 id="titre-footer-nav" className={headingClass}>
            Navigation
          </h2>
          <ul className="flex flex-col gap-2 text-sm">
            {[...PUBLIC_NAV_ITEMS, { label: "Contact", href: CONTACT_HREF }].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Suspense fallback={null}>
          <FooterContact />
        </Suspense>
      </div>

      <div className="border-t border-ivory/10">
        <div className="container-page flex flex-col gap-3 py-6 text-xs text-mist sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CopyrightYear /> Aminata DIANE. Tous droits réservés.
          </p>
          <Link
            href="#haut"
            className="underline decoration-gold underline-offset-[6px] transition-colors hover:text-ivory"
          >
            Retour en haut
          </Link>
        </div>
      </div>
    </footer>
  );
}

/** Coordonnées publiques (paramètres du site) ; rien n'est affiché si elles sont vides. */
async function FooterContact() {
  const { publicEmail, publicPhone, location, socialLinks } = await getPublicContactSettings();
  if (!publicEmail && !publicPhone && !location && socialLinks.length === 0) return null;
  return (
    <section aria-labelledby="titre-footer-contact" className="flex flex-col gap-4">
      <h2 id="titre-footer-contact" className={headingClass}>
        Contact
      </h2>
      <ul className="flex flex-col gap-2 text-sm">
        {publicEmail && (
          <li>
            <a href={`mailto:${publicEmail}`} className={linkClass}>
              {publicEmail}
            </a>
          </li>
        )}
        {publicPhone && (
          <li>
            <a href={publicPhone.href} className={linkClass}>
              {publicPhone.display}
            </a>
          </li>
        )}
        {location && <li className="text-mist">{location}</li>}
        {socialLinks.map((link) => (
          <li key={link.url}>
            <a href={link.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
              {link.label}
              <span className="sr-only"> (nouvel onglet)</span>
              <span aria-hidden="true"> ↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Année courante, mise en cache une journée (compatible avec le pré-rendu). */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
