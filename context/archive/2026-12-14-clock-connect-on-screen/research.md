---
date: 2026-12-14
researcher: Claude (Sonnet 5.5)
git_commit: b7b5a37560e933788a83ec6b96e78b4bfeb87097
branch: claude/recursing-chatterjee-753ba2
repository: printo-kids
topic: "Zegar na ekranie (Połącz): co z „Cieni” da się wydzielić i co trzeba dodać"
tags: [research, clock, shadows, on-screen]
status: complete
last_updated: 2026-12-14
last_updated_by: Claude (Sonnet 5.5)
---

# Research: Zegar na ekranie (tryb Połącz)

## Summary

Stan kreski „Cieni” (`src/lib/shadows/play.ts`) zależy od karty w jednym miejscu: `startPlay` bierze liczbę obrazków, `checkPlay` i `pressKey` biorą odpowiedź `answerOf(card)`. Reszta (tapDot, tapEraser, unlink, canCheck, playInProgress) to czysta logika na `links`. Karta Zegar w trybie Połącz ma ten sam kształt odpowiedzi: tarcza `i` (lewa kolumna) łączy się z cyfrowym zegarem w wierszu `j`, gdzie `card.order[j] === i`. Wydzielenie wspólnego rdzenia jest więc proste, a pozostałe elementy (PlayShell, PaletteButton, RoundButton, `line-hit.ts`) są już ogólne.

## Detailed Findings

### Logika kreski (do wydzielenia)

- `src/lib/shadows/play.ts:12-34` typy `ShadowsSide` (`"picture"|"shadow"`), `ShadowsDot`, `ShadowsPlayState` (`links`, `selected`, `cursor`, `eraser`, `dirty`, `solved`, `wrong`).
- `play.ts:36-46` `startPlay(card)` używa tylko `card.pictures.length`; `play.ts:140-186` `pressKey`/`checkPlay` używają `answerOf(card)`; reszta nie zna karty.
- Nazwy stron są nazwami domeny „Cieni”; zegar potrzebuje własnych (tarcza / zegar cyfrowy). Rdzeń musi być sparametryzowany nazwami stron, żeby stan „Cieni” (`side: "picture"|"shadow"`) i jego `play.test.ts` (321 linii) zostały bez zmian.
- `src/lib/shadows/line-hit.ts` jest już ogólny (geometria wchodzi parametrem) i służy gumce „najbliższa kreska” (GitHub 603).

### Karta Zegar

- `src/lib/clock/card.ts:18-29` `ClockCard`: `times`, `order` (w Połącz: `order[i]` = indeks czasu pokazanego przez i-ty zegar cyfrowy; żaden nie stoi w rzędzie własnej tarczy, `card.ts:123`). Odpowiedź tarczy `t` = wiersz `j` z `order[j] === t`. Takiej funkcji (`answerOf`) w `clock/` jeszcze nie ma.
- Połącz ma 5 tarcz (`levels.ts`, `mode.dials`); `CLOCK_SHEET.matchMaxDial` 46 mm, cyfrowy 42×15 mm, kropka 7 mm od tarczy (`src/lib/clock/sheet.ts`).
- `src/lib/clock/layout.ts` ma `drawDial(cx, cy, r, minuteTicks, time)` (tiki, cyfry, wskazówki) i `partOfDay`; `ClockSheet.tsx:148-208` rysuje tarcze, `DigitalClock`, pory dnia (przy „24 h”). `DigitalClock` i `CentredText` są lokalne w `ClockSheet.tsx` (nie eksportowane).
- `ClockGenerator.tsx` nie przekazuje `onPlay` do `CardPage` (`CardPage.tsx:43,73,197-202`: przycisk jest, gdy `onPlay !== undefined`). Przy decyzji „ukryty poza Połącz” `onPlay` przekazujemy tylko gdy `modeId === "polacz"`.

### Widok gry „Cieni” (wzorzec)

- `ShadowsPlay.tsx` (142 linie): stan w `useState`, nowa karta resetuje grę po `shadowsCardKey`, `PlayShell` z `boardAspect`, `PaletteButton` „Gumka”, `RoundButton` „Sprawdź”.
- `ShadowsPlayBoard.tsx` (236 linii): jeden SVG, jednostki planszy, pola stuknięcia = pół wiersza (`halfRow`), kreska `--primary`, zła `--destructive`, `data-dot`, `data-line`, `data-answer`, gumka z `eraseNearest`.

### Katalog i „Jak to działa”

- `src/lib/cards.ts:36-43` „Cienie” mają `onScreen: true` i zdanie o ekranie w `description`; Zegar (`cards.ts:177-184`) ma `onScreen` nieustawione. Tag i przełącznik czytają `"onScreen" in kind` (`CardCatalog.astro`), `cardsOnScreen` (`cards.ts:217`) i `cards.test.ts`.
- „Jak to działa” czyta `description` kart; osobnej edycji `how-it-works.astro` może nie być potrzeba (do sprawdzenia w planie).

### Testy

- `package.json` skrypt `test` wymienia pliki testów wprost; nowy `play.test.ts` trzeba dopisać. e2e: `tests/e2e/shadows-on-screen.spec.ts` (374 linie, tylko projekt `chromium`) i `shadows-on-screen-layout.spec.ts` (100 linii, wszystkie projekty, pole stuknięcia ≥ 56 px, bez przewijania, pionowo i poziomo na phone-360).
- Stryker: `stryker/on-screen-shadows.config.json`; zakres Zegara to S-71, poza tą zmianą.

## Decyzje użytkowniczki (2026-12-14, Open Questions 29)

Przycisk „Rozwiąż na ekranie” ukryty w Odczytaj i Dorysuj; karta Zegar dostaje tag „Interaktywna”; pora dnia zostaje w widoku gry.

## Open Questions

- Układ planszy: pięć wierszy po ~50 jednostek, wąska plansza (proporcja ok. 0,6). Czy mieści się z paskiem narzędzi na telefonie 360×640 przy polu stuknięcia ≥ 56 px, rozstrzygnie e2e układu.
- Czy opis w `cards.ts` wystarcza dla „Jak to działa” (sprawdzić `how-it-works.astro`).
