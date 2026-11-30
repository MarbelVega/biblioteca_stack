# Biblioteca UREAL

Sistema web de biblioteca universitaria: catálogo, solicitudes de préstamo del lector, y administración (libros, préstamos, devoluciones, usuarios y roles).

- **Frontend + API:** Next.js 15 (App Router, TypeScript) en **Vercel**
- **Base de datos:** **Supabase** (PostgreSQL) con la base semilla `biblioteca_ureal` (SIS102-4)
- **Autenticación:** **Google SSO** vía Supabase Auth; autorización por roles propios (`admin`, `bibliotecario`, `lector`)
- **Despliegue:** GitHub → Vercel automático (producción en `main`, vista previa en cada Pull Request)

## Funcionalidad

| Rol | Puede |
|---|---|
| `lector` | Buscar en el catálogo, solicitar libros, cancelar sus solicitudes, ver sus préstamos |
| `bibliotecario` | Todo lo anterior + aprobar/rechazar solicitudes, registrar préstamos y devoluciones, crear/editar libros, autores, editoriales y categorías |
| `admin` | Todo lo anterior + eliminar libros, gestionar usuarios (rol y activación) |

Las cuentas nuevas entran como `lector`. Los correos de `BOOTSTRAP_ADMIN_EMAILS` entran como `admin` en su primer login.

## Inicio rápido (local)

```bash
git clone <su-repo> && cd biblioteca-ureal
npm install
cp .env.example .env.local      # complete las 3 claves de Supabase y su correo admin
npm run dev                     # http://localhost:3000
```

Antes de ejecutar necesita: (1) crear las tablas en Supabase y (2) configurar Google. Ambos pasos están en [`docs/02-supabase-google.md`](docs/02-supabase-google.md).

## Estructura

```
db/                       Scripts SQL (ejecutar en orden 01 → 04)
src/middleware.ts         Refresca sesión y protege páginas
src/lib/                  auth, API helpers, esquemas zod, acceso a datos
src/app/api/              API REST (ver docs/04-api.md)
src/app/auth/             callback de Google y cierre de sesión
src/app/catalogo, mis-solicitudes   Vista del lector
src/app/admin/            Panel del personal
.github/workflows/ci.yml  Typecheck + build en cada push/PR
docs/                     Documentación detallada
```

## Documentación

1. [Arquitectura y decisiones](docs/01-arquitectura.md)
2. [Configurar Supabase y Google SSO](docs/02-supabase-google.md)
3. [Despliegue GitHub → Vercel](docs/03-despliegue.md)
4. [Referencia de la API](docs/04-api.md)
5. [Seguridad](docs/05-seguridad.md)
6. [Operación y solución de problemas](docs/06-operacion.md)
