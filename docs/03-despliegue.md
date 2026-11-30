# 3. Despliegue automático GitHub → Vercel

## 3.1 Subir el repositorio

```bash
git init -b main
git add .
git commit -m "feat: sistema de biblioteca inicial"
# con GitHub CLI:
gh repo create biblioteca-ureal --private --source=. --push
# o manualmente: cree el repo vacío en GitHub y
git remote add origin git@github.com:<usuario>/biblioteca-ureal.git
git push -u origin main
```

`.env`, `.env.local` y `node_modules` están en `.gitignore`: **nunca** suba claves.

## 3.2 Conectar con Vercel

1. <https://vercel.com/new> → **Import Git Repository** → elija `biblioteca-ureal`.
2. Framework: *Next.js* (autodetectado). No cambie build ni output.
3. En **Environment Variables** agregue (Production, Preview y Development):

   | Variable | Valor |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | clave anon |
   | `SUPABASE_SERVICE_ROLE_KEY` | clave service_role (marcar como *Sensitive*) |
   | `BOOTSTRAP_ADMIN_EMAILS` | su correo |
   | `ALLOWED_EMAIL_DOMAINS` | opcional |

4. **Deploy**. Vercel le dará una URL `https://<proyecto>.vercel.app`.
5. Copie esa URL a **Supabase → Authentication → URL Configuration** (Site URL y Redirect URLs, ver doc 2.4).

## 3.3 Cómo funciona el despliegue automático

| Evento en GitHub | Resultado en Vercel |
|---|---|
| `push` a `main` | Despliegue a **producción** |
| Pull Request / otra rama | **Vista previa** con URL propia (comentada en el PR) |
| Cambio de variables de entorno | Requiere **Redeploy** para aplicarse |

El workflow `.github/workflows/ci.yml` ejecuta `typecheck` y `build` en cada push y PR. Recomendado: en GitHub → Settings → Branches, proteja `main` exigiendo que CI pase antes de fusionar.

## 3.4 Flujo de trabajo recomendado

```bash
git switch -c feat/nueva-funcionalidad
# ...cambios...
git push -u origin feat/nueva-funcionalidad   # abre PR → vista previa + CI
# revisar la vista previa, fusionar → producción automática
```

## 3.5 Dominio propio (opcional)

Vercel → Project → Settings → Domains. Después agregue `https://su-dominio/auth/callback` a las Redirect URLs de Supabase y actualice la Site URL.

## 3.6 Cambios de base de datos

El esquema no se despliega con Vercel. Para cambios futuros agregue un script `db/05_...sql` idempotente, ejecútelo en el SQL Editor de Supabase y documente el cambio en el PR. (Si prefiere migraciones versionadas, adopte la CLI de Supabase: `supabase db push`.)
