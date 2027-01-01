/* global Image, document, Buffer, Path2D */
// Wycina pozy z arkuszy użytkowniczki dla Poziomu 4 karty „Cienie” (zmiana shadows-poses-families), usuwa tło,
// zapisuje obrazek i czarny cień jako PNG w public/shadows/ i maskę cienia 64×64 jako dane w kodzie.
// Nie jest kodem produktu; uruchamia się ręcznie, gdy dochodzą nowe rysunki (panele Poziomu 2 najpierw przycina scripts/shadows-panels.mjs):
// Trzeci argument "karty" tnie arkusze CARD_SHEETS do public/drawings/, "ikony" arkusze ICON_SHEETS, a "sklepik"
// arkusze SHOP_SHEETS karty „Sklepik” tamże. IMAGES zmienia katalog obrazków (np. próbka do akceptacji w folderze zmiany).
//   node scripts/shadows-cutout.mjs <katalog z arkuszami koty.jpg, balwanki.jpg, rakiety.jpg, stracharze.jpg>
// Pozy numeruje w kolejności czytania (wiersz po wierszu). `drop` pomija pozę z arkusza (np. psa z arkusza kotów),
// `rotate` obraca pozę (stopnie, zgodnie z ruchem wskazówek), `noses` dorysowuje czubek rakiecie ze ściętym szczytem, `flip` odbija pozę w poziomie, `joins` łączy odcięte części rysunku, `cuts` rozcina stykające się rysunki pionową linią [x, y0, y1] albo odcinkiem [x0, y0, x1, y1] (piksele arkusza).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const SIZE = 400; // bok PNG
const MASK = 64; // bok maski, jak w src/lib/shadows/raster.ts
const GROUP = process.argv[3] ?? "pozy"; // "pozy": pozy Poziomu 4; "rodziny": rodziny Poziomów 2–3 (zmiana shadows-families-from-sheets)
const FLOOR = GROUP === "pozy" ? 0.025 : 0.08; // próg różnicy cieni: Poziom 4 albo MIN_SHADOW_DIFFERENCE z raster.ts
const FILL = 0.92; // jaką część pudełka zajmuje najdłuższy bok pozy

const POSE_SHEETS = [
  { family: "koty", label: "koty", file: "koty.jpg", drop: [], cuts: [], flip: [2] },
  {
    family: "balwanki",
    label: "bałwanki",
    file: "balwanki.jpg",
    drop: [],
    cuts: [
      [600, 1080, 1260],
      [1000, 1000, 1095],
    ],
    grow: 2,
  },
  {
    family: "rakiety",
    label: "rakiety",
    file: "rakiety.jpg",
    drop: [],
    cuts: [],
    rotate: { 6: -40.5 },
    noses: [
      {
        left: [327, 1384],
        right: [440, 1384],
        tip: [384, 1296],
        fill: "#ec6a1f",
        shade: "#d93a2a",
        line: "#2a1a10",
        width: 5,
      },
    ],
  },
  { family: "stracharze", label: "stracharze", file: "stracharze.jpg", drop: [], cuts: [] },
];

