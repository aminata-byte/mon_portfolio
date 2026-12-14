// TEMPORAIRE (diagnostic REL-01) : à supprimer. N'expose jamais la clé, seulement son état.
import { connection } from "next/server";

export async function GET() {
  await connection();
  const key = process.env.CLERK_SECRET_KEY ?? "";
  const pk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
  let apiStatus = 0;
  let kid: string | null = null;
  try {
    const response = await fetch("https://api.clerk.com/v1/jwks", {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    apiStatus = response.status;
    if (response.ok) {
      const body = (await response.json()) as { keys?: { kid?: string }[] };
      kid = body.keys?.[0]?.kid ?? null;
    }
  } catch {
    apiStatus = -1;
  }
  return Response.json({
    keyPrefixOk: key.startsWith("sk_test_"),
    keyLength: key.length,
    keyHasWhitespace: /\s/.test(key),
    pkMatches: pk.startsWith("pk_test_Z3Jvd2luZy1sYWR5YnVn"),
    apiStatus,
    kid,
  });
}
