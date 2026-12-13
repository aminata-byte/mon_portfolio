/**
 * Règles de routage du CMS, partagées par le proxy et les tests.
 * Fonction pure : aucune dépendance Next ou Clerk.
 */

export const ADMIN_LOGIN_PATH = "/admin/login";

function isUnder(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

/**
 * Vrai pour /admin et ses sous-routes, sauf /admin/login et ses sous-routes
 * (étapes du composant de connexion Clerk).
 * Le proxy n'est qu'une première barrière : requireAdmin() reste obligatoire.
 */
export function isProtectedAdminPath(pathname: string): boolean {
  return isUnder(pathname, "/admin") && !isUnder(pathname, ADMIN_LOGIN_PATH);
}
