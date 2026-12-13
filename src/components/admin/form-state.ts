/** État renvoyé par une action de formulaire du CMS (useActionState), F = noms des champs. */
export type AdminFormState<F extends string> =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors: Partial<Record<F, string>> }
  | { status: "success"; message: string };
