# 5. Seguridad

## Modelo de amenazas y controles

| Riesgo | Control |
|---|---|
| Lectura directa de la BD con la clave pública | RLS activado en todas las tablas **sin políticas** → `anon`/`authenticated` no acceden |
| Filtración de la `service_role` | Solo variable de servidor; `server-only` impide importarla desde el cliente; marcarla *Sensitive* en Vercel |
| Falsificación de sesión | `auth.getUser()` valida el JWT contra Supabase (no se confía en la cookie decodificada) |
| Escalada de privilegios | Rol leído de `app_user` en cada petición; endpoints con `requireRole`; el admin no puede degradarse a sí mismo |
| Cuentas ajenas a la institución | `ALLOWED_EMAIL_DOMAINS` valida en el callback |
| Condiciones de carrera (doble préstamo) | Funciones SQL con `for update` y restricción única de solicitud pendiente |
| Inyección SQL / filtros | supabase-js parametriza; el término de búsqueda se sanea; entradas validadas con zod |
| Open redirect en login | `next` solo admite rutas internas |
| Clickjacking / sniffing | Cabeceras `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` |
| Usuario dado de baja | `active=false` bloquea el acceso en la siguiente petición |

## Buenas prácticas de operación

- Rote la `service_role` si sospecha una filtración (Supabase → Settings → API) y actualice Vercel.
- Active protección de rama en `main` y revisión de PR.
- Use cuentas Google con verificación en dos pasos para administradores.
- Revise periódicamente **Administración → Usuarios** (roles y último acceso).
- Pendiente recomendado para producción: *rate limiting* (p. ej. Vercel Firewall o Upstash) y registro de auditoría de cambios de rol.

## Limitaciones conocidas

- La edición de libros reemplaza autores en dos pasos (no atómico). Si necesita atomicidad estricta, mueva la operación a una función SQL.
- No hay protección CSRF adicional más allá de cookies `SameSite=Lax` de Supabase y el uso de JSON en mutaciones; los formularios de logout usan POST.
