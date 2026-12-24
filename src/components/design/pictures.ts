"use client";

import { useEffect, useState } from "react";
import type { Asset } from "@/lib/design";
import type { Pictures } from "./draw";

export const isPicture = (type: string) => ["image/png", "image/jpeg", "image/webp", "image/svg+xml"].includes(type);

export const openPicture = (file: Blob) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => (image.naturalWidth && image.naturalHeight ? resolve(image) : reject(new Error("no size")));
    image.onerror = () => reject(new Error("not a picture"));
    image.src = URL.createObjectURL(file);
  });

/** Loads the pictures a design uses. `load` finds the file for each one. */
export function usePictures(assets: Asset[], load: (id: string) => Promise<Blob | undefined>) {
  const [pictures, setPictures] = useState<Pictures>(() => new Map());
  const [missing, setMissing] = useState(0);
  const wanted = assets.filter((a) => isPicture(a.type) && !pictures.has(a.id)).map((a) => a.id).join();
  useEffect(() => {
    if (!wanted) return;
    let live = true;
    Promise.all(wanted.split(",").map(async (id) => {
      const file = await load(id).catch(() => undefined);
      return file ? ([id, await openPicture(file)] as const) : null;
    }).map((p) => p.catch(() => null))).then((found) => {
      if (!live) return;
      const good = found.filter((f) => f !== null);
      setMissing(found.length - good.length);
      if (good.length) setPictures((old) => new Map([...old, ...good]));
    });
    return () => { live = false; };
  }, [wanted, load]);
  return { pictures, missing };
}
