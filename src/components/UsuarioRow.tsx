"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Role } from "@/lib/types";

type U = { id: string; email: string; name: string | null; role: Role; active: boolean; last_login_at: string | null };

export default function UsuarioRow({ u, isSelf, last }: { u: U; isSelf: boolean; last: string }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function patch(body: { role?: Role; active?: boolean }) {
    setBusy(true); setErr("");
    const r = await fetch(`/api/usuarios/${u.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setBusy(false);
    if (!r.ok) setErr((await r.json().catch(() => ({}))).error ?? "Error");
    else router.refresh();
  }

  return (
    <tr>
      <td>{u.name ?? "—"}<div className="meta">{u.email}</div></td>
      <td>
        <select value={u.role} disabled={busy || isSelf} aria-label={`Rol de ${u.email}`} onChange={(e) => patch({ role: e.target.value as Role })}>
          <option value="lector">lector</option>
          <option value="bibliotecario">bibliotecario</option>
          <option value="admin">admin</option>
        </select>
        {err && <div className="err" role="alert">{err}</div>}
      </td>
      <td>{last}</td>
      <td>
        <button className={`small ${u.active ? "danger" : "ghost"}`} disabled={busy || isSelf} onClick={() => patch({ active: !u.active })}>
          {u.active ? "Desactivar" : "Activar"}
        </button>
      </td>
    </tr>
  );
}
