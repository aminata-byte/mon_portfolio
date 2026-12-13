import type { Metadata } from "next";
import { NotFoundContent } from "@/components/public/not-found-content";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false, follow: false },
};

/** 404 des routes publiques (ex. projet non publié) : rendue dans le layout public. */
export default function PublicNotFound() {
  return <NotFoundContent />;
}
