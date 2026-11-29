/* global Image, document */
// Przycina panele arkuszy Poziomu 2 karty „Cienie” z kolaży Gemini (po cztery panele w ramkach, 2816×1536) do sources/pN.jpg.
// Nie jest kodem produktu; uruchamia się ręcznie przed scripts/shadows-cutout.mjs (GitHub 511: wcześniejsze przycięcie
// obcinało dolny rząd rysunków). Użycie: node scripts/shadows-panels.mjs <katalog z kolażami> <katalog sources>
import { Buffer } from "node:buffer";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

// plik kolażu, panel (lg, pg, ld, pd), numer arkusza; `title` = pas tytułu do zabielenia (px od góry panelu)
const PANELS = [
  { file: "Gemini_Generated_Image_y6x7t3y6x7t3y6x7.jpg", panel: "tr", out: "p2.jpg" },
  { file: "Gemini_Generated_Image_y6x7t3y6x7t3y6x7.jpg", panel: "br", out: "p8.jpg" },
  { file: "Gemini_Generated_Image_1efysu1efysu1efy.jpg", panel: "bl", out: "p5.jpg" },
  { file: "Gemini_Generated_Image_1efysu1efysu1efy.jpg", panel: "br", out: "p6.jpg" },
  { file: "Gemini_Generated_Image_hl0iv7hl0iv7hl0i.jpg", panel: "bl", out: "p3.jpg", title: 62 },
  { file: "Gemini_Generated_Image_hl0iv7hl0iv7hl0i.jpg", panel: "br", out: "p4.jpg", title: 62 },
];
const [collageDir, outDir] = process.argv.slice(2);
if (!collageDir || !outDir) {
  console.error("Podaj katalog z kolażami i katalog sources.");
  process.exit(1);
}
const browser = await chromium.launch();
const page = await browser.newPage();
for (const p of PANELS) {
  const bytes = readFileSync(resolve(collageDir, p.file));
  const res = await page.evaluate(
    async ({ url, panel, title }) => {
      const img = await new Promise((ok, fail) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = fail;
        i.src = url;
      });
      const W = img.naturalWidth;
      const H = img.naturalHeight;
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const cx = cv.getContext("2d", { willReadFrequently: true });
      cx.drawImage(img, 0, 0);
      const d = cx.getImageData(0, 0, W, H).data;
      const dark = (x, y) => d[(y * W + x) * 4] < 110 && d[(y * W + x) * 4 + 1] < 110 && d[(y * W + x) * 4 + 2] < 110;
      // linia ramki: kolumna / wiersz z najdłuższym ciemnym odcinkiem w pobliżu oczekiwanego miejsca
      const best = (from, to, vertical, lo, hi) => {
        let bestPos = from;
        let bestRun = -1;
        for (let pos = from; pos <= to; pos++) {
          let run = 0;
          let max = 0;
          for (let t = lo; t < hi; t++) {
            run = (vertical ? dark(pos, t) : dark(t, pos)) ? run + 1 : 0;
            if (run > max) max = run;
          }
          if (max > bestRun) {
            bestRun = max;
            bestPos = pos;
          }
        }
        return bestPos;
      };
      const leftEnd = best(1375, 1405, true, 100, 700);
      const rightStart = best(1410, 1445, true, 100, 700);
      const topEnd = best(735, 765, false, 100, 1300);
      const botStart = best(770, 800, false, 100, 1300);
      const edges = {
        l: best(0, 60, true, 800, 1400),
        r: best(W - 60, W - 1, true, 800, 1400),
        t: best(0, 40, false, 100, 1300),
        b: best(H - 40, H - 1, false, 100, 1300),
      };
      const inset = 12;
      const x0 = panel[1] === "l" ? edges.l : rightStart;
      const x1 = panel[1] === "l" ? leftEnd : edges.r;
      const y0 = panel[0] === "t" ? edges.t : botStart;
      const y1 = panel[0] === "t" ? topEnd : edges.b;
      const w = x1 - x0 - 2 * inset;
      const h = y1 - y0 - 2 * inset;
      const out = document.createElement("canvas");
      out.width = w;
      out.height = h;
      const oc = out.getContext("2d");
      oc.drawImage(cv, x0 + inset, y0 + inset, w, h, 0, 0, w, h);
      if (title) {
        oc.fillStyle = "#fff";
        oc.fillRect(0, 0, w, title);
      }
      return { url: out.toDataURL("image/jpeg", 0.92), box: [x0, y0, x1, y1], w, h };
    },
    { url: `data:image/jpeg;base64,${bytes.toString("base64")}`, panel: p.panel, title: p.title },
  );
  writeFileSync(resolve(outDir, p.out), Buffer.from(res.url.split(",")[1], "base64"));
  console.log(`${p.out}: ${res.w}×${res.h} z ramki ${res.box.join(",")}`);
}
await browser.close();
