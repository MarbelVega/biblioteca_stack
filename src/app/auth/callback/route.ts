import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { provisionUser } from "@/lib/provision";

export const dynamic = "force-dynamic";

/** Destino del redirect de Supabase tras el login con Google (flujo PKCE). */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const fwd = req.headers.get("x-forwarded-host");
  const base = process.env.NODE_ENV === "development" || !fwd ? url.origin : `https://${fwd}`;
  const fail = (code: string) => NextResponse.redirect(`${base}/?error=${code}`);

  const code = url.searchParams.get("code");
  if (!code) return fail("sin_codigo");

  const sb = await createClient();
  const { data, error } = await sb.auth.exchangeCodeForSession(code);
  if (error || !data.user) return fail("sesion_invalida");

  try {
    await provisionUser(data.user);
  } catch (e) {
    await sb.auth.signOut();
    const m = e instanceof Error ? e.message : "";
    const known = ["dominio_no_permitido", "usuario_inactivo", "sin_correo"];
    if (!known.includes(m)) console.error("[provision]", e);
    return fail(known.includes(m) ? m : "error_interno");
  }

  // Solo rutas internas (evita open redirect)
  const next = url.searchParams.get("next") ?? "/catalogo";
  return NextResponse.redirect(`${base}${next.startsWith("/") && !next.startsWith("//") ? next : "/catalogo"}`);
}
