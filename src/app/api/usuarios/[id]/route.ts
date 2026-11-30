import { route, requireRole, ok } from "@/lib/api";
import { HttpError } from "@/lib/auth";
import { usuarioSchema } from "@/lib/schemas";
import { admin } from "@/lib/supabase/admin";

export const PATCH = route(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const me = await requireRole("admin");
  const { id } = await params;
  const body = usuarioSchema.parse(await req.json());
  if (id === me.id && (body.role !== undefined || body.active === false))
    throw new HttpError(409, "No puede cambiar su propio rol ni desactivarse");
  ok(await admin().from("app_user").update(body).eq("id", id));
  return { ok: true };
});
