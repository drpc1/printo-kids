// Provenance: phone-settings-rows (issue #173), generalized to every card page by gh192-pages-sceleton (GH 192)
// On phone-360, before and after the first card, the settings row follows two rules however many controls it holds and however
// the text happens to wrap: the text of the first control on every line starts where the text of "Postać" does,
// and the vertical gap between one line and the next is the same for every pair of lines. From 640 px (GH 245) and after the first card the
// alignment rule holds too, checked at 700 px on chromium and tablet-768; the tighter gap is a phone rule. pixel-7
// only opens the pages and confirms the controls.
// Known limit: the gap rule compares gaps between lines, so it checks nothing when the row fits on one or two
// lines (one gap equals itself). It guards the pages whose row wraps into three or more lines; the alignment rule
// holds on every page. Pinning a pixel value for the gap would close the hole but freeze a value nobody chose.
import { expect, test, type Locator, type Page } from "@playwright/test";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

function bottom(box: Box): number {
  return box.y + box.height;
}

// Two boxes share a line when their vertical ranges overlap.
function sharesLine(a: Box, b: Box): boolean {
  return a.y < bottom(b) && b.y < bottom(a);
}

// The left edge of the first visible text inside the element, in viewport pixels.
async function textLeft(locator: Locator): Promise<number> {
  const left = await locator.evaluate((element) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      if ((node.textContent ?? "").trim() === "") {
        continue;
      }
      const range = document.createRange();
      range.selectNodeContents(node);
      const rect = range.getBoundingClientRect();
      if (rect.width > 0) {
        return rect.x;
      }
    }
    return null;
  });
  if (left === null) {
    throw new Error("element has no text");
  }
  return left;
}

// Where a control's content starts: the switch of a toggle, otherwise the first text of a button.
async function contentLeft(locator: Locator): Promise<number> {
  const toggle = locator.getByRole("switch");
  if ((await toggle.count()) > 0) {
    const box = await toggle.first().boundingBox();
    if (box === null) {
      throw new Error("switch has no box");
    }
    return box.x;
  }
  return textLeft(locator);
}

// The settings row is the nearest wrapping flex row above "Postać".
function settingsRow(page: Page): Locator {
  return page.getByRole("button", { name: /^Postać:/ }).locator("xpath=ancestor::div[contains(@class,'flex-wrap')][1]");
}

// Returns how many lines the row has. `checkGaps` adds the equal-gap rule, which only the phone has.
async function expectRowRules(page: Page, checkGaps = true): Promise<number> {
  const row = settingsRow(page);
  const postac = page.getByRole("button", { name: /^Postać:/ });
  const items: { box: Box; element: Locator }[] = [];
  for (const element of await row.locator(":scope > *").all()) {
    const box = await element.boundingBox();
    if (box !== null && box.width > 0) {
      items.push({ box, element });
    }
  }
  expect(items.length, "controls in the settings row").toBeGreaterThan(1);

  // Lines, top to bottom.
  items.sort((a, b) => a.box.y - b.box.y || a.box.x - b.box.x);
  const lines: { box: Box; element: Locator }[][] = [];
  for (const item of items) {
    const line = lines.find((candidate) => candidate.some((other) => sharesLine(other.box, item.box)));
    if (line === undefined) {
      lines.push([item]);
    } else {
      line.push(item);
    }
  }

  const postacLeft = await textLeft(postac);
  for (const line of lines) {
    const first = line.reduce((left, item) => (item.box.x < left.box.x ? item : left));
    const left = await contentLeft(first.element);
    expect(
      Math.abs(left - postacLeft),
      "text of the first control on a line starts where Postać does",
    ).toBeLessThanOrEqual(1);
  }

  if (checkGaps) {
    const gaps: number[] = [];
    for (let index = 1; index < lines.length; index += 1) {
      const above = Math.max(...lines[index - 1].map((item) => bottom(item.box)));
      const below = Math.min(...lines[index].map((item) => item.box.y));
      gaps.push(below - above);
    }
    for (const gap of gaps) {
      expect(Math.abs(gap - gaps[0]), "gap between lines").toBeLessThanOrEqual(1);
    }
  }
  return lines.length;
}