// Rodziny Poziomów 2–3: arkusze użytkowniczki N.jpg, 3×3 rysunki. Rodzaj rodziny (rozne / warianty) wybiera kod w src.
const FAMILY_SHEETS = [
  { family: "korony", label: "korony", file: "2.jpg", drop: [], cuts: [] },
  { family: "lokomotywy", label: "lokomotywy", file: "3.jpg", drop: [], cuts: [] },
  { family: "kaktusy", label: "kaktusy", file: "4.jpg", drop: [], cuts: [] },
  { family: "parasole", label: "parasole", file: "5.jpg", drop: [], cuts: [] },
  { family: "ptaki", label: "ptaki", file: "6.jpg", drop: [], cuts: [] },
  { family: "motyle", label: "motyle", file: "7.jpg", drop: [], cuts: [] },
  { family: "czajniki", label: "czajniki", file: "8.jpg", drop: [], cuts: [] },
  { family: "klucze", label: "klucze", file: "9.jpg", drop: [], cuts: [] },
  { family: "dinozaury", label: "dinozaury", file: "10.jpg", drop: [], cuts: [] },
  { family: "auta", label: "auta", file: "11.jpg", drop: [], cuts: [] },
  { family: "lodki", label: "łódki", file: "12.jpg", drop: [], cuts: [] },
  { family: "konewki", label: "konewki", file: "13.jpg", drop: [], cuts: [] },
  { family: "wieze", label: "wieże zamkowe", file: "14.jpg", drop: [], cuts: [] },
  { family: "drzewa", label: "drzewa", file: "15.jpg", drop: [], cuts: [] },
  { family: "roboty", label: "roboty", file: "16.jpg", drop: [], cuts: [[575, 947, 608, 993]], grow: 1 },
  {
    family: "pojazdy-specjalne",
    label: "pojazdy specjalne",
    file: "n1.jpg",
    drop: [],
    cuts: [],
    joins: [[150, 550, 255, 550]],
    floor: 0.025,
  },
  { family: "morskie-kawaii", label: "zwierzątka morskie", file: "n2.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "zwierzatka", label: "zwierzątka", file: "n3.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "psy", label: "psy", file: "n5.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "autka", label: "autka", file: "n6.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "ryby-tropikalne", label: "ryby tropikalne", file: "n7.jpg", drop: [], cuts: [], grow: 3, floor: 0.025 },
  { family: "plaszczki", label: "płaszczki i skorupiaki", file: "n8.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "morskie-wydluzone", label: "zwierzęta morskie", file: "n9.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "chrzaszcze", label: "chrząszcze", file: "n10.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "samoloty", label: "samoloty", file: "n15.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "lody", label: "lody w rożku", file: "n13.jpg", drop: [], cuts: [], floor: 0.025 },
  {
    family: "lampki",
    label: "lampki",
    file: "n14.jpg",
    drop: [],
    cuts: [
      [682, 0, 682, 2048],
      [1365, 0, 1365, 2048],
      [0, 682, 2048, 682],
      [0, 1365, 2048, 1365],
    ],
    floor: 0.025,
  },
  { family: "czapki", label: "czapki", file: "n12.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "buty", label: "buty", file: "n11.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "astronauci", label: "astronauci", file: "n16.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "pilkarze", label: "piłkarze", file: "n17.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "baletnice", label: "baletnice", file: "n18.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "rycerze", label: "rycerze", file: "n19.jpg", drop: [10], cuts: [], floor: 0.025 },
  { family: "dziewczynki", label: "dziewczynki", file: "n20.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "chlopcy", label: "chłopcy", file: "n21.jpg", drop: [], cuts: [], floor: 0.025 },
  { family: "narzedzia", label: "narzędzia", file: "p2.jpg", drop: [], cuts: [], grow: 4, floor: 0.025 },
  { family: "zwierzeta-farma", label: "zwierzęta z farmy", file: "p3.jpg", drop: [], cuts: [], grow: 4, floor: 0.025 },
  {
    family: "zwierzeta-farma-2",
    label: "więcej zwierząt z farmy",
    file: "p4.jpg",
    drop: [],
    cuts: [],
    grow: 4,
    floor: 0.025,
  },
  { family: "plaza", label: "plaża", file: "p5.jpg", drop: [], cuts: [], grow: 8, floor: 0.025 },
  { family: "plac-zabaw", label: "plac zabaw", file: "p6.jpg", drop: [], cuts: [], grow: 4, floor: 0.025 },
  { family: "safari", label: "zwierzęta safari", file: "p8.jpg", drop: [], cuts: [], grow: 4, floor: 0.025 },
  { family: "instrumenty", label: "instrumenty", file: "p9.jpg", drop: [], cuts: [], grow: 4, floor: 0.025 },
  { family: "sport", label: "sprzęt sportowy", file: "p10.jpg", drop: [], cuts: [], grow: 4, floor: 0.025 },
  { family: "szkola", label: "przybory szkolne", file: "p11.jpg", drop: [], cuts: [], grow: 4, floor: 0.025 },
  { family: "meble", label: "meble", file: "p16.jpg", drop: [], cuts: [], grow: 4, floor: 0.025 },
  { family: "ogrod", label: "ogród", file: "ogrod.jpg", drop: [], cuts: [], grow: 4, whiten: true, floor: 0.025 },
  { family: "bajka", label: "bajka", file: "bajka.jpg", drop: [], cuts: [], whiten: true, floor: 0.025 },
  { family: "podroz", label: "podróż", file: "podroz.jpg", drop: [], cuts: [], whiten: true, floor: 0.025 },
  { family: "lisy", label: "lisy", file: "lisy.jpg", drop: [7], cuts: [], whiten: true, floor: 0.025 },
  { family: "zaby", label: "żaby", file: "zaby.jpg", drop: [], cuts: [], whiten: true, floor: 0.025 },
  {
    family: "wiosenne-kwiaty",
    label: "wiosenne kwiaty",
    file: "wiosna-kwiaty.jpg",
    drop: [],
    cuts: [],
    whiten: true,
    floor: 0.025,
  },
  {
    family: "wianki",
    label: "wianki",
    file: "wiosna-wianki.jpg",
    drop: [],
    cuts: [],
    whiten: true,
    holes: true,
    floor: 0.025,
  },
  {
    family: "bociany",
    label: "bociany",
    file: "wiosna-bociany.jpg",
    drop: [],
    cuts: [],
    whiten: true,
    sticker: true,
    floor: 0.025,
  },
  {
    family: "wiosna-polska",
    label: "wiosna",
    file: "wiosna-polska.jpg",
    drop: [2, 3],
    cuts: [],
    whiten: true,
    floor: 0.025,
  },
  // lato (GitHub 563, zmiana gh563-cienie): arkusze Gemini 4×2, context/archive/2026-12-13-gh563-cienie/arkusze/
  {
    family: "lato-plaza",
    label: "lato na plaży",
    file: "lato-L1.jpg",
    drop: [3],
    cuts: [],
    whiten: true,
    floor: 0.025,
  },
  { family: "owoce-lata", label: "owoce lata", file: "lato-L2.jpg", drop: [], cuts: [], whiten: true, floor: 0.025 },
  {
    family: "letnie-rzeczy",
    label: "letnie rzeczy",
    file: "lato-L3.jpg",
    drop: [],
    cuts: [],
    whiten: true,
    floor: 0.025,
  },
  { family: "kapelusze", label: "kapelusze", file: "lato-L4.jpg", drop: [], cuts: [], whiten: true, floor: 0.025 },
  { family: "kraby", label: "kraby", file: "lato-L5.jpg", drop: [], cuts: [], whiten: true, floor: 0.025 },
  // Zwierzęta świata (GitHub 831), arkusz w context/changes/shadows-world-animals/arkusze/. `holes`: prześwity między
  // łapami leniwca a gałęzią, przy pniu koali oraz między łapami kangura.
  {
    family: "zwierzeta-swiata",
    label: "zwierzęta świata",
    file: "zwierzeta-swiata.jpg",
    drop: [],
    cuts: [],
    holes: [
      [965, 276],
      [1063, 309],
      [1153, 314],
      [286, 939],
      [887, 1085],
      [1006, 1211],
    ],
  },
];
// Rysunki kart „Policz”, „Który nie pasuje” i „Od najmniejszego” (zmiana redraw-flat-pictures), arkusze w
// context/archive/2026-12-29-redraw-flat-pictures/arkusze/. `ids` to id zastępowanych płaskich rysunków w kolejności czytania
// arkusza (null pomija rysunek); `holes` to punkty (piksele arkusza) w otworach, np. w uchu kubka.
const CARD_SHEETS = [
  {
    family: "warzywa",
    file: "warzywa.webp",
    ids: ["marchewka", "pomidor", "papryka", "brokul", "cebula", "baklazan", "kukurydza", "rzodkiewka"],
  },
  { family: "mis-owoce", file: "mis-owoce.webp", ids: ["mis", "gruszka", "cytryna", "pomarancza"] },
  {
    family: "ubrania",
    file: "ubrania.webp",
    ids: ["koszulka", "spodnie", "sukienka", "czapka", "skarpeta", "rekawiczka", null],
  },
  {
    family: "kwiaty",
    file: "kwiaty.webp",
    ids: ["tulipan", "stokrotka", "slonecznik", "roza", "dzwonek", "mak", "zonkil", "lawenda"],
  },
  {
    family: "naczynia",
    file: "naczynia.webp",
    ids: ["kubek-stozek", "filizanka", "kubek-dwa-uszy", "dzbanek", "garnuszek"],
    holes: [
      [318, 215],
      [745, 205],
      [905, 208],
      [1170, 208],
      [315, 590],
      [735, 625],
    ],
  },
  { family: "domy", file: "domy.webp", ids: ["domek-komin", null, "domek-wieza"] },
  { family: "rozne", file: "mysz-slimak.png", ids: ["jablko", "mysz", "slimak", "kubek"], holes: [[872, 750]] },
  { family: "kamienica-szalik", file: "kamienica-szalik.webp", ids: ["kamienica", "szalik"] },
].map((sheet) => ({ label: sheet.family, drop: [], cuts: [], floor: 0, ...sheet }));
// Towary karty „Sklepik” (zmiana shop-card): rysunki tylko dla niej, więc bez `replaces`.
const SHOP_SHEETS = [
  {
    family: "owoce-lody",
    file: "owoce-lody.webp",
    ids: ["banan", "truskawki", "arbuz", "borowki", "ananas", "lody-galki", "lody-krecone", "lod-patyk"],
  },
  {
    family: "szkola",
    file: "szkola.webp",
    ids: ["olowek", "ekierka", "klej", null, "pedzelek", "nozyczki", "ksiazka", "plecak"],
    holes: [
      [475, 236],
      [752, 543],
      [831, 597],
      [517, 721],
      [587, 806],
    ],
  },
  {
    family: "zabawki",
    file: "zabawki.webp",
    ids: ["autko", "woz-strazacki", "tyranozaur", "stegozaur", "zaglowka", "robot", "wiaderko", "pilka-nozna"],
    holes: [
      [182, 165],
      [239, 168],
      [451, 103],
      [468, 103],
      [479, 116],
      [495, 115],
      [506, 128],
      [522, 127],
      [532, 140],
      [549, 140],
      [560, 152],
      [576, 152],
      [501, 500],
      [459, 567],
      [567, 571],
      [245, 745],
    ],
  },
  {
    family: "dom-ogrod",
    file: "dom-ogrod.webp",
    ids: ["kaktus-okragly", "kaktus-wysoki", "konewka", "roslinka", "lampka", "parasol", "lotka"],
    holes: [
      [858, 123],
      [935, 185],
      [789, 203],
    ],
  },
  { family: "kredki", file: "kredki.webp", ids: ["kredki"] },
  {
    family: "piekarnia",
    file: "piekarnia.webp",
    ids: ["chleb", "bulka", "rogalik", "paczek", "lizak", "czekolada", "miod", "tort"],
    holes: [[191, 511]],
  },
  {
    family: "zabawki-2",
    file: "zabawki-2.webp",
    ids: ["klocki", "baczek", "jojo", "skakanka", "latawiec", "bebenek", "lalka", "hulajnoga"],
    holes: [
      [897, 96],
      [193, 148],
      [192, 202],
      [219, 471],
      [175, 439],
      [160, 502],
      [177, 520],
    ],
  },
  {
    family: "ubrania",
    file: "ubrania.webp",
    ids: ["trampki", "kalosze", "sweter", "kurtka-zimowa", "kapcie", "pizama", "spodenki", "pasek"],
    holes: [[505, 826]],
  },
  { family: "pluszaki", file: "pluszaki.webp", ids: ["kapibara", "leniwiec", "panda"] },
].map((sheet) => ({ label: sheet.family, drop: [], cuts: [], floor: 0, ...sheet }));
// Rysunki, które zastąpiły proste ikony bez odpowiednika w katalogu (zmiana replace-simple-icons), arkusze w
// context/archive/2026-12-29-replace-simple-icons/arkusze/; `ids` to id ikony.
const ICON_SHEETS = [
  {
    family: "jedzenie-przyroda",
    file: "jedzenie-przyroda.webp",
    ids: ["ser", "babeczka", "pizza", "pisanka", "szyszka", "zoladz", "chmura", "platek"],
    holes: [
      [991, 1595],
      [1055, 1595],
      [959, 1666],
      [1084, 1666],
      [991, 1736],
      [1055, 1736],
    ],
  },
  {
    family: "maszyny",
    file: "maszyny.webp",
    ids: ["traktor", "ciezarowka", "ufo", "planeta", "kurtka", "iglo"],
    holes: [
      [324, 337],
      [424, 324],
      [464, 456],
      [661, 1123],
      [250, 1298],
    ],
  },
  { family: "budowle", file: "budowle.webp", ids: ["latarnia", "wiezowiec", "kosciol", "wiatrak", "pagoda", "blok"] },
].map((sheet) => ({ label: sheet.family, drop: [], cuts: [], floor: 0, ...sheet }));
// Białe szczegóły w czarnej sylwetce tych rysunków, których sam obrys trudno nazwać: piksel obrazka, dla którego `rule`
// jest prawdą, staje się w cieniu przezroczysty (`grow` pogrubia linie, `fill` to
// największa czarna plamka zamieniana na biel, `rects` dodaje prostokąty w pikselach PNG).
// Maska zostaje pełna, bo opisuje obrys.
const luminance = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b;
const SHADOW_DETAILS = {
  ser: { rule: (r, g, b) => luminance(r, g, b) < 172, fill: 900 },
  pisanka: { rule: (r, g, b) => r > 170 && g > 140 && g - b > 16 },
  iglo: { rule: (r, g, b) => luminance(r, g, b) < 178, grow: 1 },
  blok: { rule: (r, _g, b) => b > r + 12 && b > 110, rects: [[186, 300, 29, 46]] },
};
const ONLY = process.env.ONLY?.split(","); // tylko te rodziny; dane idą wtedy do pliku OUT (do wklejenia do pliku danych)
const ICONS = GROUP === "ikony";
const SHOP = GROUP === "sklepik";
const CARDS = GROUP === "karty" || ICONS || SHOP;
const DRAWING_SHEETS = ICONS ? ICON_SHEETS : SHOP ? SHOP_SHEETS : CARD_SHEETS;
const SHEETS = (CARDS ? DRAWING_SHEETS : GROUP === "pozy" ? POSE_SHEETS : FAMILY_SHEETS).filter(
  (sheet) => ONLY === undefined || ONLY.includes(sheet.family),
);
const DATA_FILE = GROUP === "pozy" ? "pozy-z-arkuszy.data.ts" : "rodziny-z-arkuszy.data.ts";
const DATA_NAME = GROUP === "pozy" ? "SHEET_POSE_DATA" : "SHEET_FAMILY_DATA";
const CHANGE = process.env.CHANGE ?? (GROUP === "pozy" ? "shadows-poses-families" : "shadows-level2-families");
const sourceDir = process.argv[2];
if (!sourceDir) {
  console.error("Podaj katalog z arkuszami.");
  process.exit(1);
}
const ROOT = resolve(import.meta.dirname, "..");
const PUBLIC = resolve(ROOT, process.env.IMAGES ?? (CARDS ? "public/drawings" : "public/shadows"));
mkdirSync(PUBLIC, { recursive: true });

/** Praca na pikselach w przeglądarce: znajduje pozy arkusza i zwraca je jako PNG (obrazek, cień) z maską. */
async function cutSheet(page, bytes, config) {
  return page.evaluate(
    async ({ dataUrl, config, SIZE, MASK, FILL }) => {
      const img = await new Promise((ok, fail) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = fail;
        i.src = dataUrl;
      });
      const W = img.naturalWidth;
      const H = img.naturalHeight;
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const cx = cv.getContext("2d", { willReadFrequently: true });
      cx.drawImage(img, 0, 0);
      // `whiten`: arkusze z ramkami siatki (Gemini) — długie ciemne linie (ponad 40% wysokości albo szerokości) są bielone
      if (config.whiten) {
        const idt = cx.getImageData(0, 0, W, H);
        const d = idt.data;
        const dark = (x, y) => {
          const p = (y * W + x) * 4;
          return d[p] < 110 && d[p + 1] < 110 && d[p + 2] < 110;
        };
        const colsL = [];
        const rowsL = [];
        for (let x = 0; x < W; x++) {
          let n = 0;
          for (let y = 0; y < H; y++) if (dark(x, y)) n++;
          if (n > 0.4 * H) colsL.push(x);
        }
        for (let y = 0; y < H; y++) {
          let n = 0;
          for (let x = 0; x < W; x++) if (dark(x, y)) n++;
          if (n > 0.4 * W) rowsL.push(y);
        }
        const paint = (x, y) => {
          if (x < 0 || y < 0 || x >= W || y >= H) return;
          const p = (y * W + x) * 4;
          d[p] = d[p + 1] = d[p + 2] = 255;
        };
        for (const x of colsL) for (let y = 0; y < H; y++) for (let k = -5; k <= 5; k++) paint(x + k, y);
        for (const y of rowsL) for (let x = 0; x < W; x++) for (let k = -5; k <= 5; k++) paint(x, y + k);
        cx.putImageData(idt, 0, 0);
      }
      // `sticker`: rysunki z naklejkową obwódką (biały pas i cienka ciemna linia dookoła). Zewnętrzna linia jest wybielana
      // (ciemne piksele do 8 px od tła połączonego z brzegiem), więc biały pas staje się tłem, a cień ma kształt rysunku
      if (config.sticker) {
        const idt = cx.getImageData(0, 0, W, H);
        const d = idt.data;
        const white = (k) => d[k * 4] >= 238 && d[k * 4 + 1] >= 238 && d[k * 4 + 2] >= 238;
        const out = new Uint8Array(W * H);
        let frontier = [];
        for (let x = 0; x < W; x++) frontier.push(x, (H - 1) * W + x);
        for (let y = 0; y < H; y++) frontier.push(y * W, y * W + W - 1);
        frontier = frontier.filter((k) => white(k));
        for (const k of frontier) out[k] = 1;
        for (const k of frontier) {
          const x = k % W;
          for (const n of [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W]) {
            if (n < 0 || n >= W * H || out[n] || !white(n)) continue;
            out[n] = 1;
            frontier.push(n);
          }
        }
        for (let round = 0; round < 8; round++) {
          const add = [];
          for (let k = 0; k < W * H; k++) {
            if (out[k] || white(k)) continue;
            const x = k % W;
            if (
              (x > 0 && out[k - 1]) ||
              (x < W - 1 && out[k + 1]) ||
              (k >= W && out[k - W]) ||
              (k + W < W * H && out[k + W])
            )
              add.push(k);
          }
          for (const k of add) {
            out[k] = 1;
            d[k * 4] = d[k * 4 + 1] = d[k * 4 + 2] = 255;
          }
        }
        cx.putImageData(idt, 0, 0);
      }
      // poprawki rysunku arkusza: dorysowany czubek (nos) tam, gdzie oryginał ma płaski szczyt
      for (const n of config.noses ?? []) {
        const [lx, ly] = n.left;
        const [rx, ry] = n.right;
        const [tx, ty] = n.tip;
        const cone = new Path2D(
          `M${lx} ${ly + 6} L${lx} ${ly} C${lx + 8} ${ty + 42} ${tx - 24} ${ty + 10} ${tx} ${ty} C${tx + 24} ${ty + 10} ${rx - 8} ${ty + 42} ${rx} ${ry} L${rx} ${ry + 6} Z`,
        );
        cx.fillStyle = n.fill;
        cx.fill(cone);
        const shade = new Path2D(
          `M${tx + 14} ${ty + 12} C${tx + 30} ${ty + 22} ${rx - 6} ${ty + 50} ${rx} ${ry} L${rx} ${ry + 6} L${tx + 20} ${ry + 6} Z`,
        );
        cx.fillStyle = n.shade;
        cx.fill(shade);
        const edge = new Path2D(
          `M${lx} ${ly + 2} C${lx + 8} ${ty + 42} ${tx - 24} ${ty + 10} ${tx} ${ty} C${tx + 24} ${ty + 10} ${rx - 8} ${ty + 42} ${rx} ${ry + 2}`,
        );
        cx.strokeStyle = n.line;
        cx.lineWidth = n.width;
        cx.lineJoin = "round";
        cx.lineCap = "round";
        cx.stroke(edge);
      }
      const src = cx.getImageData(0, 0, W, H).data;
      const isBg = (p) => src[p] >= 238 && src[p + 1] >= 238 && src[p + 2] >= 238;
      // ciemna linia cięcia między stykającymi się rysunkami
      const cut = new Uint8Array(W * H);
      // [x, y0, y1]: pionowa linia; [x0, y0, x1, y1]: odcinek ukośny (rysunki stykające się ukośnie)
      for (const c of config.cuts) {
        if (c.length === 3) {
          const [x, y0, y1] = c;
          for (let y = y0; y <= y1; y++) for (let d = -2; d <= 2; d++) cut[y * W + x + d] = 1;
        } else {
          const [x0, y0, x1, y1] = c;
          const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
          for (let k = 0; k <= steps; k++) {
            const x = Math.round(x0 + ((x1 - x0) * k) / steps);
            const y = Math.round(y0 + ((y1 - y0) * k) / steps);
            for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) cut[(y + dy) * W + x + dx] = 1;
          }
        }
      }
      // maska pierwszego planu, rozszerzona o 12 px, żeby części jednej pozy (ptak na kapeluszu, dym) trzymały się razem
      const R = config.grow ?? 12;
      const fg = new Uint8Array(W * H);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) if (!cut[y * W + x] && !isBg((y * W + x) * 4)) fg[y * W + x] = 1;
      // `joins` [x0, y0, x1, y1]: łączy odcinkiem część rysunku odciętą białym wnętrzem (np. krzyż na białej karetce)
      for (const [x0, y0, x1, y1] of config.joins ?? []) {
        const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let k = 0; k <= steps; k++) {
          const x = Math.round(x0 + ((x1 - x0) * k) / steps);
          const y = Math.round(y0 + ((y1 - y0) * k) / steps);
          fg[y * W + x] = 1;
        }
      }
      const tmp = new Uint8Array(W * H);
      for (let y = 0; y < H; y++) {
        let run = 0;
        for (let x = 0; x < W; x++) {
          run = fg[y * W + x] ? R : run - 1;
          if (run >= 0) tmp[y * W + x] = 1;
        }
        run = 0;
        for (let x = W - 1; x >= 0; x--) {
          run = fg[y * W + x] ? R : run - 1;
          if (run >= 0) tmp[y * W + x] = 1;
        }
      }
      const grown = new Uint8Array(W * H);
      for (let x = 0; x < W; x++) {
        let run = 0;
        for (let y = 0; y < H; y++) {
          run = tmp[y * W + x] ? R : run - 1;
          if (run >= 0) grown[y * W + x] = 1;
        }
        run = 0;
        for (let y = H - 1; y >= 0; y--) {
          run = tmp[y * W + x] ? R : run - 1;
          if (run >= 0) grown[y * W + x] = 1;
        }
      }
      for (let k = 0; k < W * H; k++) if (cut[k]) grown[k] = 0;
      // składowe spójne
      const label = new Int32Array(W * H);
      const comps = [];
      for (let start = 0; start < W * H; start++) {
        if (!grown[start] || label[start]) continue;
        const id = comps.length + 1;
        const stack = [start];
        label[start] = id;
        let x0 = W,
          y0 = H,
          x1 = 0,
          y1 = 0,
          area = 0;
        while (stack.length) {
          const k = stack.pop();
          const x = k % W;
          const y = (k - x) / W;
          area++;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
          for (const n of [k - 1, k + 1, k - W, k + W]) {
            if (n < 0 || n >= W * H || label[n] || !grown[n]) continue;
            if ((n === k - 1 && x === 0) || (n === k + 1 && x === W - 1)) continue;
            label[n] = id;
            stack.push(n);
          }
        }
        if (area > 4000) comps.push({ id, x0, y0, x1, y1 });
      }
      // kolejność czytania: wiersze według środka w pionie
      comps.sort((a, b) => (a.y0 + a.y1) / 2 - (b.y0 + b.y1) / 2);
      const rows = [];
      for (const c of comps) {
        const mid = (c.y0 + c.y1) / 2;
        const row = rows.find((r) => Math.abs(r.mid - mid) < 160);
        if (row) row.items.push(c);
        else rows.push({ mid, items: [c] });
      }
      const ordered = rows.flatMap((r) => r.items.sort((a, b) => a.x0 - b.x0));
      const out = [];
      ordered.forEach((c, index) => {
        if (config.drop.includes(index + 1)) return;
        const w = c.x1 - c.x0 + 1;
        const h = c.y1 - c.y0 + 1;
        // wycinek: tylko piksele tej pozy; reszta jest tłem
        const crop = new Uint8ClampedArray(w * h * 4);
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const s = (c.y0 + y) * W + (c.x0 + x);
            const d = (y * w + x) * 4;
            const own = label[s] === c.id && !cut[s];
            crop[d] = own ? src[s * 4] : 255;
            crop[d + 1] = own ? src[s * 4 + 1] : 255;
            crop[d + 2] = own ? src[s * 4 + 2] : 255;
            crop[d + 3] = 255;
          }
        // tło: biel połączona z brzegiem wycinka (białe wnętrza otoczone konturem zostają)
        const bg = new Uint8Array(w * h);
        const stack = [];
        const push = (x, y) => {
          const k = y * w + x;
          const d = k * 4;
          if (!bg[k] && crop[d] >= 238 && crop[d + 1] >= 238 && crop[d + 2] >= 238) {
            bg[k] = 1;
            stack.push(k);
          }
        };
        for (let x = 0; x < w; x++) {
          push(x, 0);
          push(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          push(0, y);
          push(w - 1, y);
        }
        while (stack.length) {
          const k = stack.pop();
          const x = k % w;
          const y = (k - x) / w;
          if (x > 0) push(x - 1, y);
          if (x < w - 1) push(x + 1, y);
          if (y > 0) push(x, y - 1);
          if (y < h - 1) push(x, y + 1);
        }
        // `holes`: białe wnętrza otoczone rysunkiem, większe niż 3% wycinka (dziura wianka), też są tłem, więc cień ma dziurę
        if (config.holes === true) {
          const seen = new Uint8Array(w * h);
          const white = (k) => crop[k * 4] >= 238 && crop[k * 4 + 1] >= 238 && crop[k * 4 + 2] >= 238;
          for (let s0 = 0; s0 < w * h; s0++) {
            if (bg[s0] || seen[s0] || !white(s0)) continue;
            const comp = [s0];
            seen[s0] = 1;
            for (const k of comp) {
              const x = k % w;
              for (const n of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) {
                if (n < 0 || n >= w * h || bg[n] || seen[n] || !white(n)) continue;
                seen[n] = 1;
                comp.push(n);
              }
            }
            if (comp.length > 0.03 * w * h) for (const k of comp) bg[k] = 1;
          }
        }
        // `holes` jako punkty: biel wokół każdego punktu jest tłem (ucho kubka)
        if (Array.isArray(config.holes))
          for (const [hx, hy] of config.holes) {
            const x = hx - c.x0;
            const y = hy - c.y0;
            if (x < 0 || y < 0 || x >= w || y >= h) continue;
            push(x, y);
            while (stack.length) {
              const k = stack.pop();
              const kx = k % w;
              const ky = (k - kx) / w;
              if (kx > 0) push(kx - 1, ky);
              if (kx < w - 1) push(kx + 1, ky);
              if (ky > 0) push(kx, ky - 1);
              if (ky < h - 1) push(kx, ky + 1);
            }
          }
        // `sticker`: resztki naklejkowej linii (drobne kropki obok rysunku) są tłem, a biała szczelina między nogami też, żeby cień miał przerwę między nogami
        if (config.sticker) {
          const seen = new Uint8Array(w * h);
          const comps = [];
          for (let s0 = 0; s0 < w * h; s0++) {
            if (bg[s0] || seen[s0]) continue;
            const comp = [s0];
            seen[s0] = 1;
            for (const k of comp) {
              const x = k % w;
              for (const n of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) {
                if (n < 0 || n >= w * h || bg[n] || seen[n]) continue;
                seen[n] = 1;
                comp.push(n);
              }
            }
            comps.push(comp);
          }
          const biggest = Math.max(...comps.map((c) => c.length));
          const whiteAt = (k) => crop[k * 4] >= 238 && crop[k * 4 + 1] >= 238 && crop[k * 4 + 2] >= 238;
          for (const comp of comps) {
            if (comp.length === biggest) continue;
            const meanY = comp.reduce((sum, k) => sum + Math.floor(k / w), 0) / comp.length;
            const allWhite = comp.every(whiteAt);
            if (comp.length < 0.01 * w * h && (!allWhite || meanY > 0.6 * h)) for (const k of comp) bg[k] = 1;
          }
          // biel poniżej 68% wysokości (szczelina między nogami) jest tłem; nogi są czerwone, więc nic z rysunku nie ginie
          for (let y = Math.floor(0.68 * h); y < h; y++)
            for (let x = 0; x < w; x++) if (whiteAt(y * w + x)) bg[y * w + x] = 1;
        }
        // alfa z wygładzonym brzegiem (średnia 3×3)
        const alpha = new Float32Array(w * h);
        for (let k = 0; k < w * h; k++) alpha[k] = bg[k] ? 0 : 255;
        const soft = new Float32Array(w * h);
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            let sum = 0;
            let n = 0;
            for (let dy = -1; dy <= 1; dy++)
              for (let dx = -1; dx <= 1; dx++) {
                const xx = x + dx;
                const yy = y + dy;
                if (xx < 0 || yy < 0 || xx >= w || yy >= h) {
                  n++;
                  continue;
                }
                sum += alpha[yy * w + xx];
                n++;
              }
            soft[y * w + x] = alpha[y * w + x] === 0 ? Math.min(sum / n, 255) * 0.6 : sum / n;
          }
        // obwiednia widocznych pikseli
        let bx0 = w,
          by0 = h,
          bx1 = 0,
          by1 = 0;
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++)
            if (!bg[y * w + x]) {
              if (x < bx0) bx0 = x;
              if (x > bx1) bx1 = x;
              if (y < by0) by0 = y;
              if (y > by1) by1 = y;
            }
        let bw = bx1 - bx0 + 1;
        let bh = by1 - by0 + 1;
        let scale = (SIZE * FILL) / Math.max(bw, bh);
        // obrazek w kwadracie z przezroczystym tłem
        let piece = document.createElement("canvas");
        let pw = w;
        let ph = h;
        piece.width = w;
        piece.height = h;
        const pc = piece.getContext("2d");
        const pd = pc.createImageData(w, h);
        for (let k = 0; k < w * h; k++) {
          pd.data[k * 4] = crop[k * 4];
          pd.data[k * 4 + 1] = crop[k * 4 + 1];
          pd.data[k * 4 + 2] = crop[k * 4 + 2];
          pd.data[k * 4 + 3] = soft[k];
        }
        pc.putImageData(pd, 0, 0);
        const angle = config.rotate?.[index + 1];
        if (angle) {
          // obrót o `angle` stopni (dodatni zgodnie z ruchem wskazówek), np. rakieta lecąca na ukos staje pionowo
          const D = Math.ceil(Math.hypot(w, h));
          const rc = document.createElement("canvas");
          rc.width = D;
          rc.height = D;
          const rctx = rc.getContext("2d", { willReadFrequently: true });
          rctx.translate(D / 2, D / 2);
          rctx.rotate((angle * Math.PI) / 180);
          rctx.drawImage(piece, -w / 2, -h / 2);
          const rd = rctx.getImageData(0, 0, D, D).data;
          let rx0 = D;
          let ry0 = D;
          let rx1 = 0;
          let ry1 = 0;
          for (let y = 0; y < D; y++)
            for (let x = 0; x < D; x++)
              if (rd[(y * D + x) * 4 + 3] > 60) {
                if (x < rx0) rx0 = x;
                if (x > rx1) rx1 = x;
                if (y < ry0) ry0 = y;
                if (y > ry1) ry1 = y;
              }
          piece = rc;
          pw = D;
          ph = D;
          bx0 = rx0;
          by0 = ry0;
          bw = rx1 - rx0 + 1;
          bh = ry1 - ry0 + 1;
          scale = (SIZE * FILL) / Math.max(bw, bh);
        }
        const pic = document.createElement("canvas");
        pic.width = SIZE;
        pic.height = SIZE;
        const ctx = pic.getContext("2d", { willReadFrequently: true });
        ctx.imageSmoothingQuality = "high";
        const dx = (SIZE - bw * scale) / 2 - bx0 * scale;
        const dy = (SIZE - bh * scale) / 2 - by0 * scale;
        ctx.drawImage(piece, 0, 0, pw, ph, dx, dy, pw * scale, ph * scale);
        if (config.flip?.includes(index + 1)) {
          // odbicie w poziomie, żeby poza patrzyła w tę samą stronę co pozostałe w rodzinie
          const mirrored = document.createElement("canvas");
          mirrored.width = SIZE;
          mirrored.height = SIZE;
          const mc = mirrored.getContext("2d");
          mc.translate(SIZE, 0);
          mc.scale(-1, 1);
          mc.drawImage(pic, 0, 0);
          ctx.clearRect(0, 0, SIZE, SIZE);
          ctx.drawImage(mirrored, 0, 0);
        }
        // cień: ten sam kształt w czerni
        const data = ctx.getImageData(0, 0, SIZE, SIZE);
        const sh = document.createElement("canvas");
        sh.width = SIZE;
        sh.height = SIZE;
        const sc = sh.getContext("2d");
        const sd = sc.createImageData(SIZE, SIZE);
        for (let k = 0; k < SIZE * SIZE; k++) {
          sd.data[k * 4] = 17;
          sd.data[k * 4 + 1] = 17;
          sd.data[k * 4 + 2] = 17;
          sd.data[k * 4 + 3] = data.data[k * 4 + 3];
        }
        sc.putImageData(sd, 0, 0);
        // maska 64×64: komórka jest cieniem, gdy co najmniej połowa jej pikseli jest widoczna
        const cell = SIZE / MASK;
        let hex = "";
        let nibble = 0;
        let bits = 0;
        for (let my = 0; my < MASK; my++)
          for (let mx = 0; mx < MASK; mx++) {
            let on = 0;
            let total = 0;
            for (let y = Math.floor(my * cell); y < Math.floor((my + 1) * cell); y++)
              for (let x = Math.floor(mx * cell); x < Math.floor((mx + 1) * cell); x++) {
                total++;
                if (data.data[(y * SIZE + x) * 4 + 3] >= 128) on++;
              }
            nibble = (nibble << 1) | (on * 2 >= total ? 1 : 0);
            if (++bits === 4) {
              hex += nibble.toString(16);
              nibble = 0;
              bits = 0;
            }
          }
        out.push({
          source: index + 1,
          picture: pic.toDataURL("image/png"),
          shadow: sh.toDataURL("image/png"),
          mask: hex,
          box: [c.x0, c.y0, c.x1, c.y1],
        });
      });
      return { found: ordered.length, poses: out };
    },
    { dataUrl: `data:image/jpeg;base64,${bytes.toString("base64")}`, config, SIZE, MASK, FILL },
  );
}

