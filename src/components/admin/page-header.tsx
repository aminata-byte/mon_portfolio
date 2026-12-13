import type { ReactNode } from "react";

/** En-tête de page du CMS : sur-titre, titre, actions alignées à droite. */
export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-ink/15 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-3">
        <p className="text-xs font-medium tracking-[0.2em] text-ink-muted uppercase">{eyebrow}</p>
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">{title}</h1>
        {description && <div className="text-sm text-ink-muted">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

/** Message de retour (succès ou erreur) : filet à gauche, annoncé aux lecteurs d'écran. */
export function AdminNotice({
  tone,
  children,
}: {
  tone: "success" | "error" | "info";
  children: ReactNode;
}) {
  const border =
    tone === "error" ? "border-danger" : tone === "success" ? "border-gold-deep" : "border-ink/30";
  const text = tone === "error" ? "text-danger font-medium" : "text-ink";
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`border-l-2 ${border} pl-4 text-sm ${text}`}
    >
      {children}
    </p>
  );
}
