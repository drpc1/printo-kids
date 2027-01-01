// Provenance: gh683-glosnik-polecenia (phase 1; GitHub 683)
// The speaker of the game view, on a stand-in for the browser's speech synthesis (speech-mock.ts). With a Polish voice
// the speaker stands beside the exit arrow; a tap reads the card's instruction in that voice (a local voice before a
// network one) and a second tap stops it. It reads nothing by itself; the leave dialog, leaving and a new card stop the
// reading, and so does nothing on the board. Without a Polish voice there is no speaker; a voice list that comes late
// (Chrome sends `voiceschanged`, Safari may send nothing) still brings it. Enter still checks the board
// after a tap on it, and the game saves nothing. Phase 1 covers "Kodowanie" (Zapisz and Wykonaj) in depth; phase 2
// checks the other ten game views: the speaker is there with a Polish voice, reads the card's sentence (the table of
// the plan, decision 2026-12-20) and is gone without voices. The layout with the speaker is in the
// *-on-screen-layout.spec.ts files. english-version (phase 6; S-72, GitHub 700): in every translated language
// (translations.ts) the sudoku sentence is read by a voice of that language, and Polish voices alone give no speaker;
// the other cards on /en/ are in english-play.spec.ts, and in the other languages in translated-phone.spec.ts.
// clock-read-on-screen (phase 4; S-78): "Zegar" (Odczytaj, "24 h") has a second, small speaker at the part of the day,
// which reads that word only, one text at a time in the view.
// spanish-version (phase 4; S-74): with a Mexican voice alone the Spanish page still has its speaker.
// french-version (phase 4; S-76): the same with a Canadian voice alone on the French page.
// portuguese-version (phase 4; S-75): the same with a Brazilian voice alone on the Portuguese page.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { t } from "../../src/i18n/t.ts";
import { cardTitle } from "../../src/lib/cards.ts";
import {
  LOCAL_BRAZILIAN,
  LOCAL_CANADIAN,
  LOCAL_ENGLISH,
  LOCAL_MEXICAN,
  LOCAL_POLISH,
  mockSpeech,
  NETWORK_POLISH,
  PAGE_VOICE,
  SPEAKER,
  SPEAKER_SELECTOR,
  endSpeech,
  speechLog,
  voicesArrive,
  type MockVoice,
} from "./speech-mock";
import { TRANSLATIONS } from "./translations";

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "layout-independent flow");
});

type Dir = "R" | "L" | "U" | "D";

const ZAPISZ_1 = "Zapisz strzałkami najkrótszą drogę do mety. Jedna strzałka to jeden krok.";
const ZAPISZ_4 = "Zapisz najkrótszą drogę do mety. Liczba kratek i strzałka.";
const WYKONAJ = "Poprowadź drogę zgodnie ze strzałkami.";
/** The hook rereads the voice list for about 3 s after opening; past that only `voiceschanged` brings it. */
const VOICE_WAIT_MS = 3500;
const ARROW_KEYS: Record<Dir, string> = { R: "ArrowRight", L: "ArrowLeft", U: "ArrowUp", D: "ArrowDown" };

async function choose(page: Page, bar: string, option: string, shown: string): Promise<void> {
  await page.getByRole("button", { name: new RegExp(`^${bar}:`) }).click();
  await page.getByRole("button", { name: new RegExp(`^${option}(?=\\s|$)`) }).click();
  await expect(page.getByRole("button", { name: `${bar}: ${shown}` })).toBeVisible();
}

function game(page: Page): Locator {
  return page.getByRole("dialog", { name: "Kodowanie na ekranie" });
}

function speaker(page: Page): Locator {
  return game(page).getByRole("button", { name: SPEAKER });
}

async function openCoding(
  page: Page,
  voices: readonly MockVoice[],
  options: { level?: 4; wykonaj?: boolean; late?: boolean } = {},
): Promise<void> {
  await mockSpeech(page, voices, { late: options.late });
  await page.goto("/coding");
  if (options.level === 4) {
    await choose(page, "Poziom", "Poziom 4", "4");
  }
  if (options.wykonaj === true) {
    await choose(page, "Tryb", "Wykonaj", "Wykonaj");
  }
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Kodowanie" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await expect(game(page)).toBeVisible();
}

/** The keys that lead the route of a Wykonaj card along the card's own commands (read from the board). */
async function wykonajKeys(page: Page): Promise<string[]> {
  const answer = (await game(page).locator("svg[data-answer]").getAttribute("data-answer")) ?? "";
  return answer.split(",").flatMap((command) => {
    const count = Number(command.slice(0, -1));
    const dir = command.slice(-1) as Dir;
    return Array.from({ length: count }, () => ARROW_KEYS[dir]);
  });
}

