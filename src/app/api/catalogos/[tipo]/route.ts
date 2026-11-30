import { route, requireRole, ok } from "@/lib/api";
import { HttpError } from "@/lib/auth";
import { catalogoSchema } from "@/lib/schemas";
import { admin } from "@/lib/supabase/admin";

const TABLAS = {
  categorias: { tabla: "categoria", pais: false },
  editoriales: { tabla: "editorial", pais: true },
  autores: { tabla: "autor", pais: true },
} as const;

/** Alta rápida de categoría / editorial / autor. Body: { nombre, pais? } */
export const POST = route(async (req: Request, { params }: { params: Promise<{ tipo: string }> }) => {
  await requireRole("admin", "bibliotecario");
  const cfg = TABLAS[(await params).tipo as keyof typeof TABLAS];
  if (!cfg) throw new HttpError(404, "Catálogo desconocido");
  const { nombre, pais } = catalogoSchema.parse(await req.json());
  ok(await admin().from(cfg.tabla).insert(cfg.pais ? { nombre, pais } : { nombre }));
  return Response.json({ ok: true }, { status: 201 });
});
