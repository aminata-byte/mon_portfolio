"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CONTACT_HREF, PUBLIC_NAV_ITEMS } from "./nav-items";

/**
 * Menu mobile (< lg) : bouton de divulgation texte, fermeture par Échap,
 * par sélection d'un lien ou au passage en desktop. Le focus revient au bouton.
 */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onResize = () => desktop.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="min-h-11 border border-ivory/30 px-4 text-xs font-medium tracking-[0.2em] text-ivory uppercase transition-colors hover:border-gold"
      >
        {open ? "Fermer" : "Menu"}
      </button>

      <nav
        id={panelId}
        aria-label="Navigation principale"
        hidden={!open}
        className="absolute inset-x-0 top-full z-40 border-t border-ivory/10 bg-navy"
      >
        <ul className="container-page flex flex-col py-4">
          {[...PUBLIC_NAV_ITEMS, { label: "Contact", href: CONTACT_HREF }].map((item) => (
            <li key={item.href} className="border-b border-ivory/10 last:border-b-0">
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center text-base text-ivory transition-colors hover:text-gold"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
