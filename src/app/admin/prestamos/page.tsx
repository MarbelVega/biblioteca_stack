import ActionButton from "@/components/ActionButton";
import NuevoPrestamo from "@/components/NuevoPrestamo";
import { badgeClass, fmtDate } from "@/lib/format";
import { PRESTAMO_SELECT } from "@/lib/libros";
import { admin } from "@/lib/supabase/admin";

export const metadata = { title: "Préstamos" };
export const dynamic = "force-dynamic";

type Pre = {
  id_prestamo: number; estado: string; fecha_prestamo: string; fecha_devolucion: string | null;
  libro: { titulo: string }; estudiante: { nombre: string; apellido: string };
};

export default async function Prestamos() {
  const sb = admin();
  const [p, e, l] = await Promise.all([
    sb.from("prestamo").select(PRESTAMO_SELECT).order("id_prestamo", { ascending: false }).limit(200),
    sb.from("estudiante").select("id_estudiante,nombre,apellido").eq("activo", true).order("apellido"),
    sb.from("libro").select("id_libro,titulo").eq("disponible", true).order("titulo"),
  ]);
  const rows = (p.data ?? []) as unknown as Pre[];
  return (
    <>
      <h1>Préstamos</h1>
      <NuevoPrestamo estudiantes={e.data ?? []} libros={l.data ?? []} />
      <div className="scroll"><table>
        <thead><tr><th>#</th><th>Lector</th><th>Libro</th><th>Retiro</th><th>Devolución</th><th>Estado</th><th></th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id_prestamo}>
            <td>{r.id_prestamo}</td><td>{r.estudiante.nombre} {r.estudiante.apellido}</td><td>{r.libro.titulo}</td>
            <td>{fmtDate(r.fecha_prestamo)}</td><td>{fmtDate(r.fecha_devolucion)}</td>
            <td><span className={badgeClass(r.estado)}>{r.estado}</span></td>
            <td>{(r.estado === "prestado" || r.estado === "vencido") && (
              <ActionButton url={`/api/prestamos/${r.id_prestamo}/devolver`} label="Registrar devolución" variant="ghost" small />
            )}</td>
          </tr>))}
        </tbody></table></div>
    </>
  );
}
