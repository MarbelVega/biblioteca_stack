"use client";
import { useState } from "react";
import ActionButton from "./ActionButton";

type Props = {
  estudiantes: { id_estudiante: number; nombre: string; apellido: string }[];
  libros: { id_libro: number; titulo: string }[];
};

export default function NuevoPrestamo({ estudiantes, libros }: Props) {
  const [est, setEst] = useState(estudiantes[0]?.id_estudiante ?? 0);
  const [lib, setLib] = useState(libros[0]?.id_libro ?? 0);
  if (!libros.length) return <p className="empty">No hay libros disponibles para prestar.</p>;
  return (
    <div className="row panel">
      <label>Lector
        <select value={est} onChange={(e) => setEst(Number(e.target.value))}>
          {estudiantes.map((s) => <option key={s.id_estudiante} value={s.id_estudiante}>{s.nombre} {s.apellido}</option>)}
        </select>
      </label>
      <label>Libro disponible
        <select value={lib} onChange={(e) => setLib(Number(e.target.value))}>
          {libros.map((l) => <option key={l.id_libro} value={l.id_libro}>{l.titulo}</option>)}
        </select>
      </label>
      <ActionButton url="/api/prestamos" body={{ id_estudiante: est, id_libro: lib }} label="Registrar préstamo" />
    </div>
  );
}
