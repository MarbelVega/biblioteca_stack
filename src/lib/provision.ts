import "server-only";
import type { User } from "@supabase/supabase-js";
import { admin } from "./supabase/admin";

const list = (v?: string) =>
  (v ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

/**
 * Se ejecuta tras el login con Google: valida el dominio, crea/actualiza el perfil
 * en app_user (rol 'lector' por defecto) y lo vincula con un registro de estudiante.
 * Lanza Error con un código corto que la UI traduce a un mensaje.
 */
export async function provisionUser(u: User): Promise<void> {
  const sb = admin();
  const email = (u.email ?? "").toLowerCase();
  if (!email) throw new Error("sin_correo");

  const domains = list(process.env.ALLOWED_EMAIL_DOMAINS);
  if (domains.length && !domains.some((d) => email.endsWith("@" + d))) {
    throw new Error("dominio_no_permitido");
  }

  const meta = (u.user_metadata ?? {}) as Record<string, string | undefined>;
  const googleSub = String(meta.provider_id ?? meta.sub ?? u.id);
  const name = meta.full_name ?? meta.name ?? null;
  const picture = meta.avatar_url ?? meta.picture ?? null;
  const isBootstrapAdmin = list(process.env.BOOTSTRAP_ADMIN_EMAILS).includes(email);

  const { data: existing } = await sb
    .from("app_user")
    .select("id,role,active,id_estudiante")
    .or(`auth_user_id.eq.${u.id},google_sub.eq.${googleSub}`)
    .limit(1)
    .maybeSingle();

  let userId: string;
  let idEstudiante: number | null;

  if (existing) {
    if (!existing.active) throw new Error("usuario_inactivo");
    userId = existing.id;
    idEstudiante = existing.id_estudiante;
    const { error } = await sb.from("app_user").update({
      auth_user_id: u.id, google_sub: googleSub, email, name, picture,
      last_login_at: new Date().toISOString(),
      ...(isBootstrapAdmin ? { role: "admin" } : {}),
    }).eq("id", userId);
    if (error) throw error;
  } else {
    const { data, error } = await sb.from("app_user").insert({
      auth_user_id: u.id, google_sub: googleSub, email, name, picture,
      role: isBootstrapAdmin ? "admin" : "lector",
      last_login_at: new Date().toISOString(),
    }).select("id").single();
    if (error) throw error;
    userId = data.id;
    idEstudiante = null;
  }

  if (!idEstudiante) {
    // Vincula por correo con un estudiante existente o crea uno nuevo.
    const { data: est } = await sb.from("estudiante").select("id_estudiante").eq("email", email).maybeSingle();
    let id = est?.id_estudiante as number | undefined;
    if (!id) {
      const [first, ...rest] = (name ?? email.split("@")[0]).split(" ");
      const { data: nuevo, error } = await sb.from("estudiante")
        .insert({ nombre: first, apellido: rest.join(" ") || "-", email, id_tipo: 1 })
        .select("id_estudiante").single();
      if (error) throw error;
      id = nuevo.id_estudiante;
    }
    await sb.from("app_user").update({ id_estudiante: id }).eq("id", userId);
  }
}
