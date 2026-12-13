import type { Metadata } from "next";
import { NotFoundContent } from "@/components/public/not-found-content";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false, follow: false },
};

/** 404 globale (URL inconnue) : même habillage que le site public. */
export default function NotFound() {
  return (
    <div id="haut" className="flex min-h-full flex-1 flex-col">
      <SiteHeader />
      <main id="contenu" tabIndex={-1} className="flex-1 focus:outline-none">
        <NotFoundContent />
      </main>
      <SiteFooter />
    </div>
  );
}
