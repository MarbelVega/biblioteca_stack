# 1. Arquitectura y decisiones

## Visión general

```
Navegador ──(1) Continuar con Google──▶ Supabase Auth ──▶ Google
    ▲                                        │
    │ (2) redirect /auth/callback?code=…     ▼
    └──────────── Next.js en Vercel ◀── cookie de sesión (PKCE)
                       │
                       │ (3) service_role (solo servidor, valida rol antes)
                       ▼
               Supabase PostgreSQL (RLS activo, sin políticas públicas)
```

## Flujo de inicio de sesión

1. `LoginButton` llama a `supabase.auth.signInWithOAuth({provider:'google'})` (flujo PKCE).
2. Google autentica y devuelve a Supabase; Supabase redirige a `/auth/callback?code=…`.
3. `src/app/auth/callback/route.ts` intercambia el código por sesión (cookies httpOnly gestionadas por `@supabase/ssr`).
4. `provisionUser()` (`src/lib/provision.ts`):
   - valida el dominio (`ALLOWED_EMAIL_DOMAINS`, opcional),
   - crea/actualiza la fila en `app_user` (rol `lector`, o `admin` si el correo está en `BOOTSTRAP_ADMIN_EMAILS`),
   - vincula con `estudiante` por correo, o crea uno nuevo.
5. En cada petición, `middleware.ts` refresca la sesión y `getCurrentUser()` valida el JWT con `auth.getUser()` y lee el rol de `app_user`.

## Decisión clave: Supabase Auth en lugar de JWT propio

La versión anterior del proyecto usaba tablas `app_user` + `refresh_token` con JWT emitidos por la propia API. Aquí se usa **Supabase Auth** porque:

- Supabase ya implementa Google OAuth, PKCE, rotación y revocación de refresh tokens.
- Funciona sin servidor persistente (Vercel es serverless) y sin firmar JWT a mano.
- Menos superficie de ataque: no se guardan hashes de tokens ni secretos JWT propios.

`app_user` se conserva como **perfil con rol** (enlazado por `auth_user_id`). La tabla `refresh_token` del script 02 queda sin uso.

## Decisión clave: acceso a datos solo desde el servidor

- Todas las tablas tienen **RLS activado sin políticas**: las claves públicas (`anon`) no pueden leer ni escribir nada.
- El servidor usa la `service_role` key, **siempre después** de `requireRole()` / `requirePageUser()`.
- Las operaciones multi-tabla (`crear_prestamo`, `devolver_prestamo`, `aprobar_solicitud`) son **funciones SQL transaccionales** con bloqueo de fila (`for update`), por lo que dos bibliotecarios no pueden prestar el mismo libro a la vez.

Alternativa futura: políticas RLS por rol y consultas desde el cliente con la clave `anon`. Hoy se prefirió el modelo servidor-primero por simplicidad y control.

## Modelo de datos (resumen)

`carrera`, `tipo_usuario`, `estudiante`, `editorial`, `autor`, `categoria`, `libro`, `libro_autor`, `prestamo` (seed 01) · `app_user`, `refresh_token` (02) · `solicitud_prestamo` (03) · extensiones en 04: `app_user.auth_user_id`, `app_user.id_estudiante` y las tres funciones.

Ciclo de vida:

- **Solicitud:** `pendiente` → `aprobada` (crea el préstamo y marca el libro no disponible) | `rechazada` | `cancelada`.
- **Préstamo:** `prestado` → `devuelto` (libro vuelve a disponible). `vencido`/`perdido` se registran por SQL (ver roadmap).

## Roadmap sugerido

Marcado automático de vencidos (pg_cron o Vercel Cron), notificaciones por correo, límite de préstamos por lector, multas, importación CSV de libros, tipos de Supabase generados (`supabase gen types`).
