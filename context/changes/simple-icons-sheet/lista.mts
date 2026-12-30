// Rodziny i nazwy rysunków trzech kart. Nie jest kodem produktu.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const { CARD_FAMILIES } = await import(pathToFileURL(resolve(process.argv[2], "src/lib/drawings/catalog.ts")).href);
for (const f of CARD_FAMILIES)
  console.log(
    `${f.id}: ${f.pictures.map((p: { id: string; label: string }) => `${p.id.replace(f.id + "-", "")}=${p.label}`).join("; ")}`,
  );
