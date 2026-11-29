import { chromium } from "@playwright/test";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const OUT = dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 330, height: 125 }, deviceScaleFactor: 2 });
await p.goto(pathToFileURL(resolve(OUT, "compare.svg")).href);
await p.screenshot({ path: resolve(OUT, "compare.png") });
await b.close();
