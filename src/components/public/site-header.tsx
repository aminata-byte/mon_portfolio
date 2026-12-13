import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Monogram } from "@/components/ui/monogram";
import { MobileNav } from "./mobile-nav";
import { CONTACT_HREF, PUBLIC_NAV_ITEMS } from "./nav-items";

export function SiteHeader() {
  return (
    <header className="on-dark sticky top-0 z-50 border-b border-ivory/10 bg-navy text-ivory">
      <div className="container-page flex min-h-20 items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-4" aria-label="Aminata DIANE — accueil">
          <Monogram className="text-3xl" />
          <span aria-hidden="true" className="hidden h-6 w-px bg-ivory/25 sm:block" />
          <span className="hidden text-xs font-medium tracking-[0.25em] uppercase sm:block">
            Aminata Diane
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="py-2 text-sm text-mist transition-colors duration-200 hover:text-ivory"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href={CONTACT_HREF}
            className={buttonClasses("outline-dark", "min-h-10 px-5 max-lg:hidden")}
          >
            Contact
          </Link>
          <MobileNav />
        </div>
      </div>
      {/* Progression de lecture : purement décorative, liée au défilement. */}
      <span
        aria-hidden="true"
        className="scroll-progress absolute inset-x-0 -bottom-px h-0.5 bg-gold"
      />
    </header>
  );
}
