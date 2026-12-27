// Builds arkusz-hiszpanski.xlsx, the sheet a reader from Spain fills in, from the rows of scripts/translation-review.mjs.
// Run from the repo root:
//   node --experimental-strip-types scripts/translation-review.mjs --language=es --rows=rows.tmp.json
//   node scripts/translation-review-xlsx.mjs rows.tmp.json
import { Buffer } from "node:buffer";
import { readFileSync, writeFileSync } from "node:fs";
import { URL } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";

const STAGING = "https://printo-kids-staging.printokids.workers.dev";
const OUTPUT = new URL("../context/changes/spanish-version/arkusz-hiszpanski.xlsx", import.meta.url);
const rows = JSON.parse(readFileSync(process.argv[2], "utf8"));

const AREAS = {
  speech: "Frases que lee el altavoz",
  sheet: "Textos impresos en la ficha",
  common: "Pie de página y navegación",
  catalog: "Catálogo de fichas",
  cardPage: "Página de una ficha",
  levels: "Niveles, modos, categorías, monedas",
  characters: "Personajes",
  profile: "Perfil del niño",
  play: "Juego en pantalla",
  pages: "Descripciones de las fichas",
  howItWorks: "Página «Cómo funciona»",
};
const PLACES = { ekran: "pantalla", druk: "papel", głośnik: "altavoz" };

const START = [
  ["PrintoKids: revisión de los textos en español", "PrintoKids: sprawdzenie tekstów po hiszpańsku"],
  [
    "PrintoKids crea fichas para niños de preescolar y primeros cursos (laberintos, sudokus, grafomotricidad y más). Los padres las imprimen o dejan que el niño las resuelva en pantalla.",
    "PrintoKids tworzy karty zadań dla dzieci w wieku przedszkolnym i wczesnoszkolnym (labirynty, sudoku, szlaczki i inne). Rodzice je drukują albo dają dziecku na ekranie.",
  ],
  [
    "El original está en polaco. El español es una traducción automática que todavía no ha revisado nadie de España. Queremos que suene natural en España, no en América Latina. Tratamos de «tú» tanto al niño como a los padres.",
    "Oryginał jest po polsku. Hiszpański to tłumaczenie maszynowe, którego nie sprawdził jeszcze nikt z Hiszpanii. Ma brzmieć naturalnie w Hiszpanii, a nie w Ameryce Łacińskiej. Do dziecka i do rodzica mówimy na „ty”.",
  ],
  [
    "1. Hoja «Textos»: lee la columna «Español». Si un texto está bien, deja vacía la celda amarilla. Si no, escribe ahí el texto nuevo completo. En «Comentario» puedes explicar el motivo. Las columnas en inglés y polaco son solo de ayuda.",
    "1. Arkusz „Textos”: czytaj kolumnę „Español”. Jeśli tekst jest dobry, zostaw żółte pole puste. Jeśli nie, wpisz tam cały nowy tekst. W „Comentario” możesz podać powód. Kolumny po angielsku i po polsku to tylko pomoc.",
  ],
  [
    "2. Hoja «Preguntas»: responde brevemente en la celda amarilla.",
    "2. Arkusz „Preguntas”: odpowiedz krótko w żółtym polu.",
  ],
  [
    "3. Los enlaces abren la página de prueba. Genera allí algunas fichas y prueba también «Resolver en pantalla».",
    "3. Linki otwierają stronę testową. Wygeneruj tam kilka kart i wypróbuj też „Resolver en pantalla”.",
  ],
  [
    "4. Los textos impresos tienen poco espacio. Respeta el máximo de caracteres de la columna «Máximo».",
    "4. Teksty drukowane mają mało miejsca. Nie przekraczaj liczby znaków z kolumny „Máximo”.",
  ],
  [
    "5. No cambies lo que está entre llaves, como {name} o {count}: la página pone ahí un nombre o un número. «1:», «millones:» y «varios:» son las formas para el singular y el plural; cada una se corrige por separado.",
    "5. Nie zmieniaj tego, co jest w nawiasach klamrowych, np. {name} albo {count}: strona wstawia tam imię albo liczbę. „1:”, „millones:” i „varios:” to formy liczby pojedynczej i mnogiej; każdą poprawia się osobno.",
  ],
  [
    "6. No cambies el orden de las filas ni la columna «ID». ¡Muchas gracias!",
    "6. Nie zmieniaj kolejności wierszy ani kolumny „ID”. Bardzo dziękujemy!",
  ],
];

