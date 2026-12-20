---
date: 2026-12-07
researcher: Claude (Sonnet 5.5)
git_commit: 7691671d74aa077f6959c70322597720b88b77a4
branch: feat/gh600-shadows-eraser
repository: printo-kids
topic: "Cienie na ekranie: jak gumka mogłaby zdejmować linię po dotknięciu jej środka (GitHub 603)"
tags: [research, codebase, shadows, play, eraser, svg]
status: complete
last_updated: 2026-12-07
last_updated_by: Claude (Sonnet 5.5)
---

# Research: gumka w „Cieniach” a dotknięcie środka linii

## Research Question

Dziś gumka w „Cieniach” na ekranie zdejmuje linię tylko po dotknięciu kropki na jej końcu. Jak jest to zbudowane, co trzeba zmienić, żeby linię dało się zdjąć dotknięciem w dowolnym miejscu jej długości, i czy ten sam problem mają inne karty z gumką?

## Summary

- Linie są elementami SVG `<line>` z `pointerEvents="none"`, więc nie przyjmują dotyku ([ShadowsPlayBoard.tsx:106-118](../../../src/components/ShadowsPlayBoard.tsx)). To jedyna przyczyna: nie ma żadnego elementu, który odebrałby dotyk w środku linii.
- Dotyk odbierają wyłącznie przezroczyste prostokąty „połówek rzędów” (obrazek albo cień z kropką); ich `onClick` woła `onTap({ side, row })` ([ShadowsPlayBoard.tsx:165-186](../../../src/components/ShadowsPlayBoard.tsx)). Prostokąt sięga `HIT_PAST_DOT = 11` jednostek za kropkę ku środkowi, a środek planszy (`MIDDLE = 44`, ok. 22 jednostki po 11 z każdej strony) zostaje poza nim ([ShadowsPlayBoard.tsx:12-24, 40-44](../../../src/components/ShadowsPlayBoard.tsx)).
- Reguły są w czystym module: przy włączonej gumce `tapDot` wywołuje `unlink(state, dot)`, które zdejmuje linię kończącą się w tej kropce ([play.ts:110-116, 91-94](../../../src/lib/shadows/play.ts)). Linia ma jednoznaczny identyfikator: indeks obrazka (`links[picture]`). Zdjęcie linii po jej dotknięciu da się więc zrobić istniejącą regułą, wywołując `tapDot` z kropką obrazka tej linii, bez nowej funkcji w `play.ts`.
- Inne karty: na inspected ścieżce (`src/lib/money/play.ts`, `odd-one-out/play.ts`, `sequence/play.ts`, `sudoku/play.ts`, odpowiadające `*PlayBoard.tsx` i `*Play.tsx`) gumka działa na pole lub rząd, nie na linię. Linie rysuje na ekranie tylko „Cienie”; zmiana nie dotyczy „Kto ma więcej” ani „Który nie pasuje”. Nie sprawdzałem `SizeOrderPlay` (brak gumki wg PRD, `prd.md:830`).

## Detailed Findings

### Rendering i dotyk planszy

- Plansza to jeden SVG o `viewBox` w jednostkach planszy: `FIELD 30`, `DOT_GAP 5`, `MIDDLE 44`, `ROW 34`, `LINE_WIDTH 2.8` ([ShadowsPlayBoard.tsx:12-22](../../../src/components/ShadowsPlayBoard.tsx)). SVG skaluje się do miejsca, jakie da `PlayShell` (`boardAspect`).
- Kolejność warstw: obrazki, linie (`pointerEvents="none"`), kropki i pierścienie zaznaczenia (`pointerEvents="none"`), kursor klawiatury, na końcu przezroczyste pola dotyku ([ShadowsPlayBoard.tsx:103-186](../../../src/components/ShadowsPlayBoard.tsx)). Pola dotyku leżą na wierzchu, ale są dwoma pasami po bokach; środkowy pas jest pusty.
- Linie biegną ukośnie, od `(PICTURE_DOT_X, rowCenter(picture))` do `(SHADOW_DOT_X, rowCenter(shadow))` ([ShadowsPlayBoard.tsx:106-118](../../../src/components/ShadowsPlayBoard.tsx)). Przy sąsiednich rzędach linie leżą blisko siebie i mogą się krzyżować; obszary trafienia linii (grube) będą się więc nakładać.

### Reguły (`play.ts`)

