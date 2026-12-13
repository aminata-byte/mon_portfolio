"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = { label: string; href: string; available: boolean };

// Sections cibles (docs/architecture/04-structure-du-code.md).
// Passer `available` à true quand la page du module existe, pour éviter les 404.
const NAV_ITEMS: readonly NavItem[] = [
  { label: "Tableau de bord", href: "/admin", available: true },
  { label: "Projets", href: "/admin/projets", available: true },
  { label: "Compétences", href: "/admin/competences", available: true },
  { label: "Expériences", href: "/admin/experiences", available: true },
  { label: "Formations", href: "/admin/formations", available: true },
  { label: "À propos", href: "/admin/a-propos", available: true },
  { label: "Messages", href: "/admin/messages", available: true },
  { label: "Documents", href: "/admin/documents", available: true },
  { label: "Paramètres", href: "/admin/parametres", available: true },
];

function isCurrent(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** unreadMessages : nombre de messages non lus, affiché à côté de « Messages ». */
export function AdminNav({ unreadMessages = 0 }: { unreadMessages?: number }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Sections du CMS">
      <ul className="flex gap-1 overflow-x-auto px-4 pb-3 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0">
        {NAV_ITEMS.map((item) => {
          if (!item.available) {
            return (
              <li
                key={item.href}
                className="flex shrink-0 items-baseline gap-2 border-l-2 border-transparent px-3 py-2 text-sm text-mist"
              >
                <span>{item.label}</span>
                <span className="text-xs text-mist">(à venir)</span>
              </li>
            );
          }

          const current = isCurrent(pathname, item.href);
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={`block border-l-2 px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                  current
                    ? "border-gold font-medium text-ivory"
                    : "border-transparent text-mist hover:border-ivory/40 hover:text-ivory"
                }`}
              >
                {item.label}
                {item.href === "/admin/messages" && unreadMessages > 0 && (
                  <span className="ml-2 text-xs font-medium text-gold">
                    {unreadMessages}
                    <span className="sr-only"> non lu{unreadMessages > 1 ? "s" : ""}</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