/** Czarna sylwetka z wyciętymi szczegółami (`SHADOW_DETAILS`), jako PNG. */
async function detailedShadow(picture, shadow, { rule, grow = 0, fill = 60, rects = [] }) {
  const pixels = (png) => sharp(png).ensureAlpha().raw().toBuffer();
  const [color, black] = await Promise.all([pixels(picture), pixels(shadow)]);
  const around = (k) => [k - 1, k + 1, k - SIZE, k + SIZE];
  // wnętrze: bez pasa przy brzegu, żeby kontur rysunku nie zjadł obrysu
  let inside = Uint8Array.from({ length: SIZE * SIZE }, (_, k) => (black[k * 4 + 3] >= 128 ? 1 : 0));
  for (let round = 0; round < 9; round++)
    inside = inside.map((on, k) => (on && around(k).every((n) => inside[n]) ? 1 : 0));
  let cut = inside.map((on, k) => (on && rule(color[k * 4], color[k * 4 + 1], color[k * 4 + 2]) ? 1 : 0));
  for (let round = 0; round < grow; round++)
    cut = cut.map((on, k) => (on || (inside[k] && around(k).some((n) => cut[n])) ? 1 : 0));
  // drobne plamki przyjmują kolor otoczenia (cień w dziurze sera, przebłysk w szybie)
  const seen = new Uint8Array(SIZE * SIZE);
  for (let start = 0; start < SIZE * SIZE; start++) {
    if (seen[start]) continue;
    const value = cut[start];
    const spot = [start];
    seen[start] = 1;
    for (const k of spot)
      for (const n of around(k))
        if (n >= 0 && n < SIZE * SIZE && !seen[n] && cut[n] === value) {
          seen[n] = 1;
          spot.push(n);
        }
    if (spot.length < (value ? 12 : fill)) for (const k of spot) cut[k] = 1 - value;
  }
  for (const [x, y, w, h] of rects) for (let yy = y; yy < y + h; yy++) cut.fill(1, yy * SIZE + x, yy * SIZE + x + w);
  const soft = await sharp(Buffer.from(cut.map((on) => on * 255)), { raw: { width: SIZE, height: SIZE, channels: 1 } })
    .blur(0.9)
    .extractChannel(0)
    .raw()
    .toBuffer();
  for (let k = 0; k < SIZE * SIZE; k++) black[k * 4 + 3] = Math.round((black[k * 4 + 3] * (255 - soft[k])) / 255);
  return sharp(black, { raw: { width: SIZE, height: SIZE, channels: 4 } })
    .png()
    .toBuffer();
}

