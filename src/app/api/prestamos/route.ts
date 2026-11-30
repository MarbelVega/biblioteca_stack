import { route, requireRole, ok } from "@/lib/api";
import { isStaff } from "@/lib/auth";
import { PRESTAMO_SELECT } from "@/lib/libros";
import { prestamoSchema } from "@/lib/schemas";
import { admin } from "@/lib/supabase/admin";

export const GET = route(async (req: Request) => {
  const user = await requireRole();
  const estado = new URL(req.url).searchParams.get("estado");
  let q = admin().from("prestamo").select(PRESTAMO_SELECT).order("id_prestamo", { ascending: false }).limit(200);
  if (!isStaff(user)) q = q.eq("id_estudiante", user.id_estudiante ?? -1);
  if (estado) q = q.eq("estado", estado);
  return ok(await q);
});

export const POST = route(async (req: Request) => {
  await requireRole("admin", "bibliotecario");
  const { id_estudiante, id_libro } = prestamoSchema.parse(await req.json());
  const id_prestamo = ok(await admin().rpc("crear_prestamo", { p_estudiante: id_estudiante, p_libro: id_libro }));
  return Response.json({ id_prestamo }, { status: 201 });
});
