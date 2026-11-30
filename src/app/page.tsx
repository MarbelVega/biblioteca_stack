import { redirect } from "next/navigation";
import LoginButton from "@/components/LoginButton";
import { getCurrentUser } from "@/lib/auth";

const ERRORES: Record<string, string> = {
  dominio_no_permitido: "Esa cuenta no pertenece a un dominio autorizado. Use su correo institucional.",
  usuario_inactivo: "Su usuario está desactivado. Contacte a la biblioteca.",
  sin_correo: "Google no entregó un correo para esta cuenta.",
  sin_codigo: "El inicio de sesión no se completó. Intente de nuevo.",
  sesion_invalida: "No pudimos validar su sesión. Intente de nuevo.",
  error_interno: "Ocurrió un error al crear su perfil. Intente de nuevo en unos minutos.",
};

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getCurrentUser()) redirect("/catalogo");
  const { error } = await searchParams;
  return (
    <section className="hero">
      <div>
        <h1>Busque, solicite y retire sus libros sin hacer fila</h1>
        <p className="sub">Ingrese con su cuenta de Google, encuentre el libro en el catálogo y envíe la solicitud. El bibliotecario la aprueba y usted lo retira.</p>
        {error && <p className="err" role="alert">{ERRORES[error] ?? "No se pudo iniciar sesión."}</p>}
        <LoginButton />
      </div>
      <div className="card" aria-hidden="true">
        <strong>Biblioteca UREAL</strong>
        <hr />
        <div>Fundamentos de Bases de Datos</div>
        <div className="meta">Silberschatz · Elmasri</div>
        <hr />
        <div className="meta">Categoría: Bases de Datos</div>
        <div className="meta">Estado: disponible</div>
      </div>
    </section>
  );
}
