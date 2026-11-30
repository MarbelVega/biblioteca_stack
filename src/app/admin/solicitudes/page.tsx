import ActionButton from "@/components/ActionButton";
import { badgeClass, fmtDateTime } from "@/lib/format";
import { SOLICITUD_SELECT } from "@/lib/libros";
import { admin } from "@/lib/supabase/admin";

export const metadata = { title: "Solicitudes" };
export const dynamic = "force-dynamic";

type Sol = {
  id_solicitud: number; estado: string; nota: string | null; fecha_solicitud: string;
  libro: { titulo: string; disponible: boolean };
  estudiante: { nombre: string; apellido: string; email: string };
};

export default async function Solicitudes() {
  const { data } = await admin().from("solicitud_prestamo").select(SOLICITUD_SELECT)
    .order("fecha_solicitud", { ascending: false }).limit(200);
  const all = (data ?? []) as unknown as Sol[];
  const pend = all.filter((s) => s.estado === "pendiente");
  const resto = all.filter((s) => s.estado !== "pendiente");

  return (
    <>
      <h1>Solicitudes</h1>
      <h2>Pendientes ({pend.length})</h2>
      {pend.length === 0 ? <p className="empty">No hay solicitudes pendientes.</p> : (
        <div className="scroll"><table>
          <thead><tr><th>Lector</th><th>Libro</th><th>Fecha</th><th></th></tr></thead>
          <tbody>{pend.map((s) => (
            <tr key={s.id_solicitud}>
              <td>{s.estudiante.nombre} {s.estudiante.apellido}<div className="meta">{s.estudiante.email}</div></td>
              <td>{s.libro.titulo}{!s.libro.disponible && <div className="err">No disponible: apruebe cuando se devuelva</div>}</td>
              <td>{fmtDateTime(s.fecha_solicitud)}</td>
              <td><div className="act">
                <ActionButton url={`/api/solicitudes/${s.id_solicitud}`} method="PATCH" body={{ accion: "aprobar" }} label="Aprobar" small />
                <ActionButton url={`/api/solicitudes/${s.id_solicitud}`} method="PATCH" body={{ accion: "rechazar" }} label="Rechazar" variant="danger" confirmMsg="¿Rechazar esta solicitud?" small />
              </div></td>
            </tr>))}
          </tbody></table></div>
      )}
      <h2 style={{ marginTop: "2rem" }}>Historial</h2>
      <div className="scroll"><table>
        <thead><tr><th>Lector</th><th>Libro</th><th>Fecha</th><th>Estado</th></tr></thead>
        <tbody>{resto.map((s) => (
          <tr key={s.id_solicitud}>
            <td>{s.estudiante.nombre} {s.estudiante.apellido}</td><td>{s.libro.titulo}</td>
            <td>{fmtDateTime(s.fecha_solicitud)}</td><td><span className={badgeClass(s.estado)}>{s.estado}</span></td>
          </tr>))}
        </tbody></table></div>
    </>
  );
}
