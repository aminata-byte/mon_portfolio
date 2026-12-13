/** Zone de suppression définitive, avec case de confirmation vérifiée aussi côté serveur. */
export function DeleteZone({
  title,
  confirmLabel,
  hint,
  action,
}: {
  title: string;
  confirmLabel: string;
  hint?: string;
  action: (form: FormData) => Promise<void>;
}) {
  return (
    <section aria-label={title} className="flex flex-col gap-4 border-t border-danger/40 pt-6">
      <h2 className="text-xs font-medium tracking-[0.2em] text-danger uppercase">{title}</h2>
      <p className="text-sm text-ink-muted">
        Suppression définitive, sans retour possible.{hint && <> {hint}</>}
      </p>
      <form action={action} className="flex flex-col items-start gap-4">
        <label className="flex items-center gap-3 text-sm text-ink">
          <input type="checkbox" name="confirm" required className="size-4 accent-danger" />
          {confirmLabel}
        </label>
        <button
          type="submit"
          className="min-h-11 border border-danger px-6 text-sm font-medium text-danger transition-colors hover:bg-danger hover:text-ivory"
        >
          Supprimer définitivement
        </button>
      </form>
    </section>
  );
}
