# 4. Referencia de la API

Base: `/api`. Autenticación: la cookie de sesión de Supabase (la misma del navegador). Respuestas JSON; errores con forma `{ "error": "mensaje" }`.

| Código | Significado |
|---|---|
| 400 | Cuerpo/ID inválido (detalle zod en `error`) |
| 401 | Sin sesión |
| 403 | Rol insuficiente |
| 404 | No existe |
| 409 | Conflicto de negocio (duplicado, libro no disponible, ya resuelta, referencias) |
| 500 | Error interno (detalle solo en logs) |

## Endpoints

| Método y ruta | Rol | Descripción |
|---|---|---|
| `GET /api/health` | público | Estado del servicio |
| `GET /api/libros?q=&categoria=&disponible=true&page=` | cualquiera | Lista paginada (20 por página) → `{items,total,page,pages}` |
| `POST /api/libros` | admin, bibliotecario | Crea libro. Body: `{titulo, anio?, isbn?, paginas?, id_categoria?, id_editorial?, autores:[id]}` |
| `GET /api/libros/:id` | cualquiera | Detalle |
| `PUT /api/libros/:id` | admin, bibliotecario | Reemplaza datos y autores |
| `DELETE /api/libros/:id` | admin | Elimina (409 si tiene préstamos) |
| `GET /api/catalogos` | cualquiera | `{categorias, editoriales, autores}` |
| `POST /api/catalogos/{categorias\|editoriales\|autores}` | admin, bibliotecario | Alta rápida `{nombre, pais?}` |
| `GET /api/solicitudes?estado=` | cualquiera | Personal: todas. Lector: solo las suyas |
| `POST /api/solicitudes` | cualquiera | `{id_libro, nota?}`; 409 si no disponible o ya hay una pendiente |
| `PATCH /api/solicitudes/:id` | ver abajo | `{accion:"aprobar"\|"rechazar"\|"cancelar", nota?}` |
| `GET /api/prestamos?estado=` | cualquiera | Personal: todos. Lector: los suyos |
| `POST /api/prestamos` | admin, bibliotecario | `{id_estudiante, id_libro}` (transaccional) |
| `POST /api/prestamos/:id/devolver` | admin, bibliotecario | Cierra el préstamo y libera el libro |
| `GET /api/usuarios` | admin | Lista de usuarios |
| `PATCH /api/usuarios/:id` | admin | `{role?, active?}`; no puede cambiarse a sí mismo |

`PATCH /api/solicitudes/:id`: `aprobar` y `rechazar` → personal; `cancelar` → dueño de la solicitud o personal. Solo aplica a solicitudes `pendiente`.

## Probar con Postman / Boomerang / curl

Como la sesión viaja en cookies, el camino más simple es:

1. Inicie sesión en el navegador y abra DevTools → Application → Cookies.
2. Copie las cookies `sb-<ref>-auth-token*` y envíelas en el encabezado `Cookie` de su cliente REST.

```bash
curl https://<app>.vercel.app/api/libros?q=bases -H "Cookie: sb-xxxx-auth-token=..."
```

> Si necesita autenticación por `Authorization: Bearer` para clientes externos (móvil, scripts), puede agregar en `getCurrentUser()` la lectura del encabezado y validarlo con `supabase.auth.getUser(token)`.
