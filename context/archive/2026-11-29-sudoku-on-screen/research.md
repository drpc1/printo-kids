---
date: 2026-11-30T09:42:48+01:00
researcher: Claude (sesja S-56)
git_commit: 40ce98b0
branch: claude/sudoku-on-screen-2bd969
repository: drpc1/printo-kids
topic: "S-56 sudoku-on-screen: pełnoekranowy widok gry sudoku na /sudoku — skąd wziąć kartę, ustawienia i postać, jak zbudować widok, co z makiety przenieść, jak testować"
tags: [research, sudoku, on-screen, CardPage, useCardPage, print-contract, playwright, glossary]
status: complete
last_updated: 2026-11-30
last_updated_by: Claude (sesja S-56)
---

# Research: Sudoku na ekranie (S-56)

**Date**: 2026-11-30T09:42:48+01:00
**Git Commit**: 40ce98b0 (main po PR 530)
**Branch**: claude/sudoku-on-screen-2bd969
**Repository**: drpc1/printo-kids

## Research Question

Jak wpiąć w `/sudoku` przycisk „Rozwiąż na ekranie” i pełnoekranowy widok gry (US-43, FR-053, Business Logic „Karty na ekranie”), korzystając z istniejącej karty, ustawień z paska i postaci; które zachowania makiety (`context/changes/interactive-cards-sudoku/mockup.mts`) przenieść; jakie kontrakty (druk, zależności, testy) zmiana musi zachować i jak ją testować na telefonach i tablecie.

## Summary

- **Wszystko, czego gra potrzebuje, już jest w `SudokuGenerator`.** Pokazana karta to `view.verified.card` (`SudokuCard`: `givens`, `solution`, `shapes`, `symbols`, `size`, `key`; `src/lib/sudoku/generate.ts:18-29`), kolory to `memory.settings.colors` (`src/components/SudokuGenerator.tsx:54-55`), postać to `bar.character` i `bar.characterSrc` (`null` przy „Brak”; `src/hooks/useBarCharacter.ts:21,37`). Nowa plansza z tymi samymi ustawieniami to ten sam `generateSheet(sheet, sudokuEngine, memory.settings, Math.random)`, którego używa Generuj (`SudokuGenerator.tsx:58-60`); `previousKey` w `generateSheet` (`src/lib/sheet-state.ts:30-32`) chroni przed powtórką tej samej karty.
- **Przycisk obok Drukuj musi wejść do `CardPage`**, bo to on rysuje wiersz Generuj / Drukuj (`src/components/CardPage.tsx:174-190`). Najmniejsza zmiana to opcjonalny prop (np. `onPlay`), który rysuje trzeci przycisk tylko wtedy, gdy strona go poda; inne karty go nie podają, więc nie mają przycisku. Wiersz siedzi już w bloku `print:hidden` (`CardPage.tsx:171`), więc przycisk nie potrzebuje nowej klasy `print:hidden` (test pilnuje dokładnej listy takich klas w `CardPage.tsx`: `src/lib/sheet/print-contract.test.ts:128-131,144-149`).
- **Widok gry powinien żyć poza `#worksheet-home` i w osobnym pliku.** Reguły druku w `GeneratorShell.astro` dotyczą każdego `svg` w `#worksheet-home` (`src/components/GeneratorShell.astro:107-113`, iOS `:124-130`), a test druku bierze **pierwszy** `<svg className={cn(...)}>` z `SudokuGenerator.tsx` i oczekuje na nim klas A4 (`print-contract.test.ts:258-267`, helper `:741`). Komponent gry w osobnym pliku, wyrenderowany w portalu (np. radix `Dialog` z `src/components/ui/dialog.tsx:17-36`, którego overlay ma już `print:hidden`), nie łamie żadnego z tych testów i nie trafia na wydruk.
- **W repo nie ma jeszcze `history.pushState`/`popstate`, Fullscreen API, `createPortal` ani własnych `@keyframes`** (przeszukane `src/`; animacje dają tylko `tw-animate-css` i `transition-*`). Wstecz, przytrzymanie i animacje pochwały są nowe.
- **Logika gry to czysta funkcja do wydzielenia w `src/lib/sudoku/`.** Makieta trzyma cały stan w dwóch zmiennych (`selected`, `tool`) i płaskiej tablicy pól (`mockup.mts:270-271,326`); stempel, „pole, potem symbol”, gumka, szarzenie, ✓ i sprawdzenie to ok. 60 linii (`mockup.mts:428-518`). Moduł w `src/lib` da się testować `node --test` bez DOM (w repo nie ma testów komponentów React ani jsdom). Nowy plik testu trzeba dopisać do skryptu `test` w `package.json:12` (pilnuje tego `src/lib/test-script.test.ts:28-37`).
- **Komponenty nie mogą importować `src/lib/sudoku/generate.ts` w czasie działania** (reguła `cards-only-through-engines`, `.dependency-cruiser.cjs:130-143`; import samych typów wolno). Gra dostaje kartę od `SudokuGenerator`, więc tej reguły nie dotyka.
- **Kolejność palety to kolejność ramki „Użyj:”**: kształty karty posortowane po `SUDOKU_SHAPES` (`src/lib/sudoku/shape-list.ts:62-63`, makieta `paletteOrder` `mockup.mts:396-399`), a nie po indeksie symbolu (`card.shapes[i]` to kształt symbolu `i`, `generate.ts:22-23`). Cyfry rosnąco. Klawisze 1–N idą tą samą kolejnością.
- **Rysunki i kolory są gotowe**: `sudokuShapePath(id, cx, cy, size)` (`src/lib/sudoku/shapes.ts`), `sudokuShapeInk(id, colors)` (`src/lib/sudoku/colors.ts:20-22`, tokeny `--symmetry-*` z `src/styles/global.css:59-68`), `sudokuBlock(size)` (`src/lib/sudoku/block.ts`). Pola podane w makiecie mają tło `--muted` (`mockup.mts:210-211`), złe pola kolor `--foreground` (`mockup.mts:153`).
- **E2E**: CI uruchamia projekty `chromium` (1280×720), `phone-360` (360×780, touch), `pixel-7` (412×839) i `tablet-768` (768×1024, touch) (`playwright.config.ts:37-55`, `.github/workflows/ci.yml`); `iphone-13` (WebKit) tylko w ręcznym `e2e-phone.yml`. Telefonu w poziomie nie ma jako projektu — spec może ustawić viewport sam.

