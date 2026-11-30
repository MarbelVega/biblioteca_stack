# 2. Configurar Supabase y Google SSO

## 2.1 Crear el proyecto y la base de datos

1. En <https://supabase.com> cree un proyecto y guarde la contraseña de la base.
2. Abra **SQL Editor** y ejecute, **en este orden**, el contenido de:
   1. `db/01_seed_biblioteca_ureal.sql` (esquema + datos de prueba; borra y recrea las tablas)
   2. `db/02_auth.sql`
   3. `db/03_solicitudes.sql`
   4. `db/04_supabase_auth_rls.sql` (vínculo con Supabase Auth, RLS y funciones)
3. Compruebe en **Table Editor** que existen `libro`, `app_user`, `solicitud_prestamo`, y que RLS aparece activo.

> Si vuelve a ejecutar el seed (01) para resetear datos, ejecute antes `drop table if exists solicitud_prestamo;` y después vuelva a correr **03 y 04**. El seed no toca `app_user`, así que los usuarios se conservan (se pierde solo la FK `id_estudiante`, que 04 recrea).

## 2.2 Obtener las claves

**Project Settings → API**:

| Variable | Dónde está | Exposición |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | Pública |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` / publishable key | Pública |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role` / secret key | **Secreta, solo servidor** |

## 2.3 Crear el cliente OAuth en Google

1. <https://console.cloud.google.com> → proyecto nuevo (o existente) → **APIs y servicios → Pantalla de consentimiento OAuth**.
   - Tipo *Externo* (o *Interno* si usa Google Workspace institucional). Complete nombre, correo de soporte y dominios.
   - Alcances: `openid`, `email`, `profile` (los básicos; no requieren verificación).
2. **Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web**.
   - **Orígenes autorizados de JavaScript:** no es necesario para este flujo.
   - **URI de redireccionamiento autorizados:** `https://<PROJECT-REF>.supabase.co/auth/v1/callback`
     (el valor exacto aparece en Supabase → Authentication → Providers → Google → *Callback URL*).
3. Copie **Client ID** y **Client secret**.

## 2.4 Activar Google en Supabase

**Authentication → Providers → Google**: active, pegue Client ID y Secret, guarde.

**Authentication → URL Configuration**:

- **Site URL:** su URL de producción, p. ej. `https://biblioteca-ureal.vercel.app`
- **Redirect URLs** (una por línea):
  ```
  http://localhost:3000/auth/callback
  https://biblioteca-ureal.vercel.app/auth/callback
  https://*-<su-equipo-o-usuario>.vercel.app/auth/callback
  ```
  La última cubre las vistas previas de Vercel (cada PR tiene una URL propia).

## 2.5 Primer administrador

Ponga su correo de Google en `BOOTSTRAP_ADMIN_EMAILS`. Al iniciar sesión por primera vez (o en el siguiente login) su rol será `admin`. Desde **Administración → Usuarios** podrá promover a otros.

## 2.6 Restringir por dominio (opcional)

`ALLOWED_EMAIL_DOMAINS=ureal.edu` rechaza cuentas fuera de ese dominio (se cierra la sesión recién creada y se muestra un aviso). Admite varios, separados por coma. Vacío = cualquier cuenta Google.
