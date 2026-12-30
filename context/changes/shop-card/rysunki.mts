// Rysunki towarów „Sklepiku” (S-82): nowe, wycięte do `rysunki/`, i te z katalogu rysunków. Nie jest kodem produktu.
import { cardDrawingById } from "../../../src/lib/drawings/catalog.ts";
import type { ShadowPicture } from "../../../src/lib/shadows/picture-format.ts";
import { shadowDifference, shadowMask } from "../../../src/lib/shadows/raster.ts";
import { SHOP_DRAWING_DATA } from "./rysunki.data.mts";

// Ścieżka liczona od `public/`, bo tak `rysuj.mts` szuka obrazków; po akceptacji pliki trafią do `public/drawings/`.
const FOLDER = "/../context/changes/shop-card/rysunki";
const NEW = new Map<string, ShadowPicture>(
  SHOP_DRAWING_DATA.map(({ id, mask }) => [
    id,
    { id, label: id, shapes: [], raster: { image: `${FOLDER}/${id}.png`, shadow: `${FOLDER}/${id}-cien.png`, mask } },
  ]),
);

export function drawingById(id: string): ShadowPicture {
  const drawing = NEW.get(id) ?? cardDrawingById(id);
  if (drawing === undefined) throw new Error(`Brak rysunku ${id}`);
  return drawing;
}

export const isNewDrawing = (id: string): boolean => NEW.has(id);

const masks = new Map<string, boolean[]>();
function maskOf(id: string): boolean[] {
  const mask = masks.get(id) ?? shadowMask(drawingById(id));
  masks.set(id, mask);
  return mask;
}

export const drawingDifference = (a: string, b: string): number => shadowDifference(maskOf(a), maskOf(b));
