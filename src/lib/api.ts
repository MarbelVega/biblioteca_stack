import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { HttpError } from "./auth";

export { requireRole } from "./auth";

/** Desenvuelve {data,error} de supabase-js y lanza el error si lo hay. */
export function ok<T>(r: { data: T; error: { code?: string; message: string } | null }): NonNullable<T> {
  if (r.error) throw r.error;
  return r.data as NonNullable<T>;
}

export function intId(v: string): number {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) throw new HttpError(400, "ID inválido");
  return n;
}

/** Envuelve un handler: serializa el resultado y traduce errores a respuestas JSON. */
export function route<A extends unknown[]>(fn: (...a: A) => Promise<unknown>) {
  return async (...a: A): Promise<Response> => {
    try {
      const r = await fn(...a);
      return r instanceof Response ? r : NextResponse.json(r ?? { ok: true });
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
      if (e instanceof ZodError) {
        const msg = e.issues.map((i) => `${i.path.join(".") || "cuerpo"}: ${i.message}`).join("; ");
        return NextResponse.json({ error: msg }, { status: 400 });
      }
      const err = e as { code?: string; message?: string };
      if (err?.code === "P0001") return NextResponse.json({ error: err.message }, { status: 409 });
      if (err?.code === "P0002") return NextResponse.json({ error: err.message }, { status: 404 });
      if (err?.code === "23505") return NextResponse.json({ error: "Registro duplicado" }, { status: 409 });
      if (err?.code === "23503")
        return NextResponse.json({ error: "Tiene registros asociados o una referencia inválida" }, { status: 409 });
      console.error("[api]", e);
      return NextResponse.json({ error: "Error interno" }, { status: 500 });
    }
  };
}