async function cardKey(page: Page): Promise<string> {
  return (await page.locator("[data-card-key]").first().getAttribute("data-card-key")) ?? "";
}

interface OtherCard {
  name: string;
  path: string;
  /** Accessible name of the card on the page. */
  image: string;
  /** Accessible name of the game view. */
  view: string;
  /** Bar choices made before Generuj: bar, option, the value the bar then shows. */
  bar?: readonly [string, string, string];
  sentence: string;
}

const OTHER_CARDS: readonly OtherCard[] = [
  {
    name: "Sudoku",
    path: "/sudoku",
    image: "Sudoku",
    view: "Sudoku na ekranie",
    sentence: "Uzupełnij puste pola. Nic się nie powtarza w rzędzie, kolumnie i bloku.",
  },
  {
    name: "Kto ma więcej",
    path: "/money",
    image: "Kto ma więcej",
    view: "Kto ma więcej na ekranie",
    sentence: "Gdzie jest więcej pieniędzy? Wstaw znak: większe, mniejsze albo równe.",
  },
  {
    name: "Który nie pasuje",
    path: "/odd-one-out",
    image: "Który nie pasuje",
    view: "Który nie pasuje na ekranie",
    sentence: "Wybierz element, który nie pasuje do innych w rzędzie.",
  },
  {
    name: "Od najmniejszego",
    path: "/size-order",
    image: "Od najmniejszego",
    view: "Od najmniejszego na ekranie",
    sentence: "Ułóż obrazki od najmniejszego. Przeciągnij je palcem.",
  },
  {
    name: "Sekwencje",
    path: "/sequences",
    image: "Sekwencje",
    view: "Sekwencje na ekranie",
    sentence: "Co pasuje w puste pole? Uzupełnij.",
  },
  {
    name: "Cienie",
    path: "/shadows",
    image: "Cienie",
    view: "Cienie na ekranie",
    sentence: "Połącz każdy obrazek z jego cieniem.",
  },
  {
    name: "Sklepik",
    path: "/shop",
    image: "Sklepik",
    view: "Sklepik na ekranie",
    sentence: "Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi.",
  },
  {
    name: "Zegar Odczytaj",
    path: "/clock",
    image: "Zegar",
    view: "Zegar na ekranie",
    bar: ["Tryb", "Odczytaj", "Odczytaj"],
    sentence: "Która godzina? Wpisz pod zegarem.",
  },
  {
    name: "Zegar Połącz",
    path: "/clock",
    image: "Zegar",
    view: "Zegar na ekranie",
    bar: ["Tryb", "Połącz", "Połącz"],
    sentence: "Połącz zegar z tą samą godziną.",
  },
  {
    name: "Krzyżówka matematyczna",
    path: "/math-crossword",
    image: "Krzyżówka matematyczna",
    view: "Krzyżówka matematyczna na ekranie",
    sentence: "Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół.",
  },
  {
    name: "Labirynt liczbowy Poziom 1",
    path: "/number-maze",
    image: "Labirynt liczbowy",
    view: "Labirynt liczbowy na ekranie",
    bar: ["Poziom", "Poziom 1", "1"],
    sentence: "Prowadź palcem po liczbach: jeden, dwa, trzy i dalej, od startu do mety.",
  },
  {
    name: "Labirynt liczbowy Poziom 5",
    path: "/number-maze",
    image: "Labirynt liczbowy",
    view: "Labirynt liczbowy na ekranie",
    bar: ["Poziom", "Poziom 5", "5"],
    sentence: "Licz co dwa: dwa, cztery, sześć i dalej, od startu do mety.",
  },
  {
    name: "Policz Narysuj kropki",
    path: "/count",
    image: "Policz",
    view: "Policz na ekranie",
    bar: ["Odpowiedź", "Narysuj kropki", "Narysuj kropki"],
    sentence: "Postaw tyle kropek, ile jest obrazków.",
  },
  {
    name: "Policz Zakreśl liczbę",
    path: "/count",
    image: "Policz",
    view: "Policz na ekranie",
    bar: ["Odpowiedź", "Zakreśl liczbę", "Zakreśl liczbę"],
    sentence: "Wybierz, ile jest obrazków.",
  },
  {
    name: "Policz Wpisz liczbę",
    path: "/count",
    image: "Policz",
    view: "Policz na ekranie",
    bar: ["Odpowiedź", "Wpisz liczbę", "Wpisz liczbę"],
    sentence: "Wpisz, ile jest obrazków.",
  },
  {
    name: "Policz Poziom 3",
    path: "/count",
    image: "Policz",
    view: "Policz na ekranie",
    bar: ["Poziom", "Poziom 3", "3"],
    sentence: "Wpisz, ile jest obrazków każdego rodzaju.",
  },
];