## Detailed Findings

### 1. Skąd gra bierze kartę, ustawienia i postać

- `SudokuGenerator` trzyma kartę w `useState<SheetState<SudokuCard>>` (`SudokuGenerator.tsx:52`), a widok liczy `sheetView(sheet, sudokuSpec.contentKey(memory.settings))` (`:55`). Karta do pokazania to `view.verified.card` tylko przy `view.kind === "showing"` (`src/lib/sheet-state.ts:80-92`); przy zmianie ustawień, których karta nie pasuje, widok jest `unavailable` i Drukuj jest wyłączone (`SudokuGenerator.tsx:157`). Ten sam warunek (`view.kind === "showing"`) nadaje się na „przycisk aktywny przy pokazanej karcie”.
- `SudokuCard.givens` to wiersze indeksów symboli albo `null`, `solution` to pełna plansza indeksów (`generate.ts:16,25-26`). Sprawdzenie w makiecie porównuje tylko pola niepodane z rozwiązaniem (`mockup.mts:504`) — tak samo jak „porównanie z jedynym rozwiązaniem” z US-43. Generator gwarantuje jedno rozwiązanie (`sudokuCardProblems`, kod `not-unique`, `generate.ts:31-40`).
- Kolory: `const { colors, ...settings } = memory.settings` (`SudokuGenerator.tsx:54`); przełącznik Kolory jest tylko przy kształtach (`:117-125`). Przy cyfrach kolorów nie ma — gra powinna liczyć `colors && card.symbols === "shapes"` albo po prostu nie używać koloru przy cyfrach (`SudokuSheet` rysuje cyfry zawsze `var(--foreground)`, `:240-245`).
- Postać: `useCardPage()` zwraca `bar` (`src/hooks/useCardPage.ts:9-22`); `bar.characterSrc` to adres obrazka z katalogu albo własnego obrazka rodzica, `null` przy „Brak” (`useBarCharacter.ts:37`, `src/lib/sheet/character.ts:342-348`). Makieta używa `/characters/<id>.webp` (`mockup.mts:534-543`); produkt powinien wziąć `bar.characterSrc`, bo to obejmuje własny obrazek.
- `waitingForChild` (2+ profile, żaden niewybrany; `src/hooks/useChildProfileVisit.ts:54`) blokuje Generuj (`CardPage.tsx:95-100`). Przy takim stanie karty i tak nie ma, ale przycisk gry i „nowa plansza” powinny respektować ten sam warunek co Generuj.
- „Nowa plansza” po pochwale: jeśli gra wywoła stronę (`handleGenerate`), nowa karta zastępuje kartę strony, a po wyjściu strona pokazuje tę, którą dziecko ostatnio dostało (z `printed: false`, `sheet-state.ts:52-53`). Alternatywa — osobna karta tylko w grze — rozjechałaby „po wyjściu ta sama karta”. To wybór dla planu (Open Questions).

