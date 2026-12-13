"use client";

import { useEffect } from "react";

/**
 * Apparitions au scroll (docs/design/01-direction-artistique.md, § Motion design).
 *
 * Contrat : un élément marqué `data-reveal` (voir reveal-attrs.ts : up, rise, line, image, stagger) est masqué
 * uniquement quand `<html data-motion>` est posé (script MOTION_BOOT_SCRIPT, sauf si
 * prefers-reduced-motion, voir ./boot.ts). L'observateur ajoute `data-revealed` quand l'élément entre
 * dans la fenêtre, une seule fois ; le CSS (globals.css) joue la transition.
 * Sans JavaScript, ou si l'observateur ne démarre pas, rien n'est masqué durablement
 * (voir le filet de sécurité `reveal-failsafe`).
 */

const SELECTOR = "[data-reveal]:not([data-revealed])";

export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.motion !== "on" && root.dataset.motion !== "ready") return;

    const intersection = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-revealed", "");
          intersection.unobserve(entry.target);
        }
      },
      // Déclenche un peu avant que l'élément n'atteigne le bas de l'écran.
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const observeAll = () => {
      document.querySelectorAll(SELECTOR).forEach((element) => intersection.observe(element));
    };
    observeAll();
    root.dataset.motion = "ready";

    // Contenus diffusés en streaming (Suspense) ou ajoutés par une navigation client.
    const mutations = new MutationObserver(observeAll);
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      intersection.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
}