async function openOther(page: Page, card: OtherCard, voices: readonly MockVoice[]): Promise<Locator> {
  await mockSpeech(page, voices);
  await page.goto(card.path);
  if (card.bar !== undefined) {
    await choose(page, ...card.bar);
  }
  const language = TRANSLATIONS.find(({ id }) => card.path.startsWith(`/${id}/`))?.id ?? "pl";
  await page.getByRole("button", { name: t(language, "cardPage.generate") }).click();
  await expect(page.getByRole("img", { name: card.image })).toBeVisible();
  await page.getByRole("button", { name: t(language, "play.open") }).click();
  const view = page.getByRole("dialog", { name: card.view });
  await expect(view).toBeVisible();
  return view;
}

for (const card of OTHER_CARDS) {
  test(`${card.name}: with a Polish voice a tap reads the card's sentence, a second tap stops it`, async ({ page }) => {
    const view = await openOther(page, card, [LOCAL_POLISH]);
    const button = view.getByRole("button", { name: SPEAKER });
    await expect(button).toBeVisible();
    expect((await speechLog(page)).spoken).toEqual([]);
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    expect((await speechLog(page)).spoken).toEqual([{ text: card.sentence, voice: LOCAL_POLISH.name, lang: "pl-PL" }]);
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "false");
    expect((await speechLog(page)).speaking).toBe(false);
  });

  test(`${card.name}: an empty voice list has no speaker`, async ({ page }) => {
    const view = await openOther(page, card, []);
    await expect(view.getByRole("button", { name: "Wyjdź" })).toBeVisible();
    await expect(view.getByRole("button", { name: SPEAKER })).toHaveCount(0);
  });
}

const PART_OF_DAY = /^(rano|po południu|wieczorem|w nocy)$/;

async function openClock24(page: Page, voices: readonly MockVoice[]): Promise<Locator> {
  await mockSpeech(page, voices);
  await page.goto("/clock");
  await page.getByRole("switch", { name: "24 h" }).click();
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Zegar" })).toBeVisible();
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  const view = page.getByRole("dialog", { name: "Zegar na ekranie" });
  await expect(view).toBeVisible();
  return view;
}

test("Zegar 24 h: a tap on the part of the day reads that word only, one text at a time", async ({ page }) => {
  const view = await openClock24(page, [NETWORK_POLISH, LOCAL_POLISH]);
  const word = await view.locator("[data-part-of-day]").innerText();
  expect(word).toMatch(PART_OF_DAY);
  const wordSpeaker = view.getByRole("button", { name: `Przeczytaj: ${word}` });
  const instruction = view.getByRole("button", { name: SPEAKER });

  await wordSpeaker.click();
  await expect(wordSpeaker).toHaveAttribute("aria-pressed", "true");
  await expect(instruction).toHaveAttribute("aria-pressed", "false");
  expect((await speechLog(page)).spoken).toEqual([{ text: word, voice: LOCAL_POLISH.name, lang: "pl-PL" }]);
  // Listening does not end the entry: the hour stays selected and takes the next digit.
  await page.keyboard.press("7");
  await expect(view.locator('[data-field="hours"]')).toHaveAttribute("data-entry", "7");

  // The other speaker takes over; a second tap on it stops.
  await instruction.click();
  await expect(instruction).toHaveAttribute("aria-pressed", "true");
  await expect(wordSpeaker).toHaveAttribute("aria-pressed", "false");
  let log = await speechLog(page);
  expect(log.spoken.map((line) => line.text)).toEqual([word, "Która godzina? Wpisz pod zegarem."]);
  expect(log.cancels).toBe(1);
  await instruction.click();
  expect((await speechLog(page)).speaking).toBe(false);

  // A second tap on the word stops it, the end of the reading puts it at rest, and the leave dialog stops it.
  await wordSpeaker.click();
  await wordSpeaker.click();
  await expect(wordSpeaker).toHaveAttribute("aria-pressed", "false");
  expect((await speechLog(page)).speaking).toBe(false);
  await wordSpeaker.click();
  await endSpeech(page);
  await expect(wordSpeaker).toHaveAttribute("aria-pressed", "false");
  await wordSpeaker.click();
  await view.getByRole("button", { name: "Wyjdź" }).click();
  await expect(page.getByRole("dialog", { name: "Gra trwa. Wyjść?" })).toBeVisible();
  await expect.poll(async () => (await speechLog(page)).speaking).toBe(false);
  log = await speechLog(page);
  expect(log.spoken.slice(2).map((line) => line.text)).toEqual([word, word, word]);
});

