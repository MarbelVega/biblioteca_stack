import LibroManager from "@/components/LibroManager";
import { requirePageUser } from "@/lib/auth";
import { getCatalogos, listLibros } from "@/lib/libros";
import Link from "next/link";

export const metadata = { title: "Libros" };
export const dynamic = "force-dynamic";

export default async function LibrosAdmin({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await requirePageUser("admin", "bibliotecario");
  const page = Number((await searchParams).page) || 1;
  const [res, cat] = await Promise.all([listLibros({ page }), getCatalogos()]);
  return (
    <>
      <h1>Libros</h1>
      <LibroManager libros={res.items} cat={cat} canDelete={user.role === "admin"} />
      {res.pages > 1 && (
        <nav className="pager" aria-label="Paginación">
          {res.page > 1 && <Link href={`/admin/libros?page=${res.page - 1}`}>Anterior</Link>}
          <span>Página {res.page} de {res.pages}</span>
          {res.page < res.pages && <Link href={`/admin/libros?page=${res.page + 1}`}>Siguiente</Link>}
        </nav>
      )}
    </>
  );
}
