import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { Monogram } from "@/components/ui/monogram";
import { Eyebrow, SectionIntro } from "@/components/ui/section-intro";
import { TextLink } from "@/components/ui/text-link";
import { colors, contrastPairs, contrastRatio, type ColorToken } from "@/lib/design/tokens";

export const metadata: Metadata = {
  title: "Design system — revue interne",
  robots: { index: false, follow: false },
};

/** Page de revue du design system (INIT-04). Jamais servie en production. */
export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <>
      <section className="bg-ivory">
        <div className="container-page flex flex-col gap-16 py-section">
          <SectionIntro
            as="h1"
            eyebrow="Revue interne"
            title="Design system"
            intro="Tokens, typographie et composants de base. Page visible uniquement en développement."
          />

          <div className="flex flex-col gap-6">
            <h2 className="text-h3">Palette</h2>
            <ul className="grid grid-cols-2 gap-px border border-ink/10 bg-ink/10 sm:grid-cols-3 lg:grid-cols-5">
              {(Object.keys(colors) as ColorToken[]).map((name) => (
                <li key={name} className="flex flex-col bg-ivory">
                  <span className="h-20" style={{ backgroundColor: colors[name] }} />
                  <span className="flex flex-col gap-0.5 p-3 text-sm">
                    <span className="font-medium">{name}</span>
                    <span className="text-ink-muted uppercase">{colors[name]}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-6">
            <h2 className="text-h3">Couples de contraste autorisés</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-ink">
                    <th scope="col" className="py-3 pr-4 font-medium">
                      Exemple
                    </th>
                    <th scope="col" className="py-3 pr-4 font-medium">
                      Texte / fond
                    </th>
                    <th scope="col" className="py-3 pr-4 font-medium">
                      Ratio
                    </th>
                    <th scope="col" className="py-3 font-medium">
                      Usage
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {contrastPairs.map((pair) => (
                    <tr key={`${pair.fg}-${pair.bg}`} className="border-b border-ink/10">
                      <td className="py-3 pr-4">
                        <span
                          className="inline-block px-3 py-1.5"
                          style={{ color: colors[pair.fg], backgroundColor: colors[pair.bg] }}
                        >
                          Aa
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        {pair.fg} / {pair.bg}
                      </td>
                      <td className="py-3 pr-4 tabular-nums">
                        {contrastRatio(colors[pair.fg], colors[pair.bg]).toFixed(2)}:1
                      </td>
                      <td className="py-3 text-ink-muted">{pair.usage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <h2 className="text-h3">Typographie</h2>
            <div className="flex flex-col gap-6 border-t border-ink/10 pt-6">
              <p className="text-display font-serif">
                Display <em className="text-gold-deep">italique</em>
              </p>
              <p className="text-h1 font-serif">Titre de page — h1</p>
              <p className="text-h2 font-serif">Titre de section — h2</p>
              <p className="text-h3 font-serif">Sous-titre — h3</p>
              <p className="max-w-2xl text-lead text-ink-muted">
                Texte d&apos;introduction (lead) : une phrase courte qui porte l&apos;idée dominante
                de la section.
              </p>
              <p className="max-w-2xl">
                Texte courant en Inter, 16 px, interligne 1,6. Une section porte une idée dominante
                ; les paragraphes restent courts.
              </p>
              <Eyebrow>Libellé de section</Eyebrow>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <h2 className="text-h3">Actions sur fond clair</h2>
            <div className="flex flex-wrap items-center gap-6">
              <Button>Bouton principal</Button>
              <Button variant="outline">Bouton secondaire</Button>
              <Button disabled>Désactivé</Button>
              <TextLink href="/styleguide" arrow>
                Lien éditorial
              </TextLink>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <h2 className="text-h3">Champs de formulaire</h2>
            <form className="grid max-w-2xl gap-6 sm:grid-cols-2" noValidate>
              <TextField id="sg-nom" label="Nom" required autoComplete="name" />
              <TextField
                id="sg-email"
                label="Email"
                type="email"
                required
                defaultValue="adresse-invalide"
                error="Saisissez une adresse email valide."
              />
              <div className="sm:col-span-2">
                <TextField id="sg-sujet" label="Sujet" hint="Quelques mots suffisent." />
              </div>
              <div className="sm:col-span-2">
                <TextAreaField id="sg-message" label="Message" required />
              </div>
            </form>
          </div>
        </div>
      </section>

      <section className="on-dark bg-navy text-ivory">
        <div className="container-page flex flex-col gap-10 py-section">
          <SectionIntro
            tone="dark"
            eyebrow="Fond navy"
            title="Composants sur fond sombre"
            intro="Le doré sert de texte d'accent et de focus uniquement ici."
          />
          <div className="flex flex-wrap items-center gap-6">
            <ButtonLink href="/styleguide" variant="accent">
              Bouton doré
            </ButtonLink>
            <ButtonLink href="/styleguide" variant="outline-dark">
              Contour doré
            </ButtonLink>
            <TextLink href="/styleguide" tone="dark" arrow>
              Lien éditorial
            </TextLink>
            <Monogram className="text-5xl" />
          </div>
        </div>
      </section>
    </>
  );
}
