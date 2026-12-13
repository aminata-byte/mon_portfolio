import type { NextConfig } from "next";

/**
 * En-têtes de sécurité appliqués à toutes les réponses (docs/operations/02 §2).
 * CSP volontairement limitée aux directives sans risque pour Clerk (scripts et iframes tiers) :
 * interdiction d'être affiché dans un cadre, de changer la base des URL et des plugins.
 */
const SECURITY_HEADERS = [
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  // Ignoré par les navigateurs en HTTP (local) ; actif en HTTPS (Vercel).
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Couvertures téléversées en production sur Vercel Blob (ADR-005) ; rien d'autre n'est autorisé.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        port: "",
        pathname: "/projets/**",
        search: "",
      },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  experimental: {
    // Images du CMS jusqu'à 4 Mo (limite Vercel : 4,5 Mo par requête).
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
