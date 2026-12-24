import { fileProblem, upload } from "@/content/forms";
import { addDesignFile, createDesign } from "@/lib/designs";
import { databaseReady } from "@/lib/db";

const no = (message: string, status = 400) => Response.json({ message }, { status });

/** Receives a design just before payment: a layout as JSON, or one of its files. */
export async function POST(request: Request) {
  // Only pages on this site may send designs.
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== (request.headers.get("x-forwarded-host") ?? request.headers.get("host"))) return no("Not allowed", 403);
  if (!databaseReady()) return no("Orders are not set up yet.", 503);
  const size = Number(request.headers.get("content-length"));
  if (!size || size > upload.maxBytes + 10_000) return no("That file is too large.", 413);
  try {
    if (request.headers.get("content-type")?.startsWith("application/json")) {
      if (size > 200_000) return no("This design is too large.", 413);
      const id = await createDesign(await request.json().catch(() => null));
      return id ? Response.json({ id }) : no("This design could not be read.");
    }
    const data = await request.formData();
    const file = data.get("file"), design = data.get("design"), asset = data.get("asset");
    if (!(file instanceof File) || typeof design !== "string" || typeof asset !== "string") return no("Something is missing.");
    if (fileProblem(file) && !/\.webp$/i.test(file.name)) return no("This type of file cannot be used.");
    return (await addDesignFile(design, asset, file)) ? Response.json({ ok: true }) : no("This design is not waiting for that file.", 409);
  } catch (error) {
    console.error("Could not save a design", error);
    return no("We could not save your design. Please try again.", 500);
  }
}
