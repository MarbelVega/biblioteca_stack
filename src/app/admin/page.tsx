import Link from "next/link";
import { admin } from "@/lib/supabase/admin";

export const metadata = { title: "Resumen" };
export const dynamic = "force-dynamic";

export default async function Resumen() {
  const sb = admin();
  const count = async (t: string, f?: (q: any) => any) => {
    const q = sb.from(t).select("*", { count: "exact", head: true });
    const { count: c } = await (f ? f(q) : q);
    return c ?? 0;
  };
  const [libros, disp, activos, vencidos, pend, usuarios] = await Promise.all([
    count("libro"),
    count("libro", (q) => q.eq("disponible", true)),
    count("prestamo", (q) => q.in("estado", ["prestado", "vencido"])),
    count("prestamo", (q) => q.eq("estado", "vencido")),
    count("solicitud_prestamo", (q) => q.eq("estado", "pendiente")),
    count("app_user"),
  ]);
  const items: [string, number][] = [
    ["Libros", libros], ["Disponibles", disp], ["Préstamos activos", activos],
    ["Vencidos", vencidos], ["Solicitudes pendientes", pend], ["Usuarios", usuarios],
  ];
  return (
    <>
      <h1>Resumen</h1>
      <dl className="stats">
        {items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {pend > 0 && <p><Link href="/admin/solicitudes">Hay {pend} {pend === 1 ? "solicitud pendiente" : "solicitudes pendientes"} por resolver</Link></p>}
    </>
  );
}
