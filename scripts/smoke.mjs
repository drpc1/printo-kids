// Smoke test: the product pages (/ card catalog, /maze maze generator, /symmetry symmetry generator, /sequences sequence generator, /sudoku sudoku generator, /nonogram nonogram generator, /dictation graphic dictation generator, /how-it-works how it works page) are served, the old Polish card paths redirect, the pages answer under /pl/ and under every translated language (TRANSLATIONS) with lang and canonical, and the starter account routes are gone.
// Zero dependencies on purpose. Run against a live server: BASE_URL=http://localhost:4321 node scripts/smoke.mjs

const BASE_URL = process.env.BASE_URL ?? "http://localhost:4321";
const CATALOG_SENTENCE = "Wybierz rodzaj karty i wydrukuj ją na kartce A4.";
const HOME_SENTENCE = "Wygeneruj kartę „Labirynt” i wydrukuj ją na kartce A4.";
const SYMMETRY_SENTENCE = "Wygeneruj kartę „Symetria” i wydrukuj ją na kartce A4.";
const SEQUENCE_SENTENCE = "Wygeneruj kartę „Sekwencje” i wydrukuj ją na kartce A4.";
const SUDOKU_SENTENCE = "Wygeneruj kartę „Sudoku” i wydrukuj ją na kartce A4.";
const NONOGRAM_SENTENCE = "Wygeneruj kartę „Nonogram” i wydrukuj ją na kartce A4.";
const DICTATION_SENTENCE = "Wygeneruj kartę „Dyktando graficzne” i wydrukuj ją na kartce A4.";

// Every language apart from Polish: the sentence of its catalog and a part of the sentence under the heading of every
// card page. A new language adds a line here.
const TRANSLATIONS = [
  { id: "en", lang: "en-GB", catalog: "Choose a card and print it.", card: "and print it on A4 paper." },
  {
    id: "de",
    lang: "de-DE",
    catalog: "Wähle ein Arbeitsblatt und drucke es auf A4 aus.",
    card: "und drucke es auf A4 aus.",
  },
  { id: "es", lang: "es-ES", catalog: "Elige un tipo de ficha e imprímela en A4.", card: "e imprímela en A4." },
  {
    id: "fr",
    lang: "fr-FR",
    catalog: "Choisissez une fiche et imprimez-la au format A4.",
    card: "et imprimez-la au format A4.",
  },
  { id: "pt", lang: "pt-PT", catalog: "Escolha um tipo de ficha e imprima-a em A4.", card: "e imprima-a em A4." },
];

async function request(path) {
  const response = await fetch(BASE_URL + path, { redirect: "manual" });
  const body = await response.text();
  return { status: response.status, body, location: response.headers.get("location") };
}

