import { route, requireRole, ok, intId } from "@/lib/api";
import { libroSchema } from "@/lib/schemas";
import { admin } from "@/lib/supabase/admin";

type Ctx = { params: Promise<{ id: string }> };

export const GET = route(async (_req: Request, { params }: Ctx) => {
  await requireRole();
  const id = intId((await params).id);
  return ok(await admin().from("libro")
    .select("*,categoria(nombre),editorial(nombre),libro_autor(autor(id_autor,nombre))")
    .eq("id_libro", id).single());
});

export const PUT = route(async (req: Request, { params }: Ctx) => {
  await requireRole("admin", "bibliotecario");
  const id = intId((await params).id);
  const { autores, ...libro } = libroSchema.parse(await req.json());
  const sb = admin();
  ok(await sb.from("libro").update(libro).eq("id_libro", id));
  ok(await sb.from("libro_autor").delete().eq("id_libro", id));
  if (autores.length) {
    ok(await sb.from("libro_autor").insert(autores.map((id_autor) => ({ id_libro: id, id_autor }))));
  }
  return { ok: true };
});

export const DELETE = route(async (_req: Request, { params }: Ctx) => {
  await requireRole("admin");
  const id = intId((await params).id);
  ok(await admin().from("libro").delete().eq("id_libro", id));
  return { ok: true };
});
