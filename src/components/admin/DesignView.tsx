"use client";

import { useCallback, useMemo, useState } from "react";
import { fonts } from "@/content/artwork";
import { boxModel, boxShape, type Side } from "@/lib/box";
import { printsOn } from "@/lib/design";
import type { OrderedDesign } from "@/lib/designs";
import BoxStage from "../design/BoxStage";
import { loadFonts, sheet } from "../design/draw";
import { Segments } from "../design/parts";
import { download, makePdf } from "../design/pdf";
import { isPicture, usePictures } from "../design/pictures";
import { SheetStage } from "../design/SheetStage";

/** What a customer designed, with the files needed to print it. */
export function DesignView({ design }: { design: OrderedDesign }) {
  const { item, doc, files, order } = design;
  const sides = (["outside", "inside"] as const).filter((s) => printsOn(item, s));
  const [view, setView] = useState<"3d" | Side>("3d");
  const [open, setOpen] = useState(item.print !== "Outside");
  const [state, setState] = useState<"" | "busy" | "failed">("");
  const shape = boxShape(item.slug)!;
  const model = useMemo(() => boxModel(shape, item.size), [shape, item.size]);
  const load = useCallback(async (id: string) => {
    const r = await fetch(`/admin/files/${files[id]}`);
    return r.ok ? new Blob([await r.arrayBuffer()], { type: doc.assets.find((a) => a.id === id)!.type }) : undefined;
  }, [files, doc]);
  const { pictures, missing } = usePictures(doc.assets, load);
  const waiting = doc.assets.some((a) => isPicture(a.type) && !pictures.has(a.id));
  const own = doc.mode === "file";
  const inks = item.ink === "One colour" ? `One ink: ${doc.ink}` : item.ink === "White ink" ? "White ink. Shown in black in the print file" : item.ink ?? "";
  const texts = doc.els.filter((e) => e.kind === "text");

  const save = async () => {
    setState("busy");
    try {
      await loadFonts(doc);
      // 300 dots per inch, or less for a very large sheet, which is still sharp at that size.
      const longest = Math.min(8000, (Math.max(model.width, model.height) / 25.4) * 300);
      const printed = item.ink === "White ink" ? { ...item, ink: "One colour" as const } : item;
      const look = item.ink === "White ink" ? { ...doc, ink: "#000000" } : doc;
      const pages = sides.map((side) => {
        const picture = sheet(model, printed, look, side, pictures, longest, false);
        const ctx = picture.getContext("2d")!;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "destination-over"; ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, picture.width, picture.height);
        return { side, picture, title: `${order}, ${side} print. Inside size ${item.size.join(" x ")} mm, ${item.board.toLowerCase()} board, ${item.quantity} pieces.` };
      });
      download(await makePdf(model, pages, [`${inks}. Colours are RGB. Red: cut. Blue: fold. Check the cutting lines before making the die.`]), `${order}-print.pdf`);
      setState("");
    } catch (error) { console.error(error); setState("failed"); }
  };

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="relative h-[70svh] min-h-96 overflow-hidden rounded-2xl bg-cream">
        <div className={`absolute inset-0 ${view === "3d" ? "" : "invisible"}`}><BoxStage model={model} item={item} doc={doc} pictures={pictures} open={open} zoom={1} scroll hidden={view !== "3d"} label="3D view of the customer's box" /></div>
        {view !== "3d" && <SheetStage model={model} item={item} doc={doc} side={view} pictures={pictures} className="absolute inset-x-4 top-4 bottom-20" />}
        <div className="absolute inset-x-4 bottom-4 flex flex-wrap justify-between gap-2">
          <Segments label="View" list={[["3d", "3D view"], ...sides.map((s) => [s, s === "outside" ? "Flat outside" : "Flat inside"] as const)]} value={view} onChange={setView} />
          {view === "3d" && <Segments label="Lid" list={[["closed", "Close"], ["open", "Open"]]} value={open ? "open" : "closed"} onChange={(v) => setOpen(v === "open")} />}
        </div>
      </div>
      <div className="grid content-start gap-7">
        {(!own || Boolean(doc.file && pictures.has(doc.file))) && (
          <section>
            <button type="button" onClick={save} disabled={state === "busy" || waiting} className="btn h-12 w-full px-6 disabled:opacity-60">{state === "busy" ? "Making the file" : waiting && !missing ? "Loading pictures" : "Download print file (PDF)"}</button>
            <p className="mt-2 text-sm text-ink/75">Real size, with cut and fold lines. Have your printer check it before you make the cutting die.</p>
            {state === "failed" && <p role="alert" className="mt-2 text-[#b3261e]">The file could not be made. Try again in Chrome on a computer.</p>}
          </section>
        )}
        {missing > 0 && <p role="alert" className="text-[#b3261e]">A picture in this design could not be loaded. Download it below.</p>}
        <section>
          <h2 className="text-xl font-light">{own ? "The customer's own file" : "Pictures"}</h2>
          {doc.assets.length ? <ul className="mt-2 grid gap-1.5">{doc.assets.map((a) => <li key={a.id}><a href={`/admin/files/${files[a.id]}`} download className="break-all underline underline-offset-4 hover:decoration-orange">Download {a.name}</a></li>)}</ul> : <p className="mt-2 text-ink/75">None. It is all text, shapes and patterns.</p>}
        </section>
        <section><h2 className="text-xl font-light">Ink</h2><p className="mt-2">{inks}</p></section>
        {texts.length > 0 && !own && <section><h2 className="text-xl font-light">Text</h2><ul className="mt-2 grid gap-2">{texts.map((t) => <li key={t.id}><span className="whitespace-pre-line" dir="auto">{t.text}</span><br /><span className="text-sm text-ink/75">{fonts.find((f) => f.id === t.font)?.name}, {t.color}</span></li>)}</ul></section>}
      </div>
    </div>
  );
}
