"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Catalogos, Libro } from "@/lib/types";

const empty = { titulo: "", anio: "", isbn: "", paginas: "", id_categoria: "", id_editorial: "", autores: [] as number[] };

export default function LibroManager({ libros, cat, canDelete }: { libros: Libro[]; cat: Catalogos; canDelete: boolean }) {
  const router = useRouter();
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof empty, v: unknown) => setForm((f) => ({ ...f, [k]: v }));
  const num = (v: string) => (v === "" ? null : Number(v));

  async function call(url: string, method: string, body?: unknown) {
    setBusy(true); setMsg({});
    const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    setBusy(false);
    if (!r.ok) { setMsg({ err: (await r.json().catch(() => ({}))).error ?? `Error ${r.status}` }); return false; }
    router.refresh();
    return true;
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      titulo: form.titulo, anio: num(form.anio), isbn: form.isbn, paginas: num(form.paginas),
      id_categoria: num(form.id_categoria), id_editorial: num(form.id_editorial), autores: form.autores,
    };
    const done = editId ? await call(`/api/libros/${editId}`, "PUT", payload) : await call("/api/libros", "POST", payload);
    if (done) { setMsg({ ok: editId ? "Libro actualizado" : "Libro creado" }); setForm(empty); setEditId(null); }
  }

  function edit(l: Libro) {
    setEditId(l.id_libro); setMsg({});
    setForm({
      titulo: l.titulo, anio: l.anio?.toString() ?? "", isbn: l.isbn ?? "", paginas: l.paginas?.toString() ?? "",
      id_categoria: l.id_categoria?.toString() ?? "", id_editorial: l.id_editorial?.toString() ?? "",
      autores: l.libro_autor.map((a) => a.autor.id_autor),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function quickAdd(tipo: "categorias" | "editoriales" | "autores") {
    const nombre = window.prompt(`Nombre de ${tipo === "categorias" ? "la categoría" : tipo === "editoriales" ? "la editorial" : "el autor"}`);
    if (nombre?.trim()) await call(`/api/catalogos/${tipo}`, "POST", { nombre });
  }

  return (
    <>
      <form className="panel" onSubmit={save}>
        <h2>{editId ? "Editar libro" : "Nuevo libro"}</h2>
        <div className="grid2">
          <label>Título<input required maxLength={200} value={form.titulo} onChange={(e) => set("titulo", e.target.value)} /></label>
          <label>ISBN<input maxLength={30} value={form.isbn} onChange={(e) => set("isbn", e.target.value)} /></label>
          <label>Año<input type="number" min={1000} max={2100} value={form.anio} onChange={(e) => set("anio", e.target.value)} /></label>
          <label>Páginas<input type="number" min={1} value={form.paginas} onChange={(e) => set("paginas", e.target.value)} /></label>
          <label>Categoría
            <select value={form.id_categoria} onChange={(e) => set("id_categoria", e.target.value)}>
              <option value="">Sin categoría</option>
              {cat.categorias.map((c) => <option key={c.id_categoria} value={c.id_categoria}>{c.nombre}</option>)}
            </select>
          </label>
          <label>Editorial
            <select value={form.id_editorial} onChange={(e) => set("id_editorial", e.target.value)}>
              <option value="">Sin editorial</option>
              {cat.editoriales.map((c) => <option key={c.id_editorial} value={c.id_editorial}>{c.nombre}</option>)}
            </select>
          </label>
          <label>Autores (Ctrl/Cmd para varios)
            <select multiple size={4} value={form.autores.map(String)}
              onChange={(e) => set("autores", Array.from(e.target.selectedOptions, (o) => Number(o.value)))}>
              {cat.autores.map((a) => <option key={a.id_autor} value={a.id_autor}>{a.nombre}</option>)}
            </select>
          </label>
        </div>
        <div className="act" style={{ marginTop: ".75rem" }}>
          <button disabled={busy}>{editId ? "Guardar cambios" : "Crear libro"}</button>
          {editId && <button type="button" className="ghost" onClick={() => { setEditId(null); setForm(empty); }}>Cancelar edición</button>}
          <button type="button" className="ghost" onClick={() => quickAdd("autores")}>Agregar autor</button>
          <button type="button" className="ghost" onClick={() => quickAdd("editoriales")}>Agregar editorial</button>
          <button type="button" className="ghost" onClick={() => quickAdd("categorias")}>Agregar categoría</button>
        </div>
        {msg.err && <p className="err" role="alert">{msg.err}</p>}
        {msg.ok && <p className="okmsg">{msg.ok}</p>}
      </form>

      <div className="scroll"><table>
        <thead><tr><th>Título</th><th>Autores</th><th>Categoría</th><th>Estado</th><th></th></tr></thead>
        <tbody>{libros.map((l) => (
          <tr key={l.id_libro}>
            <td>{l.titulo}<div className="meta">{l.isbn}</div></td>
            <td>{l.libro_autor.map((a) => a.autor.nombre).join(", ") || "—"}</td>
            <td>{l.categoria?.nombre ?? "—"}</td>
            <td><span className={`badge ${l.disponible ? "b-ok" : "b-warn"}`}>{l.disponible ? "Disponible" : "Prestado"}</span></td>
            <td><div className="act">
              <button className="ghost small" onClick={() => edit(l)}>Editar</button>
              {canDelete && (
                <button className="danger small" disabled={busy} onClick={() => {
                  if (window.confirm(`¿Eliminar "${l.titulo}"?`)) call(`/api/libros/${l.id_libro}`, "DELETE");
                }}>Eliminar</button>
              )}
            </div></td>
          </tr>))}
        </tbody></table></div>
    </>
  );
}
