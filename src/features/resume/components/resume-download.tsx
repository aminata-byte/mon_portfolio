import { buttonClasses } from "@/components/ui/button";
import { getPublicResume } from "../queries";

/**
 * Lien de téléchargement du CV publié dans le CMS. Rien n'est affiché sans CV publié.
 * À placer dans un <Suspense> : la lecture est mise en cache (tag « resume »).
 */
export async function ResumeDownload({ variant }: { variant: "button" | "footer" }) {
  const resume = await getPublicResume();
  if (!resume) return null;

  if (variant === "footer") {
    return (
      <a
        href={resume.href}
        download={resume.downloadName}
        className="self-start text-sm text-ivory underline decoration-gold underline-offset-[6px] transition-colors hover:text-gold"
      >
        Télécharger mon CV (PDF, {resume.sizeLabel})
      </a>
    );
  }
  return (
    <p>
      <a href={resume.href} download={resume.downloadName} className={buttonClasses("outline")}>
        Télécharger mon CV
        <span className="font-normal opacity-75">(PDF, {resume.sizeLabel})</span>
      </a>
    </p>
  );
}
