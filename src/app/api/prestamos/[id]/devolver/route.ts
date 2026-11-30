import { route, requireRole, ok, intId } from "@/lib/api";
import { admin } from "@/lib/supabase/admin";

export const POST = route(async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  await requireRole("admin", "bibliotecario");
  ok(await admin().rpc("devolver_prestamo", { p_prestamo: intId((await params).id) }));
  return { ok: true };
});
