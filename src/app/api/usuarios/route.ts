import { route, requireRole, ok } from "@/lib/api";
import { admin } from "@/lib/supabase/admin";

export const GET = route(async () => {
  await requireRole("admin");
  return ok(await admin().from("app_user")
    .select("id,email,name,picture,role,active,created_at,last_login_at")
    .order("created_at", { ascending: false }));
});