const unhex = (hex) => {
  const bits = [];
  for (const ch of hex) {
    const n = parseInt(ch, 16);
    bits.push(!!(n & 8), !!(n & 4), !!(n & 2), !!(n & 1));
  }
  return bits;
};
const difference = (a, b) => {
  let xor = 0;
  let union = 0;
  for (let k = 0; k < a.length; k++) {
    if (a[k] !== b[k]) xor++;
    if (a[k] || b[k]) union++;
  }
  return union === 0 ? 0 : xor / union;
};
const mirror = (mask) => mask.map((_, k) => mask[Math.floor(k / MASK) * MASK + (MASK - 1 - (k % MASK))]);

const browser = await chromium.launch();
const page = await browser.newPage();
const families = [];
for (const sheet of SHEETS) {
  const { found, poses } = await cutSheet(page, readFileSync(resolve(sourceDir, sheet.file)), sheet);
  console.log(`${sheet.family}: znaleziono ${found} rysunków, po pominięciu ${poses.length}`);
  poses.forEach((p) => console.log(`  ${p.source}: ${p.box.join(",")}`));
  // zostaw tylko pozy o wyraźnie różnych cieniach: odpada ta z najbliższą parą, aż próg jest spełniony
  let kept = poses.map((p) => ({ ...p, bits: unhex(p.mask) }));
  const dropped = [];
  for (;;) {
    let worst = null;
    for (let i = 0; i < kept.length; i++)
      for (let j = 0; j < kept.length; j++) {
        if (i === j) continue;
        const d =
          GROUP === "pozy"
            ? Math.min(difference(kept[i].bits, kept[j].bits), difference(mirror(kept[i].bits), kept[j].bits))
            : difference(kept[i].bits, kept[j].bits);
        if (d < (sheet.floor ?? FLOOR) && (worst === null || d < worst.d)) worst = { i, j, d };
      }
    if (worst === null) break;
    dropped.push(kept[worst.j].source);
    kept = kept.filter((_, k) => k !== worst.j);
  }
  if (dropped.length) console.log(`  odpadają (za podobny cień): ${dropped.join(", ")}`);
  let min = 1;
  let minMirror = 1;
  for (let i = 0; i < kept.length; i++)
    for (let j = 0; j < kept.length; j++) {
      if (i === j) continue;
      if (i < j) min = Math.min(min, difference(kept[i].bits, kept[j].bits));
      minMirror = Math.min(minMirror, difference(mirror(kept[i].bits), kept[j].bits));
    }
  console.log(`  ${kept.length} póz, najmniejsza różnica ${min.toFixed(3)}, z odbiciem ${minMirror.toFixed(3)}`);
  families.push({ ...sheet, kept });
}