### 2. Gdzie przycisk „Rozwiąż na ekranie”

- Wiersz po pokazaniu karty: `GenerateButton` (`flex-1 sm:flex-none`) i Drukuj (`flex-1 sm:ml-auto sm:flex-none`) w `div` `flex w-full items-center gap-3 sm:gap-4` (`CardPage.tsx:174-190`). Trzeci przycisk na telefonie 360 px w tym wierszu ciśnie trzy `flex-1` obok siebie; guardrail PRD mówi, że Generuj i Drukuj nie mogą na siebie nachodzić (`phone-layout.spec.ts` pilnuje tego dla sudoku, `tests/e2e/phone-layout.spec.ts:189-300`). Plan musi zdecydować, czy przycisk gry idzie do tego wiersza, czy pod nim / nad nim na telefonie.
- `ACTION_BUTTON_CLASS` i `GenerateButton` są w `src/components/GenerateButton.tsx`; Drukuj to `Button variant="default"` z ikoną `Printer` z `lucide-react` (`CardPage.tsx:181-189`).
- `assertCardPageShell` wymaga, żeby `SudokuGenerator` przekazywał `controls=`, `sheet=`, `onGenerate=` do `<CardPage` (`print-contract.test.ts:698-703`); dodatkowy prop tego nie łamie.

### 3. Widok gry: pełny ekran, bez paska, profilu, stopki i druku

- Powłoka: `src/pages/sudoku.astro` → `<GeneratorShell>` → `<SudokuGenerator client:only="react" />`; `GeneratorShell` ma `<main id="worksheet-home">` z linkiem do katalogu (`absolute top-4 left-4 z-40 … print:hidden`, `GeneratorShell.astro:16-21`), h1, opisem, slotem i `<SiteFooter/>` (`:38-46`). Róg profilu to `absolute top-4 right-4 z-40 … print:hidden` (`src/components/ProfileCorner.tsx:332`). Warstwa gry z `z-50` i `fixed inset-0` nad tym wszystkim zasłania pasek, róg i stopkę bez ich zmieniania.
- Radix `Dialog` (`src/components/ui/dialog.tsx`) daje portal do `body`, pułapkę fokusu, `aria-modal` i blokadę przewijania; `DialogOverlay` ma `fixed inset-0 z-50 print:hidden` (`dialog.tsx:25-36`). `DialogContent` to wyśrodkowana karta z przyciskiem „Zamknij” (`:38-119`), więc widok gry potrzebuje własnej treści na `DialogPrimitive.Content` z `inset-0`, bez „Zamknij”. Radix zamyka na Esc — US-43 każe wychodzić przytrzymaniem albo Wstecz, więc plan musi wybrać: zablokować Esc (`onEscapeKeyDown` z `preventDefault`) albo uznać Esc na komputerze za wyjście rodzica.
- Druk w trakcie gry (Ctrl+P): `beforeprint` oznacza kartę jako wydrukowaną (`CardPage.tsx:103-109`), a reguły druku chowają `button`, `a`, `p`, `h1` tylko w `#worksheet-home` (`GeneratorShell.astro:101-106`). Widok gry poza `#worksheet-home` musi mieć własne `print:hidden`, żeby „widok gry się nie drukuje” — wtedy wydruk to ta sama karta A4, co dziś.
- Makieta: `#game { position:fixed; inset:0; display:grid; grid-template-rows:auto minmax(0,1fr) auto }` z paddingiem `max(10px, env(safe-area-inset-*))` i `viewport-fit=cover`, `maximum-scale=1` (`mockup.mts:175-180,705`). Produkt ma własny `<meta viewport>` w layoutcie; zmiana `maximum-scale` dotknęłaby wszystkich stron, więc w produkcie wystarcza `touch-action: manipulation` na widoku gry (`mockup.mts:158`).

### 4. Wstecz i przytrzymanie

