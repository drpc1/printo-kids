// What one page view downloads: its HTML and every JS file it loads (the scripts named in the HTML and their static
// imports). Sizes in bytes: raw / gzip. Needs a build in dist/ and `npm run preview` on the given address.
// Git Bash: MSYS_NO_PATHCONV=1 node --experimental-strip-types context/changes/one-dictionary-per-page/measure-page.mts http://localhost:4393 /maze /how-it-works
import { readFileSync } from "node:fs";
import { posix } from "node:path";
import { gzipSync } from "node:zlib";

const [base, ...pages] = process.argv.slice(2);

const matches = (text: string, pattern: RegExp): string[] => Array.from(text.matchAll(pattern), (match) => match[1]);

console.log("page\thtml raw/gzip\tjs files\tjs raw/gzip\ttotal gzip");
for (const page of pages) {
  const response = await fetch(base + page);
  if (!response.ok) throw new Error(`${page}: ${String(response.status)}`);
  const html = await response.text();
  const queue = matches(html, /(?:component-url|renderer-url|src|href)="(\/_astro\/[^"]+\.js)"/g);
  const seen = new Set<string>();
  let raw = 0;
  let gzip = 0;
  for (let url = queue.pop(); url !== undefined; url = queue.pop()) {
    if (seen.has(url)) continue;
    seen.add(url);
    const code = readFileSync(`dist/client${url}`);
    raw += code.length;
    gzip += gzipSync(code).length;
    for (const file of matches(code.toString(), /(?:\bfrom\s*|\bimport\s*)["'`](\.\/[^"'`]+\.js)["'`]/g)) {
      queue.push(posix.join(posix.dirname(url), file));
    }
  }
  const htmlGzip = gzipSync(html).length;
  const htmlRaw = Buffer.byteLength(html);
  console.log(
    `${page}\t${String(htmlRaw)}/${String(htmlGzip)}\t${String(seen.size)}\t${String(raw)}/${String(gzip)}\t${String(htmlGzip + gzip)}`,
  );
}
