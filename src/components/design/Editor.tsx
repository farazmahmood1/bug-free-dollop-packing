"use client";

import { useOpen, useT } from "@/components/Lang";
import Image from "next/image";
import Link from "@/components/Link";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { shapes, templates, textStyles } from "@/content/artwork";
import { fileProblem, upload } from "@/content/forms";
import { boxModel, boxShape, type Face, type FaceId, findFace, mainFace, shapeNames, type Side } from "@/lib/box";
import { putDesigned } from "@/lib/cart";
import { type Doc, type El, finalDoc, isEmpty, limits, newDoc, printsOn, sideOf } from "@/lib/design";
import { itemFromLink } from "@/lib/design-link";
import { type Item, priceOf, productOf, readItem, rupees } from "@/lib/pricing";
import BoxStage, { type StageHandle } from "./BoxStage";
import { draw } from "./draw";
import { FaceStage } from "./FaceStage";
import { Icon, type IconName } from "./icons";
import { BackgroundPanel, FilePanel, OptionsPanel, ShapesPanel, TemplatesPanel, TextPanel, UploadPanel } from "./Panels";
import { Segments, ZoomButtons } from "./parts";
import { download, template } from "./pdf";
import { isPicture, openPicture, usePictures } from "./pictures";
import { SheetStage } from "./SheetStage";
import { emptyDraft, loadDesign, loadFile, newId, type Saved, saveDesign, saveFile, tidy } from "./store";
import { Toolbar } from "./Toolbar";

/** Opens the design in the address, or starts a new one from the options in it. */
export function DesignEditor() {
  const t = useT();
  const [start, setStart] = useState<Saved | "missing" | null>(null);
  useEffect(() => {
    let live = true;
    (async () => {
      const q = new URLSearchParams(location.search), id = q.get("design");
      let saved: Saved | null = null;
      if (id) {
        saved = await loadDesign(id).catch(() => null);
        // The cart keeps its own copy, so work on a new one until it is saved to the cart again.
        if (saved?.inCart) saved = { ...saved, id: newId(), inCart: false, replaces: id };
      } else {
        const item = itemFromLink(q);
        saved = item && emptyDraft(item);
      }
      // Stored before the address changes, so refreshing straight away still finds it.
      if (saved) await saveDesign(saved).catch(() => {});
      if (!live) return;
      if (saved) history.replaceState(null, "", `/design?design=${saved.id}`);
      setStart(saved ?? "missing");
      tidy().catch(() => {});
    })();
    return () => { live = false; };
  }, []);

  if (start === null) return <main className="grid h-svh place-items-center bg-cream" aria-busy="true"><span className="size-8 animate-spin rounded-full border-2 border-ink/20 border-t-ink motion-reduce:animate-none" /></main>;
  if (start === "missing") {
    return (
      <main className="grid min-h-svh place-content-center justify-items-center bg-ivory px-6 text-center">
        <h1 className="text-4xl font-light">{t("We could not open this design")}</h1>
        <p className="mt-4 max-w-md text-ink/75">{t("Designs are kept in the browser they were made in. Open it there, or start a new one.")}</p>
        <Link href="/shop?category=boxes" className="btn mt-8 h-13 px-7">{t("Start a new box")}</Link>
      </main>
    );
  }
  return <Workspace key={start.id} start={start} />;
}

/* ---------- Undo ---------- */

type Past = { doc: Doc; before: Doc[]; after: Doc[]; gesture: string };
type Act = { type: "set"; change: (d: Doc) => Doc; gesture: string } | { type: "undo" } | { type: "redo" };
function step(s: Past, a: Act): Past {
  if (a.type === "undo") return s.before.length ? { doc: s.before.at(-1)!, before: s.before.slice(0, -1), after: [s.doc, ...s.after], gesture: "" } : s;
  if (a.type === "redo") return s.after.length ? { doc: s.after[0], before: [...s.before, s.doc], after: s.after.slice(1), gesture: "" } : s;
  const doc = a.change(s.doc);
  if (doc === s.doc) return s;
  // A drag makes many small changes. They share a gesture and undo together.
  if (a.gesture && a.gesture === s.gesture) return { ...s, doc, after: [] };
  return { doc, before: [...s.before.slice(-79), s.doc], after: [], gesture: a.gesture };
}