- Brak precedensu w repo (przeszukane `src/` pod `pushState`, `popstate`, `requestFullscreen`, `createPortal`). Wzór: przy otwarciu `history.pushState({ sudokuPlay: true }, "")`, `popstate` zamyka widok; przytrzymanie wywołuje `history.back()`, żeby wpis historii nie został. `src/layouts/` nie używa `ClientRouter` / `ViewTransitions` (grep 2026-11-30), więc strony to zwykłe przeładowania i nic poza grą nie słucha `popstate`.
- Przytrzymanie w makiecie: `pointerdown` → klasa `holding` + `setTimeout(…, 900)`; `pointerup/pointerleave/pointercancel` → anuluj; pierścień postępu przez `stroke-dashoffset` z `transition 0.9s linear` (`mockup.mts:203-208,652-660`); `contextmenu` zablokowane na przycisku i w całym widoku (`:660-661`). W makiecie przytrzymanie otwiera panel „Jak poszło” (S-58) — w S-56 ten sam gest ma wychodzić z gry.

### 5. Zachowanie gry z makiety (do przeniesienia)

- **Stan**: `selected` (pole czekające na symbol albo kursor klawiatury), `tool` (indeks symbolu, `"eraser"` albo `null`), `cells` (płaska tablica, −1 = puste, start z `givens`), `dirty`, `solved`, `marks` (`mockup.mts:270-271,326-327`).
- **`tapCell(i)`** (`:478-485`): po rozwiązaniu nic; pole podane → krótki błysk `nope` (licznik stuknięć to S-58); bez narzędzia → zaznacza / odznacza pole; gumka → czyści; stempel → wstawia, a to samo stuknięcie tym samym symbolem czyści.
- **`tapTool(v)`** (`:487-499`): przy zaznaczonym polu i bez narzędzia wstawia raz i odznacza pole; inaczej włącza / wyłącza stempel (`tool = tool === v ? null : v`).
- **`setCell`** (`:460-474`): bez zmian, gdy wartość ta sama albo plansza rozwiązana; inaczej `dirty = true` i znika ramka błędu tego pola.
- **Szarzenie** (`:435-436`): symbol, którego na planszy (podane + dziecka, także złe) jest `≥ n`, dostaje `opacity 0.3`, nadal działa; gumka nigdy.
- **✓** (`:448-453`): aktywny, gdy plansza pełna i `dirty`; `check()` ustawia `dirty = false`, więc po sprawdzeniu ✓ czeka na zmianę planszy.
- **Złe sprawdzenie, wariant „cells”** (`:212-214,521-527`): przerywana zaokrąglona ramka w kolorze `--foreground` na złych polach (`stroke-dasharray 14 10`), lekki obrót kształtu; ramka znika po zmianie pola. Drugi wariant („hint”: trzęsienie planszy, `:221,247`) to materiał dla S-57.
- **Pochwała** (`:510-561`): postać `position:fixed`, 55% boku planszy, wyśrodkowana na planszy, animacja 2,2 s (wskok i dwa podskoki); 16 gwiazdek w kolorach kredek (ścieżka `sudokuShapePath("star", 50, 50, 90)`), lot 1,1 s z opóźnieniem do 0,25 s; po rozwiązaniu ✓ zamienia się w strzałkę „nowa plansza” (`:132,197-201`).
- **Klawiatura** (`:663-688`): strzałki przesuwają kursor (bez zawijania w poziomie), cyfry 1–N wstawiają symbol w kolejności palety w zaznaczone pole, Backspace/Delete czyszczą, Enter sprawdza. Spacja w makiecie stosuje stempel albo odznacza pole — US-43 jej nie wymienia.
- **Układ** (`:175-242`): plansza to jedno skalowalne SVG (viewBox `n*100+12`), zajmuje resztę wysokości; paleta `clamp(56px, …, 92px)` w jednym rzędzie, gumka na końcu; ✓ `clamp(64px, 17vw, 100px)`. W poziomie (`orientation: landscape` i `min-aspect-ratio: 5/4`) plansza po lewej, paleta i ✓ po prawej, przycisk w rogu odsunięty od planszy. Makieta **nie ma** minimum pola w px; wartości z PRD (ok. 38 px na 9×9, ok. 85 px na 4×4) wynikają z szerokości telefonu. Na `phone-360` przy paddingu 10 px i marginesie viewBoxa 9×9 daje ok. 37 px, czyli tuż pod 38 — plan powinien to zmierzyć w e2e.
- **Dotyk** (`:158-159`): `user-select:none`, `-webkit-touch-callout:none`, `touch-action:manipulation`, `overscroll-behavior:none`, `-webkit-tap-highlight-color: transparent`; zaznaczenie, postać i gwiazdki mają `pointer-events:none`.
- **Nie przenosić (S-58 i rusztowanie makiety)**: `localStorage` (`:264,274-284`), zdarzenia, sprawdzenia ze zrzutami, `givenTaps`, czasy, historia (`:326-328,466,505,512-513`), panel „Jak poszło” (`:135-148,564-629`), ekran ustawień makiety (`:87-121,303-318`), gotowe plansze (`:18-23,57-70`), przełączniki wariantów (postać cały czas, trzęsienie).