function locationPath(location) {
  if (!location) return "";
  const absolute = /^https?:\/\/[^/?#]*/i.exec(location);
  const path = absolute ? location.slice(absolute[0].length) : location;
  const pathname = path.split(/[?#]/, 1)[0];
  return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

/** Every card page linked from the catalog at `catalog`, each with whether it answers 200 with `sentence`. */
async function cardPages(catalog, sentence) {
  const home = await request(catalog);
  const hrefs = [...home.body.matchAll(/<a[^>]*data-card-title[^>]*>/g)]
    .map((tag) => /href="([^"]+)"/.exec(tag[0])?.[1])
    .filter((href) => href !== undefined);
  const results = [];
  for (const href of hrefs) {
    const page = await request(href);
    results.push({ href, ok: page.status === 200 && page.body.includes(sentence) });
  }
  return { status: results.length, results };
}

/** The steps of one translated language: its catalog, the maze page and every card page of its catalog. */
function translationSteps({ id, lang, catalog, card }) {
  const html = `<html lang="${lang}"`;
  return [
    [
      `/${id}/maze is served in its language`,
      () => request(`/${id}/maze`),
      (actual) => actual.status === 200 && actual.body.includes(html),
      `200 and lang="${lang}"`,
    ],
    [
      `/${id}/ renders its card catalog`,
      () => request(`/${id}/`),
      (actual) => actual.status === 200 && actual.body.includes(catalog) && actual.body.includes(html),
      `200, ${catalog} and lang="${lang}"`,
    ],
    [
      `every card page of the /${id}/ catalog is served with its sentence`,
      () => cardPages(`/${id}/`, card),
      (actual) =>
        actual.results.length > 0 && actual.results.every((result) => result.ok && result.href.startsWith(`/${id}/`)),
      `at least one card under /${id}/, each answering 200 with "${card}"`,
    ],
  ];
}

const steps = [
  [
    "home renders the card catalog sentence",
    () => request("/"),
    (actual) => actual.status === 200 && actual.body.includes(CATALOG_SENTENCE),
    `200 and ${CATALOG_SENTENCE}`,
  ],
  [
    "labirynt renders the worksheet sentence",
    () => request("/maze"),
    (actual) => actual.status === 200 && actual.body.includes(HOME_SENTENCE),
    `200 and ${HOME_SENTENCE}`,
  ],
  [
    "symetria renders the worksheet sentence",
    () => request("/symmetry"),
    (actual) => actual.status === 200 && actual.body.includes(SYMMETRY_SENTENCE),
    `200 and ${SYMMETRY_SENTENCE}`,
  ],
  [
    "sekwencje renders the worksheet sentence",
    () => request("/sequences"),
    (actual) => actual.status === 200 && actual.body.includes(SEQUENCE_SENTENCE),
    `200 and ${SEQUENCE_SENTENCE}`,
  ],
  [
    "sudoku renders the worksheet sentence",
    () => request("/sudoku"),
    (actual) => actual.status === 200 && actual.body.includes(SUDOKU_SENTENCE),
    `200 and ${SUDOKU_SENTENCE}`,
  ],
  [
    "nonogram renders the worksheet sentence",
    () => request("/nonogram"),
    (actual) => actual.status === 200 && actual.body.includes(NONOGRAM_SENTENCE),
    `200 and ${NONOGRAM_SENTENCE}`,
  ],
  [
    "dyktando renders the worksheet sentence",
    () => request("/dictation"),
    (actual) => actual.status === 200 && actual.body.includes(DICTATION_SENTENCE),
    `200 and ${DICTATION_SENTENCE}`,
  ],
  [
    "jak to działa renders its heading",
    () => request("/how-it-works"),
    (actual) => actual.status === 200 && actual.body.includes("Jak to działa"),
    "200 and Jak to działa",
  ],
  [
    "/pl/ renders the Polish card catalog",
    () => request("/pl/"),
    (actual) =>
      actual.status === 200 && actual.body.includes(CATALOG_SENTENCE) && actual.body.includes('<html lang="pl"'),
    `200, ${CATALOG_SENTENCE} and lang="pl"`,
  ],
  [
    "/pl/maze renders the Polish worksheet sentence",
    () => request("/pl/maze"),
    (actual) => actual.status === 200 && actual.body.includes(HOME_SENTENCE) && actual.body.includes('<html lang="pl"'),
    `200, ${HOME_SENTENCE} and lang="pl"`,
  ],
  [
    "/xx/maze is a 404 page with content",
    () => request("/xx/maze"),
    (actual) => actual.status === 404 && actual.body.trim().length > 0,
    "404 with a non-empty body",
  ],
  [
    "/pl/100%25 is a 404 page, not a server error",
    () => request("/pl/100%25"),
    (actual) => actual.status === 404 && actual.body.trim().length > 0,
    "404 with a non-empty body",
  ],
  [
    "/maze points its canonical at /pl/maze",
    () => request("/maze"),
    (actual) => actual.status === 200 && /<link[^>]*rel="canonical"[^>]*href="[^"]*\/pl\/maze"/.test(actual.body),
    'rel="canonical" on /pl/maze',
  ],
  [
    "labirynt redirects to /maze",
    () => request("/labirynt"),
    (actual) => actual.status === 301 && locationPath(actual.location) === "/maze",
    "301 and Location path /maze",
  ],
  [
    "symetria redirects to /symmetry",
    () => request("/symetria"),
    (actual) => actual.status === 301 && locationPath(actual.location) === "/symmetry",
    "301 and Location path /symmetry",
  ],
  [
    "sekwencje redirects to /sequences",
    () => request("/sekwencje"),
    (actual) => actual.status === 301 && locationPath(actual.location) === "/sequences",
    "301 and Location path /sequences",
  ],
  [
    "dyktando redirects to /dictation",
    () => request("/dyktando"),
    (actual) => actual.status === 301 && locationPath(actual.location) === "/dictation",
    "301 and Location path /dictation",
  ],
  [
    "every catalog card page is served with its worksheet sentence",
    () => cardPages("/", "i wydrukuj"),
    (actual) => actual.results.length > 0 && actual.results.every((result) => result.ok),
    'at least one catalog card, each answering 200 with "i wydrukuj"',
  ],
  ...TRANSLATIONS.flatMap(translationSteps),
  ["signin is not served", () => request("/auth/signin"), (actual) => actual.status === 404, "404"],
  ["signup is not served", () => request("/auth/signup"), (actual) => actual.status === 404, "404"],
  ["confirm-email is not served", () => request("/auth/confirm-email"), (actual) => actual.status === 404, "404"],
  ["dashboard is not served", () => request("/dashboard"), (actual) => actual.status === 404, "404"],
];

let failed = 0;
for (const [name, run, ok, expected] of steps) {
  const actual = await run();
  const passed = ok(actual);
  console.log(`${passed ? "PASS" : "FAIL"}  ${name}  -> ${actual.status}`);
  if (!passed) {
    failed++;
    console.log(`      expected ${expected}`);
  }
}

console.log(failed ? `\n${failed} step(s) failed` : "\nAll smoke steps passed");
process.exit(failed ? 1 : 0);
