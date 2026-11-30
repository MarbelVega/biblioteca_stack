# 6. Operación y solución de problemas

## Comandos

```bash
npm run dev         # desarrollo
npm run typecheck   # verificación de tipos
npm run build       # compilación de producción
```

## Problemas frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| `redirect_uri_mismatch` de Google | La URI en Google no coincide | Debe ser exactamente `https://<ref>.supabase.co/auth/v1/callback` |
| Tras el login vuelve a `/` sin sesión | Redirect URL no permitida en Supabase | Agregue `/auth/callback` de ese dominio en URL Configuration |
| Funciona en producción pero no en la vista previa | Falta el comodín de previews | Agregue `https://*-<equipo>.vercel.app/auth/callback` |
| "Error al crear su perfil" | Falta ejecutar 02/03/04 o las claves son incorrectas | Revise el SQL y los logs de Vercel (Functions) |
| 500 en `/api/...` con `permission denied` | `SUPABASE_SERVICE_ROLE_KEY` es la clave anon | Use la `service_role` |
| `Could not find a relationship` | Se reinició el seed y se perdieron FKs | Reejecute 03 y 04 |
| Mi usuario no es admin | Correo distinto en `BOOTSTRAP_ADMIN_EMAILS` o variable no aplicada | Corrija y haga **Redeploy**; cierre sesión y vuelva a entrar |
| Lector sin solicitudes ("no vinculada") | `app_user.id_estudiante` vacío | Cierre sesión e ingrese de nuevo (se vincula por correo) |

## Marcar préstamos vencidos (manual)

```sql
update prestamo set estado = 'vencido'
 where estado = 'prestado' and fecha_prestamo < current_date - 14;
```
Automatícelo con `pg_cron` (Supabase → Database → Extensions) o un Vercel Cron.

## Resetear datos de prueba

```sql
drop table if exists solicitud_prestamo;
-- ejecutar 01, luego 03 y 04
```

## Respaldos

Supabase realiza copias automáticas según el plan; para exportaciones manuales use `pg_dump` con la cadena de conexión de Settings → Database.