const QUESTIONS = [
  [
    "¿Hay alguna palabra o frase que suene a español de América y no de España?",
    "Czy któreś słowo albo zdanie brzmi po latynosku, a nie jak w Hiszpanii?",
  ],
  [
    "Reloj de 24 horas: ¿«de la tarde» es correcto a las 13:00, y también a las 19:00 y a las 20:00? ¿O dirías «del mediodía» o «de la noche»?",
    "Zegar 24-godzinny: czy „de la tarde” pasuje przy 13, a także przy 19 i 20? Czy lepiej „del mediodía” albo „de la noche”?",
  ],
  [
    "Reloj de 24 horas: ¿«de la madrugada» es natural para un niño a la 1:00, las 2:00 y las 3:00?",
    "Czy „de la madrugada” przy 1, 2 i 3 w nocy jest naturalne dla dziecka?",
  ],
  [
    "En los laberintos, el punto de salida se llama «Inicio» y el final «Meta». ¿Los entiende un niño? Evitamos «Salida» porque también significa la salida del laberinto.",
    "W labiryntach start to „Inicio”, a koniec „Meta”. Czy dziecko to zrozumie? Nie używamy „Salida”, bo znaczy też wyjście z labiryntu.",
  ],
  [
    "Las fichas usan «·» para multiplicar y «:» para dividir. ¿Los conoce un niño de primero o segundo de primaria, o en el colegio se usan «×» y «÷»?",
    "Karty mają „·” jako mnożenie i „:” jako dzielenie. Czy zna je dziecko z pierwszej albo drugiej klasy, czy w szkole używa się „×” i „÷”?",
  ],
  [
    "¿«Grafomotricidad» es un buen nombre para la ficha en la que el niño repasa y continúa cenefas? ¿Lo entienden los padres?",
    "Czy „Grafomotricidad” to dobra nazwa karty ze szlaczkami? Czy rodzice ją rozumieją?",
  ],
  [
    "¿Usarían unos padres las palabras «cenefa» (el dibujo que se repite) y «pauta» (las líneas del cuaderno)?",
    "Czy rodzic użyłby słów „cenefa” (szlaczek) i „pauta” (liniatura w zeszycie)?",
  ],
  [
    "La ficha «Sigue las flechas» tiene dos modos: seguir las flechas dadas o escribir con flechas el camino más corto. ¿Sirve el nombre para los dos?",
    "Karta „Sigue las flechas” ma dwa tryby: iść za podanymi strzałkami albo zapisać strzałkami najkrótszą drogę. Czy nazwa pasuje do obu?",
  ],
  [
    "¿Suena raro algún otro nombre de ficha? «Dónde hay más dinero», «Busca el intruso», «De menor a mayor», «Dictado gráfico», «Laberinto numérico», «Crucigrama matemático».",
    "Czy któraś z pozostałych nazw brzmi dziwnie? (Kto ma więcej, Który nie pasuje, Od najmniejszego, Dyktando graficzne, Labirynt liczbowy, Krzyżówka matematyczna)",
  ],
  [
    "En el nonograma fácil llamamos «pistas» a las marcas que hay junto a cada fila. ¿Es la palabra adecuada?",
    "W łatwym nonogramie „pistas” to znaczki przy rzędach. Czy to dobre słowo?",
  ],
  [
    "Llamamos «ficha» a cada hoja de ejercicios y «cuadrícula» y «casilla» a sus partes. ¿Son las palabras habituales?",
    "Kartę nazywamy „ficha”, a jej części „cuadrícula” (kratka) i „casilla” (pole). Czy to zwykłe słowa?",
  ],
  [
    "En las descripciones escribimos «el niño» en general. ¿Te parece bien, o es mejor «el niño o la niña» u otra solución?",
    "W opisach piszemy ogólnie „el niño”. Czy to w porządku, czy lepiej „el niño o la niña” albo inaczej?",
  ],
  [
    "En los niveles de «Dónde hay más dinero» pone «la cantidad de piezas engaña» (hay más monedas, pero menos dinero). ¿Se entiende? ¿Y «piezas» para monedas y billetes?",
    "Na poziomach „Kto ma więcej” jest „la cantidad de piezas engaña” (sztuk jest więcej, ale pieniędzy mniej). Czy to jasne? Czy „piezas” pasuje do monet i banknotów?",
  ],
  [
    "En los niveles de «Busca el intruso» pone «una característica despista». ¿Es natural, o es mejor «engaña» u otra palabra?",
    "Na poziomach „Który nie pasuje” jest „una característica despista” (jedna cecha myli). Czy to naturalne, czy lepiej „engaña”?",
  ],
  [
    "Una ficha nueva para contar dice «una clase en cada fila» y «cuatro clases mezcladas» (clases de dibujos). ¿Se entiende, o es mejor «tipo»?",
    "Nowa karta „Policz” ma „una clase en cada fila” i „cuatro clases mezcladas” (rodzaje obrazków). Czy to jasne, czy lepiej „tipo”?",
  ],
  [
    "La lectura de pantalla para personas ciegas dice «sin rellenar» (casilla vacía), «ya puesto» (número que viene dado) y «Reloj de agujas». ¿Suenan naturales?",
    "Czytnik ekranu dla osób niewidomych mówi „sin rellenar” (puste pole), „ya puesto” (liczba podana) i „Reloj de agujas”. Czy to brzmi naturalnie?",
  ],
  [
    "Habilidad «Observación»: ¿es la palabra adecuada para fijarse en los detalles, o es mejor «Atención»?",
    "Umiejętność „Observación” (spostrzegawczość): czy to dobre słowo, czy lepiej „Atención”?",
  ],
  [
    "Personajes: ¿«Búho» o «Lechuza»? ¿«Osito» u «Osito de peluche»?",
    "Postacie: „Búho” czy „Lechuza” (sowa)? „Osito” czy „Osito de peluche” (miś)?",
  ],
  [
    "La moneda polaca aparece como «eslotis». ¿Te parece bien, o es mejor «zlotys»?",
    "Polska waluta to „eslotis”. Czy to dobrze, czy lepiej „zlotys”?",
  ],
  ["¿Hay algo más que te haya llamado la atención?", "Czy coś jeszcze zwróciło uwagę?"],
];