/* ---------- Editor ---------- */

type Panel = "options" | "logo" | "templates" | "text" | "background" | "shapes" | "upload";
const panels: [Panel, IconName, string][] = [["options", "options", "Options"], ["logo", "logo", "Logo"], ["templates", "templates", "Templates"], ["text", "text", "Text"], ["background", "background", "Background"], ["shapes", "shapes", "Shapes"], ["upload", "upload", "Upload"]];
type Make = (face: Face) => El[];
const ways = [["editor", "Editor"], ["file", "Own file"], ["skip", "Skip design"]] as const;

function Workspace({ start }: { start: Saved }) {
  const t = useT();
  const openPage = useOpen();
  const [item, setItem] = useState<Item>({ ...start.item, print: start.item.print === "None" ? "Outside" : start.item.print, design: undefined });
  const [{ doc, before, after }, act] = useReducer(step, { doc: start.doc, before: [], after: [], gesture: "" });
  const [way, setWay] = useState<"editor" | "file" | "skip">(start.doc.mode);
  const [panel, setPanel] = useState<Panel>("options");
  const [view, setView] = useState<"3d" | "2d" | FaceId>("3d");
  const [side, setSide] = useState<Side>("outside");
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const [placing, setPlacing] = useState<Make | null>(null);
  const [valid, setValid] = useState({ size: true, quantity: true });
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const stage = useRef<StageHandle>(null);
  const main = useRef<HTMLElement>(null);
  const replaces = useRef(start.replaces);

  const { pictures, missing } = usePictures(doc.assets, loadFile);
  const shape = boxShape(item.slug)!;
  const model = useMemo(() => boxModel(shape, item.size), [shape, item.size]);
  const set = useCallback((change: (d: Doc) => Doc, gesture = "") => act({ type: "set", change, gesture }), []);
  const changeEl = useCallback((el: El, gesture: string) => set((d) => ({ ...d, els: d.els.map((e) => (e.id === el.id ? el : e)) }), gesture), [set]);
  const faces = useMemo(() => model.faces.filter((f) => printsOn(item, f.side)), [model, item]);
  const face = view !== "3d" && view !== "2d" ? faces.find((f) => f.id === view) : undefined;
  const flat = view === "2d";
  const el = doc.els.find((e) => e.id === selected && faces.some((f) => f.id === e.face));
  const shownSide: Side = printsOn(item, side) ? side : side === "outside" ? "inside" : "outside";
  // What the 3D box shows: only the way of working that is open now.
  const shownDoc = useMemo<Doc>(() => (way === "skip" ? newDoc() : { ...doc, mode: way }), [doc, way]);

  useEffect(() => {
    const wait = setTimeout(() => {
      saveDesign({ id: start.id, item, doc: shownWay(doc, way), at: Date.now(), replaces: replaces.current }).then(() => setSaveFailed(false), () => setSaveFailed(true));
    }, 400);
    return () => clearTimeout(wait);
  }, [start.id, item, doc, way]);

  const remove = useCallback((id: string) => { set((d) => ({ ...d, els: d.els.filter((e) => e.id !== id) })); setSelected(null); }, [set]);
  const copy = useCallback((e: El) => {
    if (doc.els.length >= limits.els) { setNotice(`A design can hold ${limits.els} items.`); return; }
    const twin = { ...e, id: newId(), x: e.x + 6, y: e.y + 6 };
    set((d) => ({ ...d, els: [...d.els, twin] })); setSelected(twin.id);
  }, [set, doc.els.length]);

  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input:not([type=radio]):not([type=checkbox]):not([type=range]), textarea, select")) return;
      const command = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
      if (command && k === "z") { e.preventDefault(); act({ type: e.shiftKey ? "redo" : "undo" }); return; }
      if (command && k === "y") { e.preventDefault(); act({ type: "redo" }); return; }
      if (k === "escape") { setPlacing(null); setSelected(null); return; }
      if (!el || way !== "editor" || (e.target as HTMLElement).closest("[type=radio],[type=range]")) return;
      if (k === "delete" || k === "backspace") { e.preventDefault(); remove(el.id); }
      else if (command && k === "d") { e.preventDefault(); copy(el); }
      else if (k.startsWith("arrow")) {
        e.preventDefault();
        const by = e.shiftKey ? 5 : 0.5;
        changeEl({ ...el, x: el.x + (k === "arrowright" ? by : k === "arrowleft" ? -by : 0), y: el.y + (k === "arrowdown" ? by : k === "arrowup" ? -by : 0) }, `keys-${el.id}`);
      }
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, [el, way, remove, copy, changeEl]);

  /* Adding things */

  const place = (make: Make) => {
    setNotice(null);
    if (doc.els.length >= limits.els) { setNotice(`A design can hold ${limits.els} items.`); return; }
    // Already working on one face, so it goes there.
    if (face) { put(make, face); return; }
    setSelected(null); setView("3d");
    if (item.print === "Inside") setOpen(true);
    setPlacing(() => make);
    if (innerWidth < 1024) main.current?.scrollIntoView();
  };
  const put = (make: Make, on: Face) => {
    const made = make(on);
    set((d) => ({ ...d, els: [...d.els, ...made].slice(0, limits.els) }));
    setSelected(made.at(-1)!.id);
    setPlacing(null);
  };
  const short = (f: Face) => Math.min(f.w, f.h * 1.6);
  const base = (f: Face) => ({ id: newId(), face: f.id, x: 0, y: 0, r: 0 });
  const addText = (style: (typeof textStyles)[number] | null) =>
    place((f) => (style?.lines ?? [{ text: "Your brand", font: "host" as const, size: 0.14, y: 0, bold: true, italic: false }]).map((l) => ({ ...base(f), kind: "text", text: l.text, font: l.font, size: +(l.size * short(f)).toFixed(2), y: +(l.y * short(f)).toFixed(2), align: "center", bold: l.bold, italic: l.italic, color: readable(doc.back[f.side].color) })));
  const addShape = (id: string) => place((f) => { const s = +(0.36 * short(f)).toFixed(1); return [{ ...base(f), kind: "shape", shape: shapes.find((v) => v.id === id)!.id, w: s, h: s, color: readable(doc.back[f.side].color) }]; });
  const addPicture = (asset: string, image: HTMLImageElement) =>
    place((f) => { const k = Math.min((0.55 * f.w) / image.naturalWidth, (0.55 * f.h) / image.naturalHeight); return [{ ...base(f), kind: "image", asset, w: +Math.max(1, image.naturalWidth * k).toFixed(2), h: +Math.max(1, image.naturalHeight * k).toFixed(2) }]; });

  const keep = async (file: File) => {
    const id = newId();
    // The browser's own type can be empty for design files, so go by the name.
    const end = file.name.split(".").pop()!.toLowerCase();
    const type = ({ png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml", pdf: "application/pdf" } as Record<string, string>)[end] ?? "application/octet-stream";
    const blob = new Blob([file], { type });
    const image = isPicture(type) ? await openPicture(blob) : null;
    await saveFile(id, blob);
    return { asset: { id, name: file.name.slice(-200), type }, image };
  };
  const addFile = async (file: File) => {
    setProblem(null);
    if (!/\.(png|jpe?g|webp|svg)$/i.test(file.name)) { setProblem("Use a PNG, JPG, WebP or SVG picture. For a PDF or AI file, choose Own file at the top."); return; }
    if (file.size > upload.maxBytes) { setProblem("Use a picture under 4 MB."); return; }
    if (doc.assets.length >= limits.assets - 1) { setProblem(`A design can hold ${limits.assets - 1} pictures.`); return; }
    try {
      const { asset, image } = await keep(file);
      set((d) => ({ ...d, assets: [...d.assets, asset] }));
      addPicture(asset.id, image!);
    } catch { setProblem("We could not open this picture. Save it again as a PNG and try once more."); }
  };
  const addFinished = async (file: File) => {
    setProblem(fileProblem(file) && "Use a PDF, AI, EPS, SVG, PNG or JPG file under 4 MB.");
    if (fileProblem(file)) return;
    try {
      const { asset } = await keep(file);
      set((d) => ({ ...d, assets: [...d.assets.filter((a) => a.id !== d.file).slice(0, limits.assets - 1), asset], file: asset.id }));
    } catch { setProblem("We could not open this file. Try saving it again."); }
  };
  const applyTemplate = (t: (typeof templates)[number] | null) => {
    setSelected(null); setPlacing(null); setView("3d");
    set((d) => ({
      ...d,
      back: { ...d.back, outside: { color: t?.back?.color ?? null, pattern: t?.back?.pattern ?? null, ink: t?.back?.ink ?? "#1c1b19", scale: 1 } },
      els: [
        ...d.els.filter((e) => sideOf(e.face) === "inside"),
        // The big piece goes on the lid of a mailer, and on the front and back of a carton.
        ...(t?.pieces ?? []).flatMap((p) => model.spots[p.face === "top" ? "main" : "small"].map((id) => [p, findFace(model, id)!] as const)).map(([p, f]): El => {
          const s = Math.min(f.w, f.h);
          const at = { ...base(f), x: (p.x ?? 0) * s, y: (p.y ?? 0) * s };
          if ("shape" in p) return { ...at, kind: "shape", shape: p.shape, w: p.size * s, h: p.size * s, color: p.color };
          // Long lines get smaller so they fit across the face.
          const longest = Math.max(...p.text.split("\n").map((l) => l.length));
          return { ...at, kind: "text", text: p.text, font: p.font, size: Math.min(p.size * s, (f.w * 0.86) / (longest * 0.52)), align: "center", bold: p.bold, color: p.color };
        }),
      ],
    }));
    if (item.print === "Inside") setNotice("Templates go on the outside. Choose outside printing in Options to see it.");
  };

  /* Cart */

  const ok = valid.size && valid.quantity;
  const price = ok ? priceOf(item) : null;
  const addToCart = async (skip = false) => {
    setNotice(null);
    if (!ok) { setWay(way === "skip" ? "editor" : way); setPanel("options"); setNotice(valid.size ? "Check the quantity first." : "Check the size first."); return; }
    const plain = readItem({ ...item, design: undefined });
    if (!plain) { setNotice("Something in the options is not right. Check them and try again."); return; }
    setBusy(true);
    try {
      let line = plain;
      if (!skip) {
        const last = finalDoc({ ...doc, mode: way === "file" ? "file" : "editor" }, item);
        if (isEmpty(last)) { setNotice(way === "file" ? "Add your file first, or choose Skip design." : "Your design is empty. Add something first, or choose Skip design."); return; }
        if (last.assets.some((a) => isPicture(a.type) && !pictures.has(a.id))) { setNotice("One of your pictures has not loaded. Add it again, then try once more."); return; }
        const id = newId();
        line = { ...plain, design: id };
        let thumb = stage.current?.picture(260) ?? undefined;
        if (!thumb) {
          const c = document.createElement("canvas"); c.width = c.height = 260;
          const f = (item.print === "Inside" && findFace(model, "in-top")) || mainFace(model);
          draw(c, model, item, last, f.side, pictures, {}, { face: f, scale: 260 / Math.min(f.w, f.h) });
          thumb = c.toDataURL("image/jpeg", 0.8);
        }
        await saveDesign({ id, item: line, doc: last, at: Date.now(), thumb, inCart: true });
      }
      const wrong = putDesigned(line, replaces.current);
      if (wrong) { setNotice(wrong); return; }
      // Coming back to this page and saving again changes the same cart line.
      replaces.current = line.design;
      await saveDesign({ id: start.id, item, doc: shownWay(doc, way), at: Date.now(), replaces: line.design });
      openPage("/cart");
    } catch (error) {
      console.warn("Could not save the design", error);
      setNotice("Your browser could not save this design. Free up some space, or leave private browsing, then try again.");
    } finally { setBusy(false); }
  };

  /* What to show */

  const oneInk = item.ink === "One colour" ? { color: doc.ink, fixed: false } : item.ink === "White ink" ? { color: "#ffffff", fixed: true } : null;
  const image = el?.kind === "image" ? pictures.get(el.asset) : undefined;
  const vector = el?.kind === "image" && doc.assets.find((a) => a.id === el.asset)?.type === "image/svg+xml";
  const warning = el?.kind === "image" && image && !vector && image.naturalWidth / (el.w / 25.4) < 150 ? "This picture may look blurry at this size. Make it smaller or use a larger file." : null;
  const go = (next: typeof view) => { setView(next); setPlacing(null); if (next === "3d" || next === "2d") setSelected(null); };
  const onItem = (next: Item) => { setItem(next); setNotice(null); if (next.print !== item.print) { setOpen(next.print !== "Outside"); if (face && !printsOn(next, face.side)) go("3d"); } if (next.strip !== item.strip && next.strip !== "None") { go("3d"); setOpen(true); } };
  const changeWay = (w: typeof way) => { setWay(w); setProblem(null); setNotice(null); setPlacing(null); setSelected(null); if (w !== "editor" && face) setView("3d"); };
  const product = productOf(item);
  const inCart = Boolean(start.replaces);
  const bar = "inline-flex rounded-full bg-ink/8 p-1";
  const round = "grid size-9 place-items-center rounded-full disabled:opacity-30 enabled:hover:bg-white";

  return (
    <main ref={main} className="design grid min-h-svh bg-cream lg:h-svh">
      <header className="design-head flex items-center justify-between gap-3 border-ink/15 bg-white px-4 py-3">
        <Link href={`/shop/${product.slug}`} aria-label={t("Back to the shop page")} title={t("Back to the shop page")} className="flex items-center gap-2 text-sm"><span aria-hidden className="text-xl">&lsaquo;</span><Image src="/logo-mark.png" alt="" width={36} height={36} className="size-9" /></Link>
        <Segments label="How to design" list={ways} value={way} onChange={changeWay} />
      </header>

      {way === "editor" && (
        <nav aria-label={t("Tools")} className="design-rail flex gap-1 overflow-x-auto border-ink/15 bg-white p-2 lg:flex-col lg:border-e">
          {panels.map(([id, icon, name]) => (
            <button key={id} type="button" aria-pressed={panel === id} onClick={() => { setPanel(id); setProblem(null); }} className="grid min-w-18 shrink-0 justify-items-center gap-1 rounded-xl px-1 py-2.5 text-[0.8rem] transition-colors hover:bg-cream aria-pressed:bg-cream aria-pressed:font-medium">
              <Icon name={icon} />{t(name)}
            </button>
          ))}
        </nav>
      )}

      <div className="design-panel min-w-0 overflow-y-auto bg-white px-5 pt-5 pb-8 lg:px-6 lg:pt-6 lg:pb-10">
        {way === "editor" && panel === "options" && <OptionsPanel item={item} onItem={onItem} onSize={(size, good) => { setValid((v) => ({ ...v, size: good })); if (good) setItem({ ...item, size }); }} onQuantity={(quantity, good) => { setValid((v) => ({ ...v, quantity: good })); if (good) setItem({ ...item, quantity }); }} />}
        {way === "editor" && (panel === "logo" || panel === "upload") && <UploadPanel title={panel === "logo" ? "Logo" : "Upload"} doc={doc} pictures={pictures} problem={problem} onFile={addFile} onUse={(id) => addPicture(id, pictures.get(id)!)} />}
        {way === "editor" && panel === "templates" && <TemplatesPanel onUse={applyTemplate} onClear={() => applyTemplate(null)} />}
        {way === "editor" && panel === "text" && <TextPanel onAdd={addText} />}
        {way === "editor" && panel === "background" && <BackgroundPanel item={item} doc={doc} onInk={(ink) => set((d) => ({ ...d, ink }), "ink")} onChange={(s, back, gesture) => set((d) => ({ ...d, back: { ...d.back, [s]: clear({ ...d.back[s], ...back }) } }), gesture)} />}
        {way === "editor" && panel === "shapes" && <ShapesPanel onAdd={addShape} />}
        {way === "file" && (
          <FilePanel
            doc={doc} problem={problem} busy={busy} shown={Boolean(doc.file && pictures.has(doc.file))} onFile={addFinished}
            onTemplate={async () => { setBusy(true); try { download(await template(model, item), `${shape}-template-${item.size.join("x")}.pdf`); } finally { setBusy(false); } }}
            onRemove={() => set((d) => ({ ...d, file: null, assets: d.assets.filter((a) => a.id !== d.file) }))}
          />
        )}
        {way === "skip" && (
          <>
            <h2 className="text-2xl font-light">{t("Skip design for now")}</h2>
            <p className="mt-3 text-ink/75">{t("Put the box in your cart without a design. You can attach artwork at checkout, or send it to us after you order.")}</p>
            <button type="button" disabled={busy} onClick={() => addToCart(true)} className="btn mt-6 h-12 px-6 disabled:opacity-60">{t(inCart ? "Update cart" : "Add to cart")}</button>
          </>
        )}
        {(way === "skip" || way === "file") && <p className="mt-8 text-sm text-ink/75">{t("Your 3D design is kept. Go back to Editor to carry on with it.")}</p>}
      </div>

      <section aria-label={t("Your box")} className="design-stage relative min-w-0 overflow-hidden">
        <div className={`absolute inset-0 max-lg:bottom-20 ${view === "3d" ? "" : "invisible"}`}>
          <BoxStage
            ref={stage} model={model} item={item} doc={shownDoc} pictures={pictures} open={open} zoom={zoom} hidden={view !== "3d"} choose={placing ? faces : undefined}
            label={`${t("3D view")}: ${t(shapeNames[shape][0].toUpperCase() + shapeNames[shape].slice(1))}, ${t(item.board)}, ${t(open ? "open" : "closed")}`}
            onWheel={(up) => setZoom((z) => Math.min(2.5, Math.max(0.5, z * (up ? 1.08 : 1 / 1.08))))}
            onPick={({ face: f }) => {
              if (way !== "editor" || !faces.some((v) => v.id === f.id)) return;
              if (placing) { put(placing, f); return; }
              setSelected(doc.els.findLast((e) => e.face === f.id)?.id ?? null);
              setView(f.id);
            }}
          />
        </div>
        {flat && <SheetStage model={model} item={item} doc={shownDoc} side={shownSide} pictures={pictures} onPick={way === "editor" ? (f) => { setSelected(null); setView(f.id); } : undefined} className="absolute inset-x-4 top-20 bottom-28 lg:bottom-24" />}
        {face && <div className="absolute inset-x-0 top-16 bottom-16 lg:top-36"><FaceStage key={face.id} model={model} item={item} doc={shownDoc} face={face} pictures={pictures} selected={selected} onSelect={setSelected} onChange={changeEl} /></div>}

        {placing && (
          <div className="pointer-events-none absolute inset-x-0 top-20 grid justify-items-center gap-3 px-4 text-center">
            <h2 className="text-2xl font-light lg:text-3xl">{t("Choose where to put it")}</h2>
            <div className="pointer-events-auto flex flex-wrap justify-center gap-2">
              <select aria-label={t("Choose a face from a list")} value="" onChange={(e) => put(placing, findFace(model, e.target.value as FaceId)!)} className="h-10 rounded-full border border-ink/40 bg-white px-4"><option value="" disabled>{t("Pick from a list")}</option>{faces.map((f) => <option key={f.id} value={f.id}>{t(f.name)}</option>)}</select>
              <button type="button" onClick={() => setPlacing(null)} className="h-10 rounded-full border border-ink/40 bg-white px-5">{t("Cancel")}</button>
            </div>
          </div>
        )}

        {(face || flat) && <button type="button" onClick={() => go("3d")} className="absolute top-4 start-4 h-11 rounded-full bg-white px-5 shadow-md"><span aria-hidden className="inline-block rtl:-scale-x-100">&larr;</span> {t("Back to 3D")}</button>}
        <div className="absolute top-3 end-3 flex items-center gap-4 lg:top-4 lg:end-5">
          <div className="hidden text-end leading-tight sm:block"><p className="text-sm text-ink/75">{t(product.name)}</p><p className="font-medium tabular-nums">{price ? rupees(price.total) : "-"}</p></div>
          {way !== "skip" && <button type="button" disabled={busy || Boolean(placing)} onClick={() => addToCart()} className="btn h-11 px-5 disabled:opacity-50">{t(busy ? "Saving" : inCart ? "Update cart" : "Add to cart")}</button>}
        </div>

        <div className={`absolute inset-x-2 bottom-3 flex flex-wrap items-center gap-2 lg:bottom-6 lg:justify-center ${face ? "" : "justify-center"}`}>
          {way === "editor" && <div className={bar}><button type="button" aria-label={t("Undo")} disabled={!before.length} onClick={() => act({ type: "undo" })} className={round}><Icon name="undo" /></button><button type="button" aria-label={t("Redo")} disabled={!after.length} onClick={() => act({ type: "redo" })} className={round}><Icon name="redo" /></button></div>}
          {view === "3d" && <Segments label="Lid" list={[["closed", "Close"], ["open", "Open"]]} value={open ? "open" : "closed"} onChange={(v) => setOpen(v === "open")} />}
          {flat && item.print === "Inside and outside" && <Segments label="Side" list={[["outside", "Outside"], ["inside", "Inside"]]} value={shownSide} onChange={setSide} />}
          <div className={bar}>
            {([["3d", "3D view"], ["2d", "2D view"]] as const).map(([id, name]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => go(id)} className={`${face ? "max-lg:hidden" : ""} min-h-9 rounded-full px-3.5 text-[0.95rem] whitespace-nowrap aria-pressed:bg-white aria-pressed:shadow-sm`}>{t(name)}</button>)}
            {way === "editor" && <select aria-label={t("Edit one face")} value={face?.id ?? ""} onChange={(e) => { setSelected(null); setPlacing(null); setView(e.target.value as FaceId); }} className={`min-h-9 max-w-36 rounded-full px-3 text-[0.95rem] ${face ? "bg-white shadow-sm" : "bg-transparent"}`}><option value="" disabled>{t("Edit a face")}</option>{faces.map((f) => <option key={f.id} value={f.id}>{t(f.name)}</option>)}</select>}
          </div>
          {view === "3d" && <div className="hidden xl:block"><ZoomButtons zoom={zoom} onChange={setZoom} /></div>}
        </div>
      </section>

      <div className="design-tools pointer-events-none z-10 justify-items-center gap-2 lg:px-4">
        {el && way === "editor" && !placing && !flat && (
          <div className="design-edit pointer-events-auto z-10 w-full bg-white lg:max-w-5xl lg:bg-transparent">
            <Toolbar
              el={el} ink={oneInk} warning={warning} onInk={(ink) => set((d) => ({ ...d, ink }), "ink")} onChange={changeEl} onDone={() => setSelected(null)} onCopy={() => copy(el)} onDelete={() => remove(el.id)}
              onOrder={(by) => set((d) => { const i = d.els.findIndex((e) => e.id === el.id), others = d.els.map((e, n) => [e, n] as const).filter(([e, n]) => e.face === el.face && (by > 0 ? n > i : n < i)); const to = by > 0 ? others[0]?.[1] : others.at(-1)?.[1]; if (to === undefined) return d; const els = [...d.els]; [els[i], els[to]] = [els[to], els[i]]; return { ...d, els }; })}
            />
          </div>
        )}
        <div className="design-notes pointer-events-none z-10 grid justify-items-center gap-2 px-3">
          {[notice, missing > 0 && "One of your pictures could not be loaded. Add it again.", saveFailed && "Your browser is not saving this design. It will be lost if you close the page."].filter(Boolean).map((t) => (
          <p key={String(t)} role="alert" className="pointer-events-auto rounded-xl border border-orange bg-white px-5 py-3 shadow-md">{t}</p>
          ))}
        </div>
      </div>
    </main>
  );
}

/** How light a colour looks, from 0 to 1. */
const light = (c: string) => [1, 3, 5].reduce((sum, i, n) => sum + (parseInt(c.slice(i, i + 2), 16) / 255) * [0.3, 0.59, 0.11][n], 0);
const readable = (on: string | null) => (on && light(on) < 0.5 ? "#ffffff" : "#1c1b19");
/** Keeps a pattern from disappearing into the background colour behind it. */
const clear = (b: Doc["back"]["outside"]) => (b.color && b.pattern && Math.abs(light(b.color) - light(b.ink)) < 0.12 ? { ...b, ink: readable(b.color) } : b);

const shownWay = (doc: Doc, way: "editor" | "file" | "skip"): Doc => ({ ...doc, mode: way === "file" ? "file" : "editor" });
