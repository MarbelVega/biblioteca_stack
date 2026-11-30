import Link from "next/link";
import ActionButton from "@/components/ActionButton";
import { requirePageUser } from "@/lib/auth";
import { getCatalogos, listLibros } from "@/lib/libros";

export const metadata = { title: "Catálogo" };

type SP = { q?: string; categoria?: string; disponible?: string; page?: string };

export default async function Catalogo({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePageUser();
  const sp = await searchParams;
  const [res, cat] = await Promise.all([
    listLibros({
      q: sp.q, categoria: sp.categoria ? Number(sp.categoria) : undefined,
      soloDisponibles: sp.disponible === "1", page: Number(sp.page) || 1,
    }),
    getCatalogos(),
  ]);
  const link = (page: number) => {
    const p = new URLSearchParams();
    if (sp.q) p.set("q", sp.q);
    if (sp.categoria) p.set("categoria", sp.categoria);
    if (sp.disponible) p.set("disponible", sp.disponible);
    p.set("page", String(page));
    return `/catalogo?${p}`;
  };

  return (
    <>
      <h1>Catálogo</h1>
      <p className="sub">{res.total} {res.total === 1 ? "libro" : "libros"} encontrados</p>
      <form className="row" method="get">
        <label>Título o ISBN<input name="q" defaultValue={sp.q} /></label>
        <label>Categoría
          <select name="categoria" defaultValue={sp.categoria ?? ""}>
            <option value="">Todas</option>
            {cat.categorias.map((c) => <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>)}
          </select>
        </label>
        <label style={{ gridAutoFlow: "column", alignItems: "center" }}>
          <input type="checkbox" name="disponible" value="1" defaultChecked={sp.disponible === "1"} /> Solo disponibles
        </label>
        <button>Buscar</button>
      </form>

      {res.items.length === 0 ? (
        <p className="empty">No hay libros con esos criterios. Pruebe con otra palabra o quite los filtros.</p>
      ) : (
        <ul className="list">
          {res.items.map((l) => (
            <li key={l.id_libro} className="ficha">
              <div>
                <h3>{l.titulo}</h3>
                <div className="meta">
                  {l.libro_autor.map((a) => a.autor.nombre).join(", ") || "Autor no registrado"}
                  {" · "}{l.categoria?.nombre ?? "Sin categoría"}{l.anio ? ` · ${l.anio}` : ""}
                  {l.editorial ? ` · ${l.editorial.nombre}` : ""}
                </div>
              </div>
              <div className="act">
                <span className={`badge ${l.disponible ? "b-ok" : "b-warn"}`}>{l.disponible ? "Disponible" : "Prestado"}</span>
                {l.disponible && (
                  <ActionButton url="/api/solicitudes" body={{ id_libro: l.id_libro }} label="Solicitar" doneLabel="Solicitud enviada" small />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {res.pages > 1 && (
        <nav className="pager" aria-label="Paginación">
          {res.page > 1 && <Link href={link(res.page - 1)}>Anterior</Link>}
          <span>Página {res.page} de {res.pages}</span>
          {res.page < res.pages && <Link href={link(res.page + 1)}>Siguiente</Link>}
        </nav>
      )}
    </>
  );
}