const FORMS = { one: "1", many: "millones", other: "varios", few: "2-4" };
const textOf = (message) =>
  typeof message === "string"
    ? message
    : Object.entries(message)
        .map(([form, text]) => `${FORMS[form] ?? form}: ${text}`)
        .join("\n");

/** The first page the text is on; a text of every page is shown on the maze, one of the profile on the catalog. */
function linkOf({ area, page }) {
  if (page.startsWith("karta w przygotowaniu")) return null;
  if (area === "profile") return `${STAGING}/es/`;
  if (area === "play") return `${STAGING}/es/sudoku`;
  return STAGING + (/`(\/es\/[^`]*)`/.exec(page)?.[1] ?? "/es/maze");
}

function limitOf(limit) {
  if (limit === null) return "";
  if (limit.caption !== undefined) return `${limit.caption} caracteres`;
  return `1 frase: ${limit.one} caracteres; 2 frases: ${limit.two} cada una`;
}

// Styles of the shared sheet of four languages (cellXfs below): plain, answer, muted, link, small, title, head.
const S = { plain: 1, answer: 2, muted: 3, link: 4, small: 5, title: 6, head: 7 };
const escape = (text) =>
  String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const letter = (index) => String.fromCharCode(65 + index);

/** A worksheet of `lines`, each a list of [text, style, link?]. */
function worksheet({ widths, lines, pane = "", filter = false }) {
  const links = [];
  const body = lines.map((cells, line) => {
    const lineCount = cells.map(([text], column) =>
      String(text ?? "")
        .split("\n")
        .reduce((sum, part) => sum + Math.max(1, Math.ceil((part.length * 1.12) / widths[column])), 0),
    );
    const xml = cells.map(([text, style, link], column) => {
      const ref = `${letter(column)}${line + 1}`;
      if (link) links.push([ref, link]);
      if (text === "" || text === null) return `<c r="${ref}" s="${style}"/>`;
      if (typeof text === "number") return `<c r="${ref}" s="${style}"><v>${text}</v></c>`;
      return `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${escape(text)}</t></is></c>`;
    });
    const height = 3 + 15 * Math.max(...lineCount) + (cells[0][1] === S.title ? 10 : 0);
    return `<row r="${line + 1}" ht="${height}" customHeight="1">${xml.join("")}</row>`;
  });
  const range = `A1:${letter(widths.length - 1)}${lines.length}`;
  const sheet = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">',
    `<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="${range}"/>`,
    `<sheetViews><sheetView workbookViewId="0">${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>`,
    `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>`,
    `<sheetData>${body.join("")}</sheetData>`,
    filter ? `<autoFilter ref="${range}"/>` : "",
    links.length
      ? `<hyperlinks>${links.map(([ref], i) => `<hyperlink ref="${ref}" r:id="rId${i + 1}"/>`).join("")}</hyperlinks>`
      : "",
    '<pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>',
  ].join("");
  const rels = links.map(
    ([, target], i) =>
      `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${escape(target)}" TargetMode="External"/>`,
  );
  return { sheet, rels: relationships(rels) };
}

