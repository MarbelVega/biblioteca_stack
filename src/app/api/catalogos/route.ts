import { route, requireRole } from "@/lib/api";
import { getCatalogos } from "@/lib/libros";

export const GET = route(async () => {
  await requireRole();
  return getCatalogos();
});