### 6. Testy

- `npm test` = `node --experimental-strip-types --test` na jawnej liście plików (`package.json:12`); lista jest pilnowana (`src/lib/test-script.test.ts:28-37`). Moduły `src/lib` importują się ścieżką względną z `.ts` (np. `src/lib/sudoku/engine.ts:5-8`). Testów komponentów React w repo nie ma; komponenty sprawdza Playwright i testy tekstu źródła (`print-contract.test.ts`, `character.test.ts:104`).
- E2E w `tests/e2e/*.spec.ts`, z komentarzem `// Provenance: <change-id>`; selektory po roli i polskiej nazwie, atrybuty `data-*` zamiast `data-testid` (`data-card-key` na karcie, `SudokuGenerator.tsx:229`). Pomocnicze funkcje są w każdym specu osobno: `choose()` (`tests/e2e/sudoku-levels.spec.ts:11-16`), zaślepka `window.print` (`tests/e2e/sudoku-reprint.spec.ts:8-18`), `viewportBox`/`overlaps`/`settle` (`tests/e2e/phone-layout.spec.ts:189-300`). Pomijanie projektów: `test.skip(testInfo.project.name !== "chromium", …)` albo `test.skip(({ isMobile }) => isMobile, …)`.
- Stryker dla sudoku mutuje tylko `generate.ts` (`stryker/sudoku.config.json`); zakres dla gry to S-59.

### 7. „Jak to działa”

- Opis sudoku to `CARD_KINDS` → `description` w `src/lib/cards.ts:137-145` (dziś trzy zdania; pole ma mieć „dwa–trzy zdania”, `cards.ts:23-24`). Strona `src/pages/how-it-works.astro:72-101` rysuje go jako akapit wiersza. Żaden test nie pinuje tego zdania (`cards.test.ts:34-37` sprawdza tylko niepusty opis). Dopisanie czwartego zdania łamie konwencję „dwa–trzy” — plan może przeredagować do trzech.

### 8. Kolory i animacje

- Tokeny ról w `src/styles/global.css:6-94` (`background`, `foreground`, `card`, `primary`, `muted`, `muted-foreground`, `border`, `ring`, `destructive`…), kredki `--symmetry-*` (`:59-68`, tylko `:root`, poza `@theme`, więc przez `var(--symmetry-…)`). Brak własnych `@keyframes`; `tw-animate-css` jest zaimportowane (`:1-2`). Animacje wskoku, gwiazdek, błysku i ramki trzeba dopisać (keyframes w `global.css` albo w komponencie); `prefers-reduced-motion` nie ma dziś precedensu.

### 9. Słownik

- Format: tabela `| Termin | Znaczy | W kodzie | Nie nazywaj |` w sekcjach `context/domain/glossary.md` (Karty :11, Poziomy :61, Obiekty i symbole :71, Postać i profil :88, Kontrakt karty :107, „Czego jeszcze nie ma w kodzie” :139). Najbliższy precedens trybu tylko na ekranie: „Pokaż rozwiązanie” (:85). Brak haseł: widok gry, paleta, stempel, pole podane, szarzenie, sprawdzenie (✓), pochwała — do dopisania przed kodem (AGENTS.md).

## Code References