const relationships = (items) =>
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${items.join("")}</Relationships>`;

const head = (titles) => titles.map((title) => [title, S.head]);
const frozen = (cell, x, y) =>
  `<pane ${x ? `xSplit="${x}" ` : ""}ySplit="${y}" topLeftCell="${cell}" activePane="${x ? "bottomRight" : "bottomLeft"}" state="frozen"/>`;

const SHEETS = [
  {
    name: "Inicio",
    widths: [80, 80],
    lines: START.map(([es, pl], i) => [
      [es, i === 0 ? S.title : S.plain],
      [pl, i === 0 ? S.title : S.muted],
    ]),
  },
  {
    name: "Preguntas",
    widths: [5, 70, 60, 60],
    pane: frozen("A2", 0, 1),
    lines: [
      head(["N.º", "Pregunta", "Respuesta", "Po polsku"]),
      ...QUESTIONS.map(([es, pl], i) => [
        [i + 1, S.plain],
        [es, S.plain],
        ["", S.answer],
        [pl, S.muted],
      ]),
    ],
  },
  {
    name: "Textos",
    widths: [6, 22, 56, 50, 34, 48, 48, 16, 20, 9, 34],
    pane: frozen("D2", 3, 1),
    filter: true,
    lines: [
      head([
        "N.º",
        "Parte",
        "Español",
        "Corrección",
        "Comentario",
        "English",
        "Polski",
        "Dónde se ve",
        "Máximo",
        "Página",
        "ID",
      ]),
      ...rows.map((row, i) => {
        const link = linkOf(row);
        const places = row.shownIn.split(", ").map((place) => PLACES[place]);
        return [
          [i + 1, S.plain],
          [AREAS[row.area], S.small],
          [textOf(row.texts.es), S.plain],
          ["", S.answer],
          ["", S.answer],
          [textOf(row.texts.en), S.muted],
          [textOf(row.texts.pl), S.muted],
          [places.join(", "), S.muted],
          [limitOf(row.limit), S.muted],
          link ? ["abrir", S.link, link] : ["próximamente", S.muted],
          [row.key, S.small],
        ];
      }),
    ],
  },
];

const font = (inner) => `<font>${inner}<name val="Calibri"/></font>`;
const fill = (rgb) => `<fill><patternFill patternType="solid"><fgColor rgb="${rgb}"/></patternFill></fill>`;
const side = (name) => `<${name} style="thin"><color rgb="FFD0D0D0"/></${name}>`;
const xf = (fontId, fillId, vertical = "top") =>
  `<xf numFmtId="0" fontId="${fontId}" fillId="${fillId}" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="${vertical}" wrapText="1"/></xf>`;
const STYLES = [
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
  `<fonts count="6">${font('<sz val="11"/><color rgb="FF000000"/>')}${font('<b/><sz val="11"/><color rgb="FFFFFFFF"/>')}${font('<sz val="11"/><color rgb="FF606060"/>')}${font('<u/><sz val="11"/><color rgb="FF0563C1"/>')}${font('<b/><sz val="14"/><color rgb="FF000000"/>')}${font('<sz val="9"/><color rgb="FF707070"/>')}</fonts>`,
  `<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill("FFFFF2CC")}${fill("FF32465A")}</fills>`,
  `<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${["left", "right", "top", "bottom"].map(side).join("")}<diagonal/></border></borders>`,
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>',
  `<cellXfs count="8"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xf(0, 0)}${xf(0, 2)}${xf(2, 0)}${xf(3, 0)}${xf(5, 0)}${xf(4, 0)}${xf(1, 3, "center")}</cellXfs>`,
  '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
].join("");

const MAIN = "application/vnd.openxmlformats-officedocument.spreadsheetml";
const OFFICE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const filterRange = `Textos!$A$1:$K$${rows.length + 1}`;
const files = {
  "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${MAIN}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${MAIN}.styles+xml"/>${SHEETS.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${MAIN}.worksheet+xml"/>`).join("")}</Types>`,
  "_rels/.rels": relationships([`<Relationship Id="rId1" Type="${OFFICE}/officeDocument" Target="xl/workbook.xml"/>`]),
  "xl/workbook.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${OFFICE}"><sheets>${SHEETS.map(({ name }, i) => `<sheet name="${name}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="2" hidden="1">${filterRange}</definedName><definedName name="_xlnm.Print_Titles" localSheetId="2">Textos!$1:$1</definedName></definedNames></workbook>`,
  "xl/_rels/workbook.xml.rels": relationships([
    ...SHEETS.map(
      (_, i) => `<Relationship Id="rId${i + 1}" Type="${OFFICE}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`,
    ),
    `<Relationship Id="rId${SHEETS.length + 1}" Type="${OFFICE}/styles" Target="styles.xml"/>`,
  ]),
  "xl/styles.xml": STYLES,
};
SHEETS.forEach((definition, i) => {
  const { sheet, rels } = worksheet(definition);
  files[`xl/worksheets/sheet${i + 1}.xml`] = sheet;
  files[`xl/worksheets/_rels/sheet${i + 1}.xml.rels`] = rels;
});

