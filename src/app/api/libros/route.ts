import { route, requireRole, ok } from "@/lib/api";
import { listLibros } from "@/lib/libros";
import { libroSchema } from "@/lib/schemas";
import { admin } from "@/lib/supabase/admin";

export const GET = route(async (req: Request) => {
  await requireRole();
  const sp = new URL(req.url).searchParams;
  return listLibros({
    q: sp.get("q") ?? undefined,
    categoria: sp.get("categoria") ? Number(sp.get("categoria")) : undefined,
    soloDisponibles: sp.get("disponible") === "true",
    page: Number(sp.get("page") ?? 1) || 1,
  });
});

export const POST = route(async (req: Request) => {
  await requireRole("admin", "bibliotecario");
  const { autores, ...libro } = libroSchema.parse(await req.json());
  const sb = admin();
  const row = ok(await sb.from("libro").insert(libro).select("id_libro").single());
  if (autores.length) {
    ok(await sb.from("libro_autor").insert(autores.map((id_autor) => ({ id_libro: row.id_libro, id_autor }))));
  }
  return Response.json({ id_libro: row.id_libro }, { status: 201 });
});
