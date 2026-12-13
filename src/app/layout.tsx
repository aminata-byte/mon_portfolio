import { ClerkProvider } from "@clerk/nextjs";
import { frFR } from "@clerk/localizations";
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { defaultOpenGraph, SITE_DESCRIPTION, SITE_NAME, siteConfig } from "@/lib/site";
import "./globals.css";

// Typographies de travail (docs/design/01-direction-artistique.md).
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: siteConfig.url,
  title: { default: `${SITE_NAME} — Développeuse web junior`, template: `%s — ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: {
    ...defaultOpenGraph,
    title: `${SITE_NAME} — Développeuse web junior`,
    description: SITE_DESCRIPTION,
  },
  // Pas d'URL canonique ici : chaque page déclare la sienne (une valeur héritée serait fausse).
  twitter: { card: "summary_large_image" },
  // Indexation fermée tant que SITE_INDEXABLE n'est pas « true » (contenus à valider avant lancement).
  robots: siteConfig.indexable ? { index: true, follow: true } : { index: false, follow: false },
};

/**
 * Apparence globale des composants Clerk, alignée sur les tokens de globals.css.
 * Géométrie droite (rayon minimal), navy en couleur principale, gold réservé à l'anneau de focus.
 */
const clerkAppearance = {
  variables: {
    colorPrimary: "#101D32",
    colorPrimaryForeground: "#FAF9F6",
    colorForeground: "#172235",
    colorMutedForeground: "#4A5466",
    colorBackground: "#FFFFFF",
    colorInput: "#FFFFFF",
    colorInputForeground: "#172235",
    colorNeutral: "#172235",
    colorRing: "#B89A62",
    colorDanger: "#9F2D20",
    fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
    borderRadius: "0.125rem",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${inter.variable} ${playfair.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ClerkProvider signInUrl="/admin/login" appearance={clerkAppearance} localization={frFR}>
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