test("Zegar 24 h without a Polish voice: the part of the day is plain text", async ({ page }) => {
  const view = await openClock24(page, [LOCAL_ENGLISH]);
  await expect(view.locator("[data-part-of-day]")).toHaveText(PART_OF_DAY);
  await expect(view.locator("[data-speak-word]")).toHaveCount(0);
  await expect(view.getByRole("button", { name: SPEAKER })).toHaveCount(0);
});

for (const { id, name } of TRANSLATIONS) {
  const title = cardTitle(id, "sudoku");
  const sudoku: OtherCard = {
    name: `Sudoku on /${id}/`,
    path: `/${id}/sudoku`,
    image: title,
    view: t(id, "play.title", { title }),
    sentence: t(id, "sheet.sudoku.instruction"),
  };
  const voice = PAGE_VOICE[id];

  test(`/${id}/sudoku with a voice of its language: the speaker reads the ${name} sentence in it`, async ({ page }) => {
    const view = await openOther(page, sudoku, [LOCAL_POLISH, LOCAL_ENGLISH, voice]);
    const button = view.getByRole("button", { name: t(id, "play.readInstruction") });
    await expect(button).toBeVisible();
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    expect((await speechLog(page)).spoken).toEqual([{ text: sudoku.sentence, voice: voice.name, lang: voice.lang }]);
  });

  test(`/${id}/sudoku with Polish voices only: there is no speaker`, async ({ page }) => {
    const view = await openOther(page, sudoku, [LOCAL_POLISH, NETWORK_POLISH]);
    await expect(view.getByRole("button", { name: t(id, "play.exit") })).toBeVisible();
    await expect(view.locator(SPEAKER_SELECTOR)).toHaveCount(0);
  });
}

/** Devices with no voice of the page's own country: a voice of another country reads. */
const OTHER_REGIONS = [
  { id: "es", name: "Spanish", region: "Mexican", voice: LOCAL_MEXICAN },
  { id: "fr", name: "French", region: "Canadian", voice: LOCAL_CANADIAN },
  { id: "pt", name: "Portuguese", region: "Brazilian", voice: LOCAL_BRAZILIAN },
] as const;

for (const { id, name, region, voice } of OTHER_REGIONS) {
  test(`/${id}/sudoku with a ${region} voice only: the speaker reads the ${name} sentence with it`, async ({
    page,
  }) => {
    const title = cardTitle(id, "sudoku");
    const sentence = t(id, "sheet.sudoku.instruction");
    const view = await openOther(
      page,
      {
        name: `Sudoku on /${id}/`,
        path: `/${id}/sudoku`,
        image: title,
        view: t(id, "play.title", { title }),
        sentence,
      },
      [LOCAL_POLISH, LOCAL_ENGLISH, voice],
    );
    await view.getByRole("button", { name: t(id, "play.readInstruction") }).click();
    expect((await speechLog(page)).spoken).toEqual([{ text: sentence, voice: voice.name, lang: voice.lang }]);
  });
}

test("a local Polish voice: a tap reads the Zapisz instruction, a second tap stops it", async ({ page }) => {
  await openCoding(page, [NETWORK_POLISH, LOCAL_ENGLISH, LOCAL_POLISH]);
  await expect(speaker(page)).toBeVisible();
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "false");
  // The game reads nothing by itself.
  expect((await speechLog(page)).spoken).toEqual([]);

  await speaker(page).click();
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "true");
  let log = await speechLog(page);
  expect(log.spoken).toEqual([{ text: ZAPISZ_1, voice: LOCAL_POLISH.name, lang: "pl-PL" }]);
  expect(log.speaking).toBe(true);

  // Playing does not stop the reading.
  await game(page).getByRole("button", { name: "Strzałka w prawo", exact: true }).click();
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "true");

  await speaker(page).click();
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "false");
  log = await speechLog(page);
  expect(log.cancels).toBe(1);
  expect(log.speaking).toBe(false);
  expect(log.spoken).toHaveLength(1);

  // The end of the reading puts the speaker back at rest.
  await speaker(page).click();
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "true");
  await endSpeech(page);
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "false");
  expect((await speechLog(page)).spoken.map((line) => line.text)).toEqual([ZAPISZ_1, ZAPISZ_1]);
});

