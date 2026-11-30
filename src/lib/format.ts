export const fmtDate = (v: string | null) =>
  v ? new Date(v).toLocaleDateString("es-BO", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "—";

export const fmtDateTime = (v: string | null) =>
  v ? new Date(v).toLocaleString("es-BO", { dateStyle: "medium", timeStyle: "short", timeZone: "America/La_Paz" }) : "—";

const COLOR: Record<string, string> = {
  prestado: "b-warn", vencido: "b-bad", perdido: "b-bad", devuelto: "b-ok",
  pendiente: "b-warn", aprobada: "b-ok", rechazada: "b-bad", cancelada: "b-mute",
};
export const badgeClass = (estado: string) => `badge ${COLOR[estado] ?? "b-mute"}`;
