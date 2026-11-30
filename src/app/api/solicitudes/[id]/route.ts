import { route, requireRole, ok, intId } from "@/lib/api";
import { HttpError, isStaff } from "@/lib/auth";
import { solicitudAccionSchema } from "@/lib/schemas";
import { admin } from "@/lib/supabase/admin";

type Ctx = { params: Promise<{ id: string }> };

/** Body: { accion: "aprobar" | "rechazar" | "cancelar", nota? } */
export const PATCH = route(async (req: Request, { params }: Ctx) => {
  const user = await requireRole();
  const id = intId((await params).id);
  const { accion, nota } = solicitudAccionSchema.parse(await req.json());
  const sb = admin();

  if (accion === "aprobar") {
    if (!isStaff(user)) throw new HttpError(403, "Solo el personal puede aprobar");
    const id_prestamo = ok(await sb.rpc("aprobar_solicitud", { p_solicitud: id, p_user: user.id, p_nota: nota }));
    return { ok: true, id_prestamo };
  }

  const sol = ok(await sb.from("solicitud_prestamo").select("id_estudiante,estado").eq("id_solicitud", id).maybeSingle());
  if (!sol) throw new HttpError(404, "La solicitud no existe");
  if (sol.estado !== "pendiente") throw new HttpError(409, "La solicitud ya fue resuelta");

  if (accion === "rechazar" && !isStaff(user)) throw new HttpError(403, "Solo el personal puede rechazar");
  if (accion === "cancelar" && !isStaff(user) && sol.id_estudiante !== user.id_estudiante)
    throw new HttpError(403, "Solo puede cancelar sus propias solicitudes");

  ok(await sb.from("solicitud_prestamo").update({
    estado: accion === "rechazar" ? "rechazada" : "cancelada",
    fecha_resolucion: new Date().toISOString(),
    resuelto_por: user.id,
    ...(nota ? { nota } : {}),
  }).eq("id_solicitud", id).eq("estado", "pendiente"));
  return { ok: true };
});