test("Poziom 4 Zapisz reads its own card sentence, Wykonaj the screen sentence", async ({ page }) => {
  await openCoding(page, [LOCAL_POLISH], { level: 4 });
  await speaker(page).click();
  expect((await speechLog(page)).spoken.map((line) => line.text)).toEqual([ZAPISZ_4]);

  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  await choose(page, "Tryb", "Wykonaj", "Wykonaj");
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();
  await speaker(page).click();
  expect((await speechLog(page)).spoken.map((line) => line.text)).toEqual([ZAPISZ_4, WYKONAJ]);
});

test("no Polish voice: there is no speaker, and nothing breaks", async ({ page }) => {
  await openCoding(page, [LOCAL_ENGLISH]);
  await expect(speaker(page)).toHaveCount(0);
  await expect(game(page).getByRole("button", { name: "Wyjdź" })).toBeVisible();
});

test("an empty voice list: there is no speaker", async ({ page }) => {
  await openCoding(page, []);
  await expect(speaker(page)).toHaveCount(0);
});

test("Chrome: a voice list that comes with voiceschanged after the rereads still brings the speaker", async ({
  page,
}) => {
  await openCoding(page, [LOCAL_POLISH], { late: true });
  // Past the rereads only the event can bring the voices.
  await page.waitForTimeout(VOICE_WAIT_MS);
  await expect(speaker(page)).toHaveCount(0);
  await voicesArrive(page, true);
  await expect(speaker(page)).toBeVisible();
  await speaker(page).click();
  expect((await speechLog(page)).spoken.map((line) => line.text)).toEqual([ZAPISZ_1]);
});

test("Safari: a voice list that comes without an event is found by a reread", async ({ page }) => {
  await openCoding(page, [LOCAL_POLISH], { late: true });
  await expect(speaker(page)).toHaveCount(0);
  await voicesArrive(page, false);
  await expect(speaker(page)).toBeVisible({ timeout: VOICE_WAIT_MS });
});

test("only a network Polish voice: the speaker is there and reads with it", async ({ page }) => {
  await openCoding(page, [LOCAL_ENGLISH, NETWORK_POLISH], { wykonaj: true });
  await speaker(page).click();
  expect((await speechLog(page)).spoken).toEqual([{ text: WYKONAJ, voice: NETWORK_POLISH.name, lang: "pl-PL" }]);
});

test("the leave dialog and leaving stop the reading; the game saves nothing", async ({ page }) => {
  await mockSpeech(page, [LOCAL_POLISH]);
  await page.goto("/coding");
  await page.getByRole("button", { name: "Generuj" }).click();
  await expect(page.getByRole("img", { name: "Kodowanie" })).toBeVisible();
  const storage = await page.evaluate(() => Object.keys(localStorage).sort());
  await page.getByRole("button", { name: "Rozwiąż na ekranie" }).click();

  await game(page).getByRole("button", { name: "Strzałka w prawo", exact: true }).click();
  await speaker(page).click();
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "true");
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  const ask = page.getByRole("dialog", { name: "Gra trwa. Wyjść?" });
  await expect(ask).toBeVisible();
  await expect.poll(async () => (await speechLog(page)).cancels).toBe(1);
  expect((await speechLog(page)).speaking).toBe(false);
  await ask.getByRole("button", { name: "Zostań" }).click();
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "false");

  await speaker(page).click();
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(ask).toBeVisible();
  await expect.poll(async () => (await speechLog(page)).cancels).toBe(2);
  await ask.getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  expect((await speechLog(page)).speaking).toBe(false);
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(storage);
});

test("leaving an empty board stops the reading", async ({ page }) => {
  await openCoding(page, [LOCAL_POLISH]);
  await speaker(page).click();
  await game(page).getByRole("button", { name: "Wyjdź" }).click();
  await expect(game(page)).toHaveCount(0);
  const log = await speechLog(page);
  expect(log.speaking).toBe(false);
  expect(log.cancels).toBe(1);
});

test("Enter still checks the board after the speaker, and a new card stops the reading", async ({ page }) => {
  await openCoding(page, [LOCAL_POLISH], { wykonaj: true });
  const before = await cardKey(page);
  for (const key of await wykonajKeys(page)) {
    await game(page).press(key);
  }
  await speaker(page).click();
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "true");
  // The tap keeps the focus on the view, so Enter checks the board instead of pressing the speaker.
  await page.keyboard.press("Enter");
  const next = game(page).getByRole("button", { name: "Nowa karta" });
  await expect(next).toBeVisible();
  expect((await speechLog(page)).spoken).toHaveLength(1);
  // Solving does not stop the reading either.
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "true");

  await next.click();
  await expect.poll(() => cardKey(page)).not.toBe(before);
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "false");
  const log = await speechLog(page);
  expect(log.cancels).toBe(1);
  expect(log.speaking).toBe(false);
});
