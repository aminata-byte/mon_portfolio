import { ClerkProvider } from "@clerk/nextjs";
import { frFR } from "@clerk/localizations";
import { ADMIN_LOGIN_PATH } from "@/lib/auth/routes";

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

/**
 * Clerk n'est chargé que pour le CMS : le site public n'a aucune session à lire.
 * Sur une instance Clerk de développement, le proxy déclenche sinon un « handshake »
 * (plusieurs redirections vers Clerk) à la première visite de chaque page publique.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <ClerkProvider signInUrl={ADMIN_LOGIN_PATH} appearance={clerkAppearance} localization={frFR}>
      {children}
    </ClerkProvider>
  );
}
