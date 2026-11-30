import UsuarioRow from "@/components/UsuarioRow";
import { requirePageUser } from "@/lib/auth";
import { fmtDateTime } from "@/lib/format";
import { admin } from "@/lib/supabase/admin";
import type { Role } from "@/lib/types";

export const metadata = { title: "Usuarios" };
export const dynamic = "force-dynamic";

export default async function Usuarios() {
  const me = await requirePageUser("admin");
  const { data } = await admin().from("app_user")
    .select("id,email,name,role,active,last_login_at").order("created_at", { ascending: false });
  const users = (data ?? []) as { id: string; email: string; name: string | null; role: Role; active: boolean; last_login_at: string | null }[];
  return (
    <>
      <h1>Usuarios</h1>
      <p className="sub">Las cuentas nuevas entran como lector. Aquí asigna el rol de bibliotecario o administrador.</p>
      <div className="scroll"><table>
        <thead><tr><th>Usuario</th><th>Rol</th><th>Último acceso</th><th></th></tr></thead>
        <tbody>{users.map((u) => <UsuarioRow key={u.id} u={u} isSelf={u.id === me.id} last={fmtDateTime(u.last_login_at)} />)}</tbody>
      </table></div>
    </>
  );
}