// pliki PNG i dane
if (CARDS) {
  const save = (name, url) => writeFileSync(resolve(PUBLIC, name), Buffer.from(url.split(",")[1], "base64"));
  const data = [];
  let count = 0;
  for (const sheet of families) {
    if (sheet.kept.length !== sheet.ids.filter(Boolean).length && sheet.kept.length !== sheet.ids.length)
      throw new Error(`${sheet.family}: ${sheet.kept.length} rysunków, oczekiwano ${sheet.ids.length}`);
    for (const pose of sheet.kept) {
      const replaces = sheet.ids[pose.source - 1];
      if (!replaces) continue;
      const id = `${replaces}-2`;
      save(`${id}.png`, pose.picture);
      save(`${id}-cien.png`, pose.shadow);
      if (ICONS && SHADOW_DETAILS[replaces]) {
        const [picture, shadow] = [`${id}.png`, `${id}-cien.png`].map((name) => resolve(PUBLIC, name));
        writeFileSync(
          shadow,
          await detailedShadow(readFileSync(picture), readFileSync(shadow), SHADOW_DETAILS[replaces]),
        );
      }
      data.push("  {", `    id: "${id}",`);
      if (!SHOP) data.push(`    replaces: "${replaces}",`);
      data.push(`    mask: "${pose.mask}",`, "  },");
      count++;
    }
  }
  const dataFile = SHOP
    ? "src/lib/shop/pictures.data.ts"
    : `src/lib/drawings/${ICONS ? "icon-pictures.data.ts" : "pictures.data.ts"}`;
  const out = process.env.OUT ?? resolve(ROOT, dataFile);
  mkdirSync(resolve(out, ".."), { recursive: true });
  const shopHead = [
    "// Wygenerowane przez scripts/shadows-cutout.mjs (zmiana shop-card); nie edytować ręcznie.",
    "export const SHOP_DRAWING_DATA = [",
  ];
  const cardHead = ICONS
    ? [
        "// Wygenerowane przez scripts/shadows-cutout.mjs (zmiana replace-simple-icons); nie edytować ręcznie.",
        "// `replaces` to id prostej ikony, którą ten obrazek zastąpił.",
        "export const ICON_DRAWING_DATA = [",
      ]
    : [
        "// Wygenerowane przez scripts/shadows-cutout.mjs (zmiana redraw-flat-pictures); nie edytować ręcznie.",
        "// `replaces` to id płaskiego rysunku z katalogu „Cienie”, który ten obrazek zastępuje w trzech kartach.",
        "export const CARD_DRAWING_DATA = [",
      ];
  const head = SHOP ? shopHead : cardHead;
  writeFileSync(out, [...head, ...data, "] as const;", ""].join("\n"));
  console.log(`rysunków kart: ${count}`);
  await browser.close();
  process.exit(0);
}
const lines = [
  `// Wygenerowane przez scripts/shadows-cutout.mjs (zmiana ${CHANGE}); nie edytować ręcznie.`,
  "// Maska to 64×64 bity cienia (1 = cień) jako 1024 znaki szesnastkowe, wiersz po wierszu, w pudełku 100×100.",
  `export const ${DATA_NAME} = [`,
];
for (const family of families) {
  lines.push(
    `  {`,
    `    id: ${JSON.stringify(family.family)},`,
    `    label: ${JSON.stringify(family.label)},`,
    `    poses: [`,
  );
  family.kept.forEach((pose, n) => {
    const id = `${family.family}-${n + 1}`;
    const save = (name, url) => writeFileSync(resolve(PUBLIC, name), Buffer.from(url.split(",")[1], "base64"));
    save(`${id}.png`, pose.picture);
    save(`${id}-cien.png`, pose.shadow);
    lines.push(
      `      {`,
      `        id: ${JSON.stringify(id)},`,
      `        label: ${JSON.stringify(`${family.label} ${n + 1}`)},`,
      `        mask: ${JSON.stringify(pose.mask)},`,
      `      },`,
    );
  });
  lines.push(`    ],`, `  },`);
}
lines.push("] as const;", "");
writeFileSync(process.env.OUT ?? resolve(ROOT, "src/lib/shadows/pictures", DATA_FILE), lines.join("\n"));

