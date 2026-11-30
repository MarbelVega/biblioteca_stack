import { route, requireRole, ok } from "@/lib/api";
import { HttpError, isStaff } from "@/lib/auth";
import { SOLICITUD_SELECT } from "@/lib/libros";
import { solicitudSchema } from "@/lib/schemas";
import { admin } from "@/lib/supabase/admin";

/** Personal: todas (filtro ?estado=). Lector: solo las suyas. */
export const GET = route(async (req: Request) => {
  const user = await requireRole();
  const estado = new URL(req.url).searchParams.get("estado");
  let q = admin().from("solicitud_prestamo").select(SOLICITUD_SELECT).order("fecha_solicitud", { ascending: false });
  if (!isStaff(user)) q = q.eq("id_estudiante", user.id_estudiante ?? -1);
  if (estado) q = q.eq("estado", estado);
  return ok(await q);
});

export const POST = route(async (req: Request) => {
  const user = await requireRole();
  if (!user.id_estudiante) throw new HttpError(409, "Su cuenta no está vinculada a un estudiante");
  const { id_libro, nota } = solicitudSchema.parse(await req.json());
  const sb = admin();
  const libro = ok(await sb.from("libro").select("disponible").eq("id_libro", id_libro).maybeSingle());
  if (!libro) throw new HttpError(404, "El libro no existe");
  if (!libro.disponible) throw new HttpError(409, "El libro no está disponible");
  const row = ok(await sb.from("solicitud_prestamo")
    .insert({ id_estudiante: user.id_estudiante, id_libro, nota })
    .select("id_solicitud").single());
  return Response.json(row, { status: 201 });
});
