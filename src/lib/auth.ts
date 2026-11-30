import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { admin } from "./supabase/admin";
import type { AppUser, Role } from "./types";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Usuario de la app (con rol) para la petición actual; null si no hay sesión válida. */
export const getCurrentUser = cache(async (): Promise<AppUser | null> => {
  const sb = await createClient();
  const { data } = await sb.auth.getUser(); // valida el JWT contra Supabase Auth
  if (!data.user) return null;
  const { data: row } = await admin()
    .from("app_user")
    .select("id,email,name,picture,role,active,id_estudiante")
    .eq("auth_user_id", data.user.id)
    .maybeSingle();
  if (!row || !row.active) return null;
  return row as AppUser;
});

export const isStaff = (u: AppUser) => u.role === "admin" || u.role === "bibliotecario";

/** Para páginas: redirige al login si no hay sesión o no tiene el rol. */
export async function requirePageUser(...roles: Role[]): Promise<AppUser> {
  const u = await getCurrentUser();
  if (!u) redirect("/");
  if (roles.length && !roles.includes(u.role)) redirect("/catalogo");
  return u;
}

/** Para API: lanza 401/403. */
export async function requireRole(...roles: Role[]): Promise<AppUser> {
  const u = await getCurrentUser();
  if (!u) throw new HttpError(401, "No autenticado");
  if (roles.length && !roles.includes(u.role)) throw new HttpError(403, "No tiene permisos para esta acción");
  return u;
}
