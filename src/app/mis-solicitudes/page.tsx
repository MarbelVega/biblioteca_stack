import ActionButton from "@/components/ActionButton";
import { requirePageUser } from "@/lib/auth";
import { badgeClass, fmtDate, fmtDateTime } from "@/lib/format";
import { PRESTAMO_SELECT, SOLICITUD_SELECT } from "@/lib/libros";
import { admin } from "@/lib/supabase/admin";

export const metadata = { title: "Mis solicitudes" };

type Sol = { id_solicitud: number; estado: string; nota: string | null; fecha_solicitud: string; libro: { titulo: string } };
type Pre = { id_prestamo: number; estado: string; fecha_prestamo: string; fecha_devolucion: string | null; libro: { titulo: string } };

export default async function MisSolicitudes() {
  const user = await requirePageUser();
  const id = user.id_estudiante ?? -1;
  const sb = admin();
  const [s, p] = await Promise.all([
    sb.from("solicitud_prestamo").select(SOLICITUD_SELECT).eq("id_estudiante", id).order("fecha_solicitud", { ascending: false }),
    sb.from("prestamo").select(PRESTAMO_SELECT).eq("id_estudiante", id).order("id_prestamo", { ascending: false }),
  ]);
  const sols = (s.data ?? []) as unknown as Sol[];
  const pres = (p.data ?? []) as unknown as Pre[];

  return (
    <>
      <h1>Mis solicitudes</h1>
      <h2>Solicitudes</h2>
      {sols.length === 0 ? <p className="empty">Aún no ha solicitado libros. Búsquelos en el catálogo.</p> : (
        <div className="scroll"><table>
          <thead><tr><th>Libro</th><th>Fecha</th><th>Estado</th><th></th></tr></thead>
          <tbody>{sols.map((x) => (
            <tr key={x.id_solicitud}>
              <td>{x.libro.titulo}</td><td>{fmtDateTime(x.fecha_solicitud)}</td>
              <td><span className={badgeClass(x.estado)}>{x.estado}</span></td>
              <td>{x.estado === "pendiente" && (
                <ActionButton url={`/api/solicitudes/${x.id_solicitud}`} method="PATCH" body={{ accion: "cancelar" }} label="Cancelar" variant="danger" small />
              )}</td>
            </tr>))}
          </tbody></table></div>
      )}
      <h2 style={{ marginTop: "2rem" }}>Préstamos</h2>
      {pres.length === 0 ? <p className="empty">No tiene préstamos registrados.</p> : (
        <div className="scroll"><table>
          <thead><tr><th>Libro</th><th>Retiro</th><th>Devolución</th><th>Estado</th></tr></thead>
          <tbody>{pres.map((x) => (
            <tr key={x.id_prestamo}>
              <td>{x.libro.titulo}</td><td>{fmtDate(x.fecha_prestamo)}</td><td>{fmtDate(x.fecha_devolucion)}</td>
              <td><span className={badgeClass(x.estado)}>{x.estado}</span></td>
            </tr>))}
          </tbody></table></div>
      )}
    </>
  );
}