// Every card page, with the controls its row has before the first card. Sudoku opens at 6×6 so the row holds the
// symbol buttons and the colors switch as well.
const CARD_PAGES: { path: string; label: string; controls: RegExp[]; prepare?: (page: Page) => Promise<void> }[] = [
  { path: "/maze", label: "maze", controls: [/^Postać:/, /^Poziom:/, /^Kształt:/] },
  { path: "/symmetry", label: "symmetry", controls: [/^Postać:/, /^Poziom:/, /^Kategoria:/] },
  { path: "/sequences", label: "sequences", controls: [/^Postać:/, /^Poziom:/] },
  {
    path: "/sudoku",
    label: "sudoku",
    controls: [/^Postać:/, /^Rozmiar: 6×6/, /^Poziom:/, /^Kształty$/],
    prepare: async (page) => {
      // 4×4 has no symbol buttons. The click waits for the client:only island.
      await page.getByRole("button", { name: /^Rozmiar:/ }).click();
      await page.getByRole("button", { name: "6×6", exact: true }).click();
    },
  },
  { path: "/nonogram", label: "nonogram", controls: [/^Postać:/, /^Poziom:/, /^Kategoria:/] },
  { path: "/dictation", label: "dictation", controls: [/^Postać:/, /^Poziom:/, /^Kategoria:/] },
  { path: "/money", label: "money", controls: [/^Postać:/, /^Poziom:/] },
  { path: "/odd-one-out", label: "odd-one-out", controls: [/^Postać:/, /^Poziom:/] },
  { path: "/copy-drawing", label: "copy-drawing", controls: [/^Postać:/, /^Poziom:/, /^Kategoria:/] },
  {
    path: "/patterns",
    label: "patterns",
    controls: [/^Postać:/, /^Poziom: 3/],
    prepare: async (page) => {
      // Poziom 2, the default, has no "Linie" switch; Poziom 3 does. The click waits for the client:only island.
      await page.getByRole("button", { name: /^Poziom:/ }).click();
      await page.getByRole("button", { name: /^Poziom 3(?=\s|$)/ }).click();
    },
  },
  { path: "/math-crossword", label: "math-crossword", controls: [/^Postać:/, /^Poziom:/] },
  { path: "/clock", label: "clock", controls: [/^Postać:/, /^Poziom:/, /^Tryb:/] },
  { path: "/coding", label: "coding", controls: [/^Postać:/, /^Poziom:/, /^Tryb:/] },
  { path: "/size-order", label: "size-order", controls: [/^Postać:/, /^Poziom:/] },
  { path: "/number-maze", label: "number-maze", controls: [/^Postać:/, /^Poziom:/] },
  { path: "/count", label: "count", controls: [/^Postać:/, /^Poziom:/, /^Odpowiedź:/] },
  { path: "/shadows", label: "shadows", controls: [/^Postać:/, /^Poziom:/] },
  { path: "/shop", label: "shop", controls: [/^Postać:/, /^Waluta:/, /^Poziom:/] },
];

for (const card of CARD_PAGES) {
  test(`${card.label} settings row keeps its rules before and after the first card`, async ({ page }, testInfo) => {
    // From sm (640 px) the alignment rule holds after the first card (GH 245); before it the row is centered. The
    // narrower projects are the phones.
    const wide = testInfo.project.name === "chromium" || testInfo.project.name === "tablet-768";
    if (wide) {
      await page.setViewportSize({ width: 700, height: 900 });
    }
    await page.goto(card.path);
    await card.prepare?.(page);
    for (const name of card.controls) {
      await expect(page.getByRole("button", { name })).toBeVisible();
    }
    await expect(page.getByRole("button", { name: "Generuj" })).toBeVisible();

    const phone = testInfo.project.name === "phone-360";
    if (phone) {
      await expectRowRules(page);
    }

    await page.getByRole("button", { name: "Generuj" }).click();
    await expect(page.getByRole("button", { name: "Drukuj" })).toBeVisible();
    for (const name of card.controls) {
      await expect(page.getByRole("button", { name })).toBeVisible();
    }
    if (phone) {
      await expectRowRules(page);
    } else if (wide) {
      const lines = await expectRowRules(page, false);
      if (card.label === "sudoku") {
        // Sudoku 6×6 is the row that wraps at 700 px; with one line the rule would check nothing.
        expect(lines, "lines of the sudoku settings row").toBeGreaterThan(1);
      }
    }
  });
}
