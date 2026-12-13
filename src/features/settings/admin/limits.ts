import type { AdminFormState } from "@/components/admin/form-state";

/** Limites des formulaires À propos et Paramètres, partagées client / serveur. */
export const SETTINGS_LIMITS = {
  tagline: { min: 10, max: 220 },
  availability: { max: 140 },
  shortBio: { min: 20, max: 4000 },
  publicEmail: { max: 254 },
  location: { max: 120 },
  socialLabel: { max: 40 },
  socialUrl: { max: 500 },
  socialLinks: { max: 10, emptyRows: 2 },
  seoTitle: { max: 70 },
  seoDescription: { max: 170 },
} as const;

export type AboutField = "tagline" | "availability" | "shortBio";
export type SettingsField =
  "publicEmail" | "publicPhone" | "location" | "socialLinks" | "seoTitle" | "seoDescription";

export type AboutFormState = AdminFormState<AboutField>;
export type SettingsFormState = AdminFormState<SettingsField>;
