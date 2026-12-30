// Makieta historyczna sprzed zmiany replace-simple-icons; uruchomi się na kodzie z commitu 7b1ba72f, nie jest
// sprawdzana typami.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// One-off: writes the 16 approved icons of icons-traced.json into the icon catalog (appends to the category files,
// creates icons/ubrania.ts). Run once from the repo root: node --experimental-strip-types context/changes/gh588-sezonowe-ikony/emit-icons.mts
import fs from "node:fs";
import nodePath from "node:path";

interface Traced {
  id: string;
  name: string;
  category: string;
  figures: Record<string, unknown>[];
}
const dir = import.meta.dirname;

// Guard: the icons are already in the catalog, running this again would append them twice.
const { ICONS } = await import("../../../src/lib/odd-one-out/icons.ts");
if (ICONS.some((icon: { id: string }) => icon.id === "tulipan")) {
  throw new Error("emit-icons: the 16 icons are already in the catalog; do not run this again");
}
const root = nodePath.resolve(dir, "../../..");
const icons = JSON.parse(fs.readFileSync(nodePath.join(dir, "icons-traced.json"), "utf8")) as Traced[];

function emit(icon: Traced): string {
  const figures = icon.figures
    .map((figure) => {
      const rows = Object.entries(figure).map(([key, value]) => `        ${key}: ${JSON.stringify(value)},`);
      return `      {\n${rows.join("\n")}\n      },`;
    })
    .join("\n");
  return `  {\n    id: ${JSON.stringify(icon.id)},\n    name: ${JSON.stringify(icon.name)},\n    category: ${JSON.stringify(icon.category)},\n    figures: [\n${figures}\n    ],\n  },\n`;
}

const dirOut = nodePath.join(root, "src/lib/odd-one-out/icons");
for (const category of ["zwierzeta", "jedzenie", "przyroda", "budowle"]) {
  const file = nodePath.join(dirOut, `${category}.ts`);
  const source = fs.readFileSync(file, "utf8");
  const end = source.lastIndexOf("];");
  const added = icons.filter((icon) => icon.category === category).map(emit).join("");
  fs.writeFileSync(file, source.slice(0, end) + added + source.slice(end));
}
const ubrania = icons.filter((icon) => icon.category === "ubrania").map(emit).join("");
fs.writeFileSync(
  nodePath.join(dirOut, "ubrania.ts"),
  `import type { Icon } from "./types.ts";\n\n/** The icons of the category "ubrania": all traced from the drawings of the sheets. */\nexport const UBRANIA_ICONS: readonly Icon[] = [\n${ubrania}];\n`,
);