- `ShadowsPlayState.links[picture]` = rząd cienia albo `null`; kropka ma najwyżej jedną linię ([play.ts:20-22, 56-66](../../../src/lib/shadows/play.ts)).
- Gumka: `tapEraser` przełącza `eraser`, zeruje `selected`; `tapDot` przy `eraser` robi `unlink` i nic więcej, w tym nie zaznacza kropki ([play.ts:97-116](../../../src/lib/shadows/play.ts)).
- Bez gumki dotyk kropki z linią też zdejmuje linię, gdy nic nie jest zaznaczone ([play.ts:118-121](../../../src/lib/shadows/play.ts)). To zachowanie nie jest przedmiotem zmiany; nowy obszar trafienia linii ma działać tylko przy włączonej gumce (kryterium z issue).
- Testy jednostkowe `tapDot`/gumki są w `src/lib/shadows/play.test.ts` (blok `the eraser`, od linii 190); e2e w `tests/e2e/shadows-on-screen.spec.ts` (selektory `[data-line="n"]`, przycisk „Gumka”, od linii ok. 142). Pliki e2e korzystają z `data-line`, więc ten atrybut musi zostać na rysowanej linii.

### Wymaganie w PRD

- Wiersz o gumce w US-48: „stuknięcie kropki z kreską zdejmuje tę kreskę, a stuknięcie kropki bez kreski nic nie robi” (`context/foundation/prd.md` ok. linii 858, decyzja 2026-12-07, GitHub 600). Zmiana rozszerza tę regułę o dotknięcie samej kreski, więc zdanie trzeba przepisać (nie dopisywać akapitu), a nie dopisać historię (AGENTS.md: PRD trzyma regułę, daty idą do `context/changes`).

## Code References

- `src/components/ShadowsPlayBoard.tsx:106-118` - `<line data-line>` z `pointerEvents="none"`
- `src/components/ShadowsPlayBoard.tsx:165-186` - pola dotyku połówek rzędów (jedyne elementy z `onClick`)
- `src/components/ShadowsPlayBoard.tsx:24, 40-44` - `HIT_PAST_DOT` i geometria pola dotyku
- `src/components/ShadowsPlay.tsx:106-112` - `onTap` → `tapDot`
- `src/lib/shadows/play.ts:91-116` - `unlink`, `tapEraser`, `tapDot` z gałęzią gumki
- `src/lib/shadows/play.test.ts:190` - testy gumki
- `tests/e2e/shadows-on-screen.spec.ts:40, 142` - selektor linii, przycisk Gumka
- `context/foundation/prd.md` (US-48, kryteria akceptacji, wiersz o gumce) - reguła do przepisania

## Architecture Insights

- Wzorzec repo: reguły czyste w `src/lib/<karta>/play.ts`, widok SVG tylko woła `onTap`. Warstwa dotyku jest osobną grupą `role="button"` z `data-*` dla e2e; nowy obszar trafienia linii pasuje do tego wzorca jako kolejna warstwa nad liniami (np. przezroczysty `<line>` o szerokim `stroke`, `pointerEvents="stroke"` albo `"all"`), z `onClick` wołającym `onTap({ side: "picture", row: picture })`.
- Obszar linii powinien być renderowany tylko gdy `state.eraser` jest `true` (bez gumki dotyk środka ma nic nie robić; nie przechwytuje też początku nowej linii, bo środek nie ma dziś celu dotyku).
- Kolejność warstw: obszar trafienia linii powinien leżeć pod polami dotyku połówek rzędów, żeby kropka (cel obecny) zachowała pierwszeństwo przy końcach linii; środek jest wolny.

## Historical Context (from prior changes)

- `context/changes/` nie ma folderu zmiany dla GitHub 600 (gumka); decyzja jest zapisana w PRD (data 2026-12-07) i w commicie `7691671d` na bieżącej gałęzi.
- Memory: zasada „/10x-impl-review przed każdym PR fazy”.

## Related Research

Brak (not applicable).

## Open Questions

1. Grubość obszaru trafienia: propozycja do planu to ok. 10-12 jednostek planszy (przy `ROW = 34` sąsiednie linie z kolejnych rzędów leżą min. 34 jednostki od siebie przy tych samych końcach, ale przy krzyżowaniu się linii obszary się nakładają). Trzeba ustalić, którą linię zdjąć w miejscu przecięcia (najbliższa środka dotyku vs. wyższa warstwa/ostatnia w DOM). Wymaga decyzji w planie, najlepiej sprawdzonej na telefonie.
2. Czy zachowanie bez gumki (dotyk kropki z linią zdejmuje linię) ma obejmować też dotyk samej linii? Issue mówi tylko o gumce; zakładam, że nie.
3. Test e2e: jak kliknąć w środek linii w Playwright (współrzędne z `boundingBox` elementu hit-area); do ustalenia w planie.
