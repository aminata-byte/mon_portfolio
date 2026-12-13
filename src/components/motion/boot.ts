/**
 * Script en ligne placé en tête de <body> : il s'exécute pendant l'analyse du HTML,
 * avant le premier rendu, et active le masquage des éléments `data-reveal` (évite un flash).
 * Module séparé de reveal.tsx : une constante exportée d'un module "use client"
 * deviendrait une référence client dans un Server Component.
 */
export const MOTION_BOOT_SCRIPT =
  "try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)" +
  "document.documentElement.dataset.motion='on'}catch(e){}";