/** A zip archive of `entries` (name → text), with a fixed date so that the same texts give the same file. */
function zip(entries) {
  const parts = [];
  const directory = [];
  let offset = 0;
  for (const [name, text] of Object.entries(entries)) {
    const data = Buffer.from(text, "utf8");
    const packed = deflateRawSync(data);
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0);
    common.writeUInt16LE(0x0800, 2);
    common.writeUInt16LE(8, 4);
    common.writeUInt16LE(0, 6);
    common.writeUInt16LE(0x5d9b, 8); // 2026-12-27
    common.writeUInt32LE(crc32(data), 10);
    common.writeUInt32LE(packed.length, 14);
    common.writeUInt32LE(data.length, 18);
    common.writeUInt16LE(Buffer.byteLength(name), 22);
    const local = Buffer.concat([Buffer.from("PK\x03\x04", "latin1"), common, Buffer.from(name), packed]);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(offset, 10);
    directory.push(Buffer.concat([Buffer.from("PK\x01\x02\x14\x00", "latin1"), common, tail, Buffer.from(name)]));
    parts.push(local);
    offset += local.length;
  }
  const central = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.write("PK\x05\x06", 0, "latin1");
  end.writeUInt16LE(directory.length, 8);
  end.writeUInt16LE(directory.length, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, central, end]);
}

writeFileSync(OUTPUT, zip(files));
console.log(`Wrote arkusz-hiszpanski.xlsx: ${rows.length} texts, ${QUESTIONS.length} questions`);
