import { isAdmin } from "@/lib/admin";
import { findFile } from "@/lib/submissions";

/** Downloads artwork that a customer attached. Always saved, never opened in the browser, because strangers send these files. */
export async function GET(_request: Request, { params }: RouteContext<"/admin/files/[id]">) {
  if (!(await isAdmin())) return new Response("Log in first", { status: 401 });
  const { id } = await params;
  const file = /^[0-9a-f-]{36}$/.test(id) ? await findFile(id) : null;
  if (!file) return new Response("File not found", { status: 404 });
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