- `src/components/SudokuGenerator.tsx:50-170` — strona sudoku: stan karty, ustawienia, postać, `CardPage`.
- `src/components/SudokuGenerator.tsx:172-347` — `SudokuSheet`, rysunek karty A4 (wzór rysowania pól, kształtów, cyfr i linii bloków).
- `src/components/CardPage.tsx:174-190` — wiersz Generuj / Drukuj.
- `src/hooks/useCardPage.ts:9-22`, `src/hooks/useBarCharacter.ts:21-37` — postać z paska (`character`, `characterSrc`).
- `src/lib/sheet-state.ts:10-92` — `SheetState`, `generateSheet`, `sheetView`.
- `src/lib/sudoku/generate.ts:16-29` — `SudokuGrid`, `SudokuCard`.
- `src/lib/sudoku/shape-list.ts:56-83` — kolejność ramki „Użyj:”.
- `src/lib/sudoku/colors.ts:20-22`, `src/lib/sudoku/shapes.ts`, `src/lib/sudoku/block.ts` — rysunki, kredki, bloki.
- `src/components/GeneratorShell.astro:49-130` — `@page` i reguły druku dla `#worksheet-home`.
- `src/components/ui/dialog.tsx:17-119` — portal, overlay `print:hidden`, `DialogContent`.
- `src/lib/sheet/print-contract.test.ts:128-149,258-292,698-756` — kontrakty druku, które zmiana musi zachować.
- `.dependency-cruiser.cjs:130-143` — `cards-only-through-engines`.
- `package.json:12`, `src/lib/test-script.test.ts:28-37` — lista testów.
- `playwright.config.ts:37-55`, `.github/workflows/ci.yml` — projekty e2e w CI.
- `src/lib/cards.ts:137-145` — opis sudoku na „Jak to działa”.
- `context/changes/interactive-cards-sudoku/mockup.mts:150-688` — zachowanie makiety (CSS i JS).

## Architecture Insights

- Strona karty = `CardPage` + `useCardPage` + własny moduł z regułami i SVG (AGENTS.md). Gra pasuje do tego podziału: reguły gry jako czysta funkcja w `src/lib/sudoku/` (testowalna `node --test`), widok jako komponent React obok `SudokuGenerator`, a `CardPage` dostaje tylko miejsce na przycisk.
- Karta przechodzi z generatora do widoków tylko przez silnik (`sudokuEngine`) i `SheetState`; gra nie potrzebuje nowego dostępu do generatora.
- Zasady „tylko na ekranie, nie drukowane, niezapamiętywane” już istnieją dla „Pokaż rozwiązanie”; gra je rozszerza o cały widok.
- Wariant po złym sprawdzeniu (S-57) najłatwiej podmienić, gdy logika zwraca tylko listę złych pól, a widok wybiera sposób pokazania jednym miejscem (np. jedna funkcja / komponent `WrongCheck`).

## Historical Context (from prior changes)

- `context/changes/interactive-cards-sudoku/frame.md` — ujęcie: dziecko samo, nie czyta; błąd dopiero na końcu; ekran zdejmuje koszt rysowania. Decyzje po teście v1 (sekcja „Makieta”): tylko ✓, oba sposoby wstawiania, szarzenie, postać przy pochwale, kolory domyślnie wyłączone — zgodne z PRD v7 US-43.
- `context/changes/interactive-cards-sudoku/mockup-notes.md` — arkusz testu z dzieckiem; jego wynik zasila S-57 i S-58, nie S-56.
- Makieta ma zostać na stagingu (`/mockup-sudoku.html`); `frame.md` mówi „usunąć przed wydaniem na `prod`”, a brief S-56 każe jej nie usuwać w tej zmianie.

## Related Research

Nie dotyczy (brak wcześniejszych `research.md` o kartach na ekranie).

## Open Questions

Do rozstrzygnięcia w planie (wybory techniczne, nie produktowe):

1. „Nowa plansza” po pochwale: zastępuje kartę strony (rekomendacja: tak, ten sam `generateSheet`, więc po wyjściu Drukuj drukuje tę planszę) czy żyje tylko w grze?
2. Miejsce przycisku „Rozwiąż na ekranie” na telefonie 360 px: w wierszu z Generuj i Drukuj czy w osobnym wierszu, tak żeby żadne dwa przyciski na siebie nie nachodziły (`phone-layout.spec.ts`).
3. Esc na komputerze: blokować (tylko przytrzymanie i Wstecz) czy traktować jako wyjście rodzica.
4. Pole 9×9 na `phone-360`: ok. 37 px przy paddingu jak w makiecie, wobec „co najmniej ok. 38 px” w PRD — zmniejszyć padding/margines viewBoxa albo uznać 38 px za przybliżenie.
5. Opis sudoku na „Jak to działa” ma dziś trzy zdania; dopisać zdanie o grze i przeredagować do trzech czy zostawić cztery.
6. `prefers-reduced-motion` dla wskoku postaci i gwiazdek — w repo brak precedensu.

Produktowe, poza S-56: wariant po złym sprawdzeniu (S-57, PRD OQ 23), przycisk przy 4×4 (PRD OQ 24, startowo jest), „jak poszło” i zapis (S-58, PRD OQ 25).
