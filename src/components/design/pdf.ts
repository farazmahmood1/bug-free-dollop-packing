"use client";

import { layoutLines, type Model, noteStrip, shapeNames, type Side } from "@/lib/box";

/** Makes a real-size PDF of the flat sheet: artwork first if there is any, then the cut and fold lines. */
export type PdfPage = { side: Side; picture?: HTMLCanvasElement; title: string };

const pt = 72 / 25.4;
const n = (v: number) => +v.toFixed(3);
const plain = (s: string) => s.replace(/[^\x20-\x7e]/g, " ").replace(/[\\()]/g, "\\$&");

export async function makePdf(m: Model, pages: PdfPage[], notes: string[]) {
  const text = new TextEncoder();
  const chunks: Uint8Array[] = [], offsets: number[] = [];
  let length = 0;
  const put = (...items: (string | Uint8Array)[]) => { for (const i of items) { const b = typeof i === "string" ? text.encode(i) : i; chunks.push(b as Uint8Array); length += b.length; } };
  const object = (id: number, ...body: (string | Uint8Array)[]) => { offsets[id] = length; put(`${id} 0 obj\n`, ...body, "\nendobj\n"); };

  const foot = noteStrip(notes.length);
  const height = m.height + foot;
  const y = (v: number) => n(height - v);
  const { cut, folds } = layoutLines(m);
  const ids = pages.map((_, i) => 4 + i * 3);
  put("%PDF-1.4\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${ids.map((i) => `${i} 0 R`).join(" ")}] >>`);
  object(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  for (const [i, page] of pages.entries()) {
    const id = ids[i];
    const line = (points: [number, number][]) => points.map(([px, py], k) => `${n(page.side === "outside" ? px : m.width - px)} ${y(py)} ${k ? "l" : "m"}`).join(" ");
    // Everything is drawn in mm; the first line turns mm into points.
    const draw = [`${pt} 0 0 ${pt} 0 0 cm`];
    if (page.picture) draw.push(`q ${n(m.width)} 0 0 ${n(m.height)} 0 ${n(foot)} cm /Art Do Q`);
    draw.push("0.25 w 1 J 1 j");
    draw.push("0 0.55 0.75 RG [2 1.5] 0 d", ...folds.map((l) => `${line(l)} S`), "0.85 0 0.35 RG [] 0 d", ...cut.map((l) => `${line(l)} S`));
    if (!page.picture) {
      for (const f of m.faces.filter((v) => v.side === page.side)) {
        const r = (-f.turn * Math.PI) / 180, size = Math.min(7, f.h / 5, f.w / 9), w = f.name.length * size * 0.25;
        const c = Math.cos(r), s = Math.sin(r);
        draw.push(`BT 0.55 g /F ${n(size)} Tf ${n(c)} ${n(s)} ${n(-s)} ${n(c)} ${n(f.x - c * w)} ${n(height - f.y - s * w)} Tm (${plain(f.name)}) Tj ET`);
      }
    }
    draw.push("0.2 g", ...[page.title, ...notes].map((t, k) => `BT /F 3.6 Tf 12 ${n(foot - 8 - k * 6)} Td (${plain(t)}) Tj ET`));
    const content = draw.join("\n");
    object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(m.width * pt)} ${n(height * pt)}] /Contents ${id + 1} 0 R /Resources << /Font << /F 3 0 R >>${page.picture ? ` /XObject << /Art ${id + 2} 0 R >>` : ""} >> >>`);
    object(id + 1, `<< /Length ${text.encode(content).length} >>\nstream\n${content}\nendstream`);
    if (page.picture) {
      const blob = await new Promise<Blob | null>((done) => page.picture!.toBlob(done, "image/jpeg", 0.95));
      if (!blob) throw new Error("The artwork is too large for this browser");
      const bytes = new Uint8Array(await blob.arrayBuffer());
      object(id + 2, `<< /Type /XObject /Subtype /Image /Width ${page.picture.width} /Height ${page.picture.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`, bytes, "\nendstream");
    } else object(id + 2, "null");
  }
  const start = length, count = offsets.length;
  put(`xref\n0 ${count}\n0000000000 65535 f \n`, ...offsets.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`), `trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`);
  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}

export function download(file: Blob, name: string) {
  const url = URL.createObjectURL(file), a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export const template = (m: Model, item: { print: string; size: number[] }) =>
  makePdf(
    m,
    (["outside", "inside"] as const).filter((s) => item.print === "Inside and outside" || item.print === (s === "outside" ? "Outside" : "Inside")).map((side) => ({ side, title: `The Package House ${shapeNames[m.shape]}, ${item.size.join(" x ")} mm inside size. ${side === "outside" ? "Outside" : "Inside"} of the box.` })),
    ["Red: cut. Blue: fold. Keep the page size, run backgrounds 3 mm past the red line, and keep text 3 mm inside it.", "This layout is for placing artwork. We check the final cutting lines with you in the proof."],
  );
