import { clerkMiddleware } from "@clerk/nextjs/server";
import { isProtectedAdminPath } from "@/lib/auth/routes";

/**
 * Première barrière : toute route /admin (hors /admin/login) exige une session.
 * Un visiteur non connecté est redirigé vers NEXT_PUBLIC_CLERK_SIGN_IN_URL.
 * Le rôle ADMIN n'est PAS vérifié ici : chaque page et Server Action du CMS
 * appelle requireAdmin() (src/lib/auth/admin.ts). Voir ADR-009.
 *
 * createRouteMatcher est déprécié dans @clerk/nextjs 7 : on utilise une
 * fonction pure équivalente, testée unitairement.
 */
export default clerkMiddleware(async (auth, request) => {
  if (isProtectedAdminPath(request.nextUrl.pathname)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
