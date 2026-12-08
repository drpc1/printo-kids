# Gumka zdejmuje linię w „Cieniach” po dotknięciu jej środka Implementation Plan

## Overview

W grze na ekranie „Cienie” (US-48) gumka zdejmuje dziś linię tylko po dotknięciu kropki na jej końcu. Zmiana (GitHub 603) pozwala zdjąć linię dotknięciem w dowolnym miejscu jej długości. Przy włączonej gumce środkowy pas planszy przyjmuje dotyk i zdejmuje linię najbliższą dotykowi.

## Current State Analysis

- Linie to `<line data-line>` z `pointerEvents="none"`, więc nie odbierają dotyku (`src/components/ShadowsPlayBoard.tsx:106-118`).
- Dotyk odbierają tylko przezroczyste prostokąty „połówek rzędów” (obrazek albo cień z kropką), każdy woła `onTap({ side, row })` (`src/components/ShadowsPlayBoard.tsx:165-186`). Sięgają `HIT_PAST_DOT = 11` jednostek za kropkę; środek (`MIDDLE = 44`, więc pas ok. 22 jednostek) nie ma celu dotyku (`ShadowsPlayBoard.tsx:12-24, 40-44`).
- Reguły: przy `state.eraser` `tapDot` robi `unlink` na kropce (`src/lib/shadows/play.ts:110-116`); linia ma stały identyfikator, indeks obrazka (`links[picture]`).
- Testy: jednostkowe w `src/lib/shadows/play.test.ts`, e2e w `tests/e2e/shadows-on-screen.spec.ts` (blok „the eraser…”, od linii 136). Skrypt `npm test` wymienia pliki testów jawnie (`package.json`, skrypt `test`), więc nowy plik testowy trzeba tam dopisać.
- Inne karty z gumką (pieniądze, „Który nie pasuje”, sekwencje, sudoku) nie rysują linii; zmiana ich nie dotyczy (research.md).

## Desired End State

Przy włączonej gumce dotknięcie w pobliżu linii, także w jej środku, zdejmuje tę linię i tylko ją. Gdy dwie linie się krzyżują, a dotyk wypada przy przecięciu, znika ta, do której dotyk jest bliżej. Dotyk poza promieniem trafienia każdej linii nic nie robi. Bez gumki środek planszy działa jak dotąd (nic nie robi). Dotyk kropek niezmieniony. Zdanie o gumce w US-48 opisuje nową regułę.

### Key Discoveries:

- Reguła zdjęcia linii już istnieje: wywołanie `tapDot` z kropką obrazka danej linii przy włączonej gumce wystarczy; `play.ts` się nie zmienia.
- Atrybut `data-line` musi zostać na rysowanej linii (korzystają z niego testy e2e).
- Warstwa dotyku linii musi leżeć pod polami dotyku połówek rzędów, żeby kropki zachowały pierwszeństwo przy końcach.

## What We're NOT Doing

- Nie zmieniamy reguł w `src/lib/shadows/play.ts` ani stanu gry.
- Nie ma dotyku linii bez gumki (decyzja: tylko z gumką).
- Nie zmieniamy „Kto ma więcej”, „Który nie pasuje” ani innych kart.
- Nie zmieniamy wyglądu linii ani kropek.
- Nie dodajemy zaznaczania ani podświetlania linii pod palcem.

## Implementation Approach

Wybór linii to czysta funkcja geometryczna, testowana osobno: odległość punktu dotyku od odcinka każdej narysowanej linii, wygrywa najmniejsza w promieniu trafienia. Widok tylko tłumaczy dotyk ekranowy na jednostki planszy i woła istniejące `onTap` dla kropki obrazka wybranej linii. Wybór „najbliższa dotyku” (a nie warstwa DOM) wynika z decyzji z planowania.

## Phase 1: Wybór najbliższej linii

### Overview

Czysta funkcja i jej testy jednostkowe, bez zmian w widoku.

### Changes Required:

#### 1. Funkcja wyboru linii

**File**: `src/lib/shadows/line-hit.ts` (nowy)

**Intent**: Dla punktu w jednostkach planszy zwraca indeks obrazka linii, która leży najbliżej i mieści się w promieniu trafienia, albo `null`. Przy remisie wygrywa niższy indeks obrazka (deterministycznie).