// arkusz kontrolny: obrazek nad cieniem
const cell = 150;
const cols = Math.max(...families.map((f) => f.kept.length));
const html = `<body style="margin:0;background:#fff;font:12px Arial"><div style="padding:8px">${families
  .map(
    (f) =>
      `<div style="margin-bottom:10px"><b>${f.label}</b> (${f.kept.length})<div style="display:flex;gap:4px">${f.kept
        .map(
          (_, n) =>
            `<div style="width:${cell}px;text-align:center"><img src="file:///${PUBLIC.replaceAll("\\", "/")}/${f.family}-${n + 1}.png" width="${cell}"><br><img src="file:///${PUBLIC.replaceAll("\\", "/")}/${f.family}-${n + 1}-cien.png" width="${cell}"><br>${n + 1}</div>`,
        )
        .join("")}</div></div>`,
  )
  .join("")}</div></body>`;
const sheetPath = resolve(ROOT, `context/changes/${CHANGE}/poses.html`);
writeFileSync(sheetPath, html);
const view = await browser.newPage({ viewport: { width: cols * (cell + 4) + 16, height: 1000 }, deviceScaleFactor: 1 });
await view.goto(`file:///${sheetPath.replaceAll("\\", "/")}`);
await view.screenshot({ path: resolve(ROOT, `context/changes/${CHANGE}/poses.png`), fullPage: true });
await browser.close();
