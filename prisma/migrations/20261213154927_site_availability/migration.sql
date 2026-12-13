-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN     "availability" TEXT;

-- Reprise des textes du Hero jusque-là écrits dans le code (affichage inchangé).
-- `tagline` devient l'accroche du Hero.
UPDATE "SiteSettings"
SET "availability" = 'Disponible pour un stage ou une alternance en développement web',
    "tagline" = 'Diplômée en Génie Logiciel (ISI, Dakar), je développe des applications web avec React, Laravel et PostgreSQL.'
WHERE "id" = 'site';