**Contract**: `nearestLinkedPicture(links, point, geometry): number | null`, gdzie `links` ma kształt `ShadowsPlayState["links"]` (rząd cienia albo `null`), `point` to `{ x, y }`, a `geometry` to `{ pictureX, shadowX, rowCenter(row): number, radius }`. Odległość to odległość punktu od odcinka od `(pictureX, rowCenter(picture))` do `(shadowX, rowCenter(links[picture]))` (z obcięciem do końców odcinka). Moduł nie importuje React ani komponentów.

#### 2. Testy jednostkowe

**File**: `src/lib/shadows/line-hit.test.ts` (nowy), wpis w skrypcie `test` w `package.json`

**Intent**: Pokrywa przypadki z decyzji: środek linii, krzyżujące się linie, punkt poza promieniem, brak linii.

**Contract**: Przypadki: punkt na środku pojedynczej linii → jej indeks; punkt tuż przy przecięciu dwóch linii, bliżej jednej → ta jedna; ten sam punkt przesunięty ku drugiej → druga; punkt dalej niż `radius` od każdej → `null`; wszystkie `links` równe `null` → `null`; remis odległości → niższy indeks; punkt poza końcem odcinka mierzony do końca odcinka, nie do przedłużenia prostej.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe przechodzą: `npm test`
- Lint przechodzi: `npm run lint`
- Zależności zgodne z regułami: `npm run depcruise`

#### Manual Verification:

- Przypadki w teście odpowiadają geometrii rysunku (np. dwie linie z rzędów 0→1 i 1→0 przecinają się w środku planszy)

**Implementation Note**: Po tej fazie i zielonych testach zatrzymaj się na potwierdzenie przed fazą 2.

---

## Phase 2: Dotyk w widoku, e2e i PRD

### Overview

Warstwa dotyku w planszy aktywna tylko przy gumce, test e2e i przepisana reguła w PRD.

### Changes Required:

#### 1. Warstwa dotyku linii

**File**: `src/components/ShadowsPlayBoard.tsx`

**Intent**: Gdy `state.eraser` jest `true`, na całej planszy (pod polami dotyku połówek rzędów, nad liniami) leży przezroczysty prostokąt. Jego `onClick` zamienia `clientX/clientY` na jednostki planszy, pyta `nearestLinkedPicture` i, gdy wynik nie jest `null`, woła `onTap({ side: "picture", row: picture })`. Przy wyłączonej gumce prostokąta nie ma.

**Contract**: Nowa stała promienia trafienia obok pozostałych stałych geometrii (wartość startowa 8 jednostek planszy, do potwierdzenia na telefonie). Przeliczenie przez `getScreenCTM().inverse()` SVG planszy (`DOMPoint`). Prostokąt ma `fill="transparent"`, `data-line-hit=""` (dla e2e) i nie ma roli `button` (nie jest nowym celem dla czytnika ekranu; gumka i kropki zostają dostępne jak dotąd). Kolejność w DOM: linie → … → warstwa dotyku linii → pola dotyku połówek rzędów.

**Addendum (po /10x-impl-review, F1)**: dotknięcie pola kropki bez linii przy włączonej gumce też idzie przez wybór najbliższej linii (kropka z linią zdejmuje własną linię jak dotąd). Bez tego linia przechodząca przez pole takiej kropki nie dawałaby się tam zdjąć. Pokrywa to osobny test e2e.

#### 2. Test e2e

**File**: `tests/e2e/shadows-on-screen.spec.ts`

**Intent**: Nowy test obok „the eraser takes a line off…”: z gumką dotknięcie środka linii zdejmuje ją, dotknięcie pustego miejsca nic nie robi, a bez gumki dotknięcie środka nic nie robi.

**Contract**: Środek linii wyliczony z `boundingBox()` elementu `[data-line="n"]` i kliknięty przez `page.mouse.click`. Scenariusze: (a) z gumką klik środka linii 0 → `[data-line="0"]` znika, linia 1 zostaje; (b) z gumką klik daleko od każdej linii (np. środek pustego rzędu bez linii) → liczba `[data-line]` bez zmian; (c) bez gumki klik środka linii → linia zostaje. Opcjonalnie (d): dwie krzyżujące się linie, klik bliżej jednej → znika ta.

#### 3. Reguła w PRD

**File**: `context/foundation/prd.md` (US-48, kryteria akceptacji, wiersz o gumce, ok. linii 858)

**Intent**: Przepisać regułę gumki tak, by obejmowała dotyk samej kreski; bez dopisywania historii obok (AGENTS.md: PRD trzyma regułę w mocy).

