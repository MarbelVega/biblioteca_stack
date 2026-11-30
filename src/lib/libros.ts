import "server-only";
import { admin } from "./supabase/admin";
import type { Catalogos, Libro } from "./types";

export const PAGE_SIZE = 20;

const SELECT =
  "id_libro,titulo,anio,isbn,paginas,disponible,id_categoria,id_editorial," +
  "categoria(nombre),editorial(nombre),libro_autor(autor(id_autor,nombre))";

export async function listLibros(o: {
  q?: string; categoria?: number; soloDisponibles?: boolean; page?: number;
}) {
  const page = Math.max(1, o.page ?? 1);
  let query = admin()
    .from("libro")
    .select(SELECT, { count: "exact" })
    .order("titulo")
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  const term = (o.q ?? "").replace(/[,()%*\\]/g, " ").trim();
  if (term) query = query.or(`titulo.ilike.%${term}%,isbn.ilike.%${term}%`);
  if (o.categoria) query = query.eq("id_categoria", o.categoria);
  if (o.soloDisponibles) query = query.eq("disponible", true);
  const { data, error, count } = await query;
  if (error) throw error;
  const total = count ?? 0;
  return {
    items: (data ?? []) as unknown as Libro[],
    total,
    page,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function getCatalogos(): Promise<Catalogos> {
  const sb = admin();
  const [c, e, a] = await Promise.all([
    sb.from("categoria").select("id_categoria,nombre").order("nombre"),
    sb.from("editorial").select("id_editorial,nombre").order("nombre"),
    sb.from("autor").select("id_autor,nombre").order("nombre"),
  ]);
  if (c.error) throw c.error;
  if (e.error) throw e.error;
  if (a.error) throw a.error;
  return { categorias: c.data, editoriales: e.data, autores: a.data };
}

export const SOLICITUD_SELECT =
  "id_solicitud,estado,nota,fecha_solicitud,fecha_resolucion,id_prestamo," +
  "libro(id_libro,titulo,disponible),estudiante(id_estudiante,nombre,apellido,email)";

export const PRESTAMO_SELECT =
  "id_prestamo,estado,fecha_prestamo,fecha_devolucion," +
  "libro(id_libro,titulo),estudiante(id_estudiante,nombre,apellido,email)";
