import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/section-intro";
import { TextLink } from "@/components/ui/text-link";

/** Contenu de la page introuvable (404), partagé par la racine et le site public. */
export function NotFoundContent() {
  return (
    <section aria-labelledby="titre-introuvable" className="bg-ivory">
      <div className="container-page flex flex-col gap-6 py-section">
        <Eyebrow>Erreur 404</Eyebrow>
        <h1 id="titre-introuvable" className="max-w-2xl text-h1">
          Cette page est introuvable.
        </h1>
        <p className="max-w-xl text-lead text-ink-muted">
          Le lien est peut-être incorrect, ou le contenu n&apos;est plus publié.
        </p>
        <div className="flex flex-wrap items-center gap-6 pt-2">
          <ButtonLink href="/">Retour à l&apos;accueil</ButtonLink>
          <TextLink href="/#projets" arrow>
            Voir les projets
          </TextLink>
        </div>
      </div>
    </section>
  );
}
