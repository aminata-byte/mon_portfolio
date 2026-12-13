import { ImageResponse } from "next/og";

const size = { width: 1200, height: 630 };

/**
 * Image de partage par défaut (/og-image) : composition typographique aux couleurs du site,
 * sans photo. Route fixe plutôt que la convention opengraph-image, qui s'appliquerait aussi
 * aux routes dynamiques (dont /admin/login) et bloquerait leur prérendu.
 */
export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "#101d32",
        color: "#faf9f6",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <span style={{ fontSize: 56, color: "#b89a62", letterSpacing: -4 }}>AD</span>
        <span style={{ width: 1, height: 40, background: "rgba(250,249,246,0.3)" }} />
        <span style={{ fontSize: 24, letterSpacing: 6 }}>AMINATA DIANE</span>
      </div>
      <div
        style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 64, lineHeight: 1.1 }}
      >
        <span>Développer avec sens.</span>
        <span style={{ color: "#b89a62" }}>Créer avec intention.</span>
      </div>
      <div
        style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 24, color: "#aeb6c4" }}
      >
        <span style={{ width: 64, height: 2, background: "#b89a62" }} />
        Développeuse web junior · Génie Logiciel
      </div>
    </div>,
    size,
  );
}