**Contract**: Zdanie mówi, że przy wybranej gumce stuknięcie kropki z kreską albo samej kreski w dowolnym miejscu zdejmuje tę kreskę (przy przecięciu najbliższą dotyku), a stuknięcie kropki bez kreski i pustego miejsca nic nie robi. Odnośnik „(decyzja 2026-12-07, GitHub 600)” zostaje, dochodzi „GitHub 603”. Wiersz nie zmienia reguł bez gumki.

### Success Criteria:

#### Automated Verification:

- Lint przechodzi: `npm run lint`
- Typy i Astro: `npx astro check`
- Testy jednostkowe przechodzą: `npm test`
- Zależności zgodne z regułami: `npm run depcruise`
- Test e2e kart Cienie przechodzi (port wolny, `E2E_PORT` ustawiony): `npx playwright test tests/e2e/shadows-on-screen.spec.ts`
- Build przechodzi: `npm run build`

#### Manual Verification:

- Na telefonie (lub emulacji `phone-360`) z gumką dotknięcie środka linii zdejmuje ją, także na planszy z 4-5 liniami
- Dotknięcie przy przecięciu zdejmuje linię bliższą palcowi
- Bez gumki dotknięcie środka nic nie zmienia, a rysowanie nowej linii działa jak dotąd
- Promień trafienia jest wygodny (nie zdejmuje linii, gdy dotyk jest wyraźnie obok)

**Implementation Note**: Po tej fazie i zielonych testach zatrzymaj się na ręczne potwierdzenie; przed PR uruchom `/10x-impl-review` (zasada projektu).

---

## Testing Strategy

### Unit Tests:

- `line-hit.test.ts`: środek linii, przecięcie, poza promieniem, brak linii, remis, koniec odcinka (Phase 1)
- `play.test.ts` bez zmian: reguła gumki już pokryta

### Integration Tests:

- e2e: z gumką środek linii zdejmuje ją, puste miejsce nic, bez gumki nic (Phase 2)

### Manual Testing Steps:

1. Wygeneruj kartę „Cienie”, „Rozwiąż na ekranie”, narysuj 3-4 linie, w tym dwie krzyżujące się
2. Wybierz gumkę, dotknij środka każdej linii
3. Dotknij przy przecięciu i wyraźnie obok linii
4. Odłóż gumkę i sprawdź, że środek nic nie robi

## Performance Considerations

Obliczenie odległości to kilkanaście odcinków na dotyk; pomijalne.

## Migration Notes

Brak (stan gry nie jest zapisywany).

## References

- Related research: `context/changes/gh603-shadows-eraser-line-hit/research.md`
- Issue: https://github.com/drpc1/printo-kids/issues/603
- Wzorzec dotyku planszy: `src/components/ShadowsPlayBoard.tsx:165-186`
- Reguła gumki: `src/lib/shadows/play.ts:110-116`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Wybór najbliższej linii

#### Automated

- [x] 1.1 Testy jednostkowe przechodzą: `npm test` — 07f417b8
- [x] 1.2 Lint przechodzi: `npm run lint` — 07f417b8
- [x] 1.3 Zależności zgodne z regułami: `npm run depcruise` — 07f417b8

#### Manual

- [x] 1.4 Przypadki w teście odpowiadają geometrii rysunku (np. dwie linie z rzędów 0→1 i 1→0 przecinają się w środku planszy) — 07f417b8

### Phase 2: Dotyk w widoku, e2e i PRD

#### Automated

- [x] 2.1 Lint przechodzi: `npm run lint` — 068ef7b6
- [x] 2.2 Typy i Astro: `npx astro check` — 068ef7b6
- [x] 2.3 Testy jednostkowe przechodzą: `npm test` — 068ef7b6
- [x] 2.4 Zależności zgodne z regułami: `npm run depcruise` — 068ef7b6
- [x] 2.5 Test e2e kart Cienie przechodzi (port wolny, `E2E_PORT` ustawiony): `npx playwright test tests/e2e/shadows-on-screen.spec.ts` — 068ef7b6
- [x] 2.6 Build przechodzi: `npm run build` — 068ef7b6

#### Manual

- [x] 2.7 Na telefonie (lub emulacji `phone-360`) z gumką dotknięcie środka linii zdejmuje ją, także na planszy z 4-5 liniami — 068ef7b6
- [x] 2.8 Dotknięcie przy przecięciu zdejmuje linię bliższą palcowi — 068ef7b6
- [x] 2.9 Bez gumki dotknięcie środka nic nie zmienia, a rysowanie nowej linii działa jak dotąd — 068ef7b6
- [x] 2.10 Promień trafienia jest wygodny (nie zdejmuje linii, gdy dotyk jest wyraźnie obok) — 068ef7b6
