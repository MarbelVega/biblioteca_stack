import Link from "next/link";
import { requirePageUser } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser("admin", "bibliotecario");
  return (
    <>
      <nav className="subnav" aria-label="Administración">
        <Link href="/admin">Resumen</Link>
        <Link href="/admin/solicitudes">Solicitudes</Link>
        <Link href="/admin/prestamos">Préstamos</Link>
        <Link href="/admin/libros">Libros</Link>
        {user.role === "admin" && <Link href="/admin/usuarios">Usuarios</Link>}
      </nav>
      {children}
    </>
  );
}
