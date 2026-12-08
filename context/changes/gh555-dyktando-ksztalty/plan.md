# Dyktando graficzne: nowe kształty w Jedzeniu i Kształtach — plan wdrożenia

## Overview

Dyktando graficzne i „Skopiuj obrazek” losują obiekty z szablonów symetrycznych i z własnego katalogu kształtów `DICTATION_SHAPES`. Jedzenie ma 6 szablonów i 0 kształtów, Kształty mają 8 figur z szablonów i 0 kształtów (GitHub 555, punkt A). Dopisujemy do katalogu kształtów 13 kandydatów: 7 z Jedzenia (banan, kawałek pizzy, rogalik, hot dog, kukurydza, kawałek arbuza, rożek z lodami) i 6 z Kształtów (błyskawica, strzałka, element puzzla, bumerang, dymek, liść). Każdy kształt ma rysunek na poziomach, na których wygląda czytelnie, i kolorowy rysunek wspólny dla obu kart. Reguły kart się nie zmieniają.

## Current State Analysis

- `src/lib/dictation/shapes.ts:1-1055`: `DictationShape` = `id`, `categories`, `onCopyDrawing`, `byLevel` (bitmapy liter kredek r g y b o s k n; `.` to puste). 22 kształty; `dictationShapesFor(level, category)` bierze te z rysunkiem na poziomie i z kategorią. `shapeSilhouette` czyta każdą literę jako kratkę sylwetki, odbicie w poziomie daje drugi obrys.
- Szerokości rysunków: łatwy 8, średni 12, trudny 18 kolumn; wysokości w istniejących kształtach do 12, 15 i 23 wierszy (siatki dyktanda 10×14, 14×17, 20×26 z marginesem jednej kratki).
- `src/lib/dictation/shapes.test.ts:20-70`: każdy kształt na każdym narysowanym poziomie, zwykły i odbity, daje obrys bez problemów (`outlineProblems`, `dictationCardProblems`), mieści się w limicie poleceń (`maxCommands` 55/55/84), a odbicie to inny obrys (kształt nie jest symetryczny). `shapes.test.ts:160` sprawdza przynależność do kategorii.
- `src/lib/dictation/outline.ts`: reguły obrysu: jedna zamknięta linia, bez rozłączeń i bez styku rogiem; dziury zalane.
- „Skopiuj obrazek” (`src/lib/copy-drawing/{generate,card,colors}.ts`) bierze kształty z `onCopyDrawing: true`; testy `copy-drawing/generate.test.ts:91-111` liczą szanse z `templates.length + shapes.length`, `colors.test.ts:67` sprawdza kolory każdego takiego kształtu.
- PRD „Karta dyktanda graficznego” (`prd.md:1202`): tabela kształtów dyktanda i zdanie „Jedzenie nie ma kształtów dyktanda”; „Katalog szablonów obiektów” (`prd.md:1160`) mówi, że Kształty to szablony, a nie kształty dyktanda.
- Wzorzec poprzednich zmian: `context/changes/seasons-spring-more-objects/` (`build-shapes.mts` buduje rysunki z segmentów, `render-preview.mts` robi podgląd PNG, `emit-shapes.mts` wypisuje kod dla zatwierdzonych kształtów).
- Arkusz Jedzenia z Gemini (użytkowniczka, 2026-12-08): 7 obiektów na 3 rozmiary (8×11, 12×14, 18×21 największe); kształty z Gemini wyszły źle, więc rysuje je agent.

## Desired End State

`DICTATION_SHAPES` ma zatwierdzone przez użytkowniczkę kształty z kategorią „Jedzenie” (z 7 kandydatów) i „Kształty” (z 6), każdy z rysunkiem na poziomach, gdzie jest czytelny, i z kolorami kredek. Dyktando i „Skopiuj obrazek” losują je razem z obiektami z szablonów. Wszystkie testy kształtów i kart przechodzą, PRD opisuje nowe kształty.

### Key Discoveries:

- `src/lib/dictation/shapes.ts:1000-1030` (`DICTATION_SHAPES`): wystarczy dopisać stałe kształtów i wpisy do listy; generatory i testy iterują po liście.
- `src/lib/dictation/shapes.test.ts:60-70`: test „nie jest symetryczny” odrzuca kształt symetryczny lewo–prawo; dotyczy to np. rogalika i kukurydzy, jeśli ich rysunek wyjdzie symetryczny. Rysunek ma być lekko asymetryczny albo kształt wypada.
- `context/foundation/prd.md:1160`: kategoria „Kształty” to dziś tylko szablony; po zmianie ma też kształty dyktanda (zdanie o „Jedzenie nie ma kształtów dyktanda” trzeba zmienić).

## What We're NOT Doing

- Punktu B (ikony „Który nie pasuje”) ani nowych szablonów symetrycznych.
- Zmian reguł obrysu, poziomów, liczby poleceń lub generatorów.
- Nowych kategorii ani nowych kredek.
- Rysunków na poziomie, na którym kształt się nie mieści albo jest nieczytelny (poziom bez rysunku kształt pomija).

## Implementation Approach

Makieta przed kodem. Skrypt poza produktem buduje bitmapy: jedzenie przerysowane z arkusza użytkowniczki na dokładną kratkę liter kredek, kształty narysowane przez agenta. Sprawdza reguły obrysu dla każdego kształtu na każdym poziomie (zwykły i odbity) i robi podglądy PNG (czarna sylwetka i kolory). Użytkowniczka wybiera z podglądów, po czym zatwierdzone rysunki trafiają do `shapes.ts` i testów, a na końcu PRD i pełny pakiet.

## Decyzje w trakcie

- Zakres: wszystkie 13 kandydatów rysowane w makiecie, wybiera użytkowniczka po podglądzie (decyzja planu 2026-12-08).
- Poziomy: łatwy tylko tam, gdzie kształt mieści się w 8 kolumnach i jest czytelny; średni i trudny dla każdego (decyzja planu).
- „Skopiuj obrazek”: wszystkie nowe kształty mają `onCopyDrawing: true` i kolorowe rysunki, jak reszta poza kluczem poziomym (decyzja planu).
- Źródło rysunków: jedzenie z arkusza użytkowniczki (Gemini), kształty narysowane przez agenta, bo arkusz kształtów z Gemini wyszedł źle (decyzja użytkowniczki 2026-12-08).
- Rogalik symetryczny: staje się szablonem symetrii (Jedzenie) zamiast kształtu dyktanda, więc pojawia się też na kartach symetrii, nonogramu i „Skopiuj obrazek” (decyzja użytkowniczki 2026-12-08; wyjątek od „pionowy” jak auto i autobus).
- Kolory z Gemini sprowadzone do kredek (żółta, brązowa, pomarańczowa, czerwona, zielona, szara, czarna, niebieska); brak czarnego obrysu, bo sylwetka dyktanda go nie potrzebuje.

## Faza 1: Makieta

### Overview

Bitmapy 13 kształtów na 3 poziomach, sprawdzone regułami obrysu, i podglądy PNG do wyboru.

### Changes Required:

#### 1. Rysunki i sprawdzenie

**File**: `context/changes/gh555-dyktando-ksztalty/build-shapes.mts`, `shapes.json`, `shapes-colored.json`, `check-shapes.mts`

**Intent**: Zbudować rysunki: jedzenie z arkusza użytkowniczki (przerysowane na szerokość 8, 12, 18 kolumn), kształty od zera. Dla każdego kształtu i poziomu sprawdzić `outlineProblems`, `dictationCardFromSilhouette`/`dictationCardProblems`, limit poleceń i asymetrię (odbicie to inny obrys), także dla odbicia. Poziom, który nie przechodzi albo jest nieczytelny, wypada.

**Contract**: Szerokość 8/12/18 kolumn i wysokość najwyżej 12/15/23 wierszy; litery kredek jak `symmetryColorOfLetter`; skrypt nie jest częścią builda produktu i importuje moduły produktu tylko do sprawdzenia.

#### 2. Podglądy

**File**: `context/changes/gh555-dyktando-ksztalty/render-preview.mts`, `preview-jedzenie.png`, `preview-ksztalty.png`

**Intent**: Dla każdego kształtu pokazać wszystkie narysowane poziomy jako czarną sylwetkę (jak wydruk) i w kolorach (jak „Skopiuj obrazek”), z nazwą i listą poziomów.

**Contract**: PNG przez playwright chromium jak w `context/changes/seasons-spring-more-objects/render-preview.mts`.

### Success Criteria:

#### Automated Verification:

- Skrypt sprawdzający przechodzi dla każdego narysowanego kształtu i poziomu (zwykły i odbity)
- Podglądy PNG powstają bez błędu

#### Manual Verification:

- Użytkowniczka wybrała z podglądów zatwierdzone kształty i poziomy

**Implementation Note**: Po wyborze użytkowniczki zatrzymaj się; kod produktu zaczyna się dopiero po niej.

---

## Faza 2: Makieta rogalika jako szablonu symetrii

### Overview

Użytkowniczka chce symetrycznego rogalika także na kartach symetrii (decyzja 2026-12-08). Rogalik jest symetryczny lewo–prawo, więc zamiast kształtu dyktanda staje się obiektem z katalogu szablonów (Jedzenie) w trzech rozmiarach: połowa 4×12, 6×15, 9×24 (cała 8, 12, 18 kolumn). Jest niski i szeroki, jak auto i autobus (wyjątek od „pionowy”). Z szablonu dyktando, nonogram i „Skopiuj obrazek” dostają go bez osobnego kształtu, więc rogalik wypada z `DICTATION_SHAPES`, a wyjątek `SYMMETRIC_OK` z makiety nie jest potrzebny.

### Changes Required:

#### 1. Rysunki szablonu i sprawdzenie

**File**: `context/changes/gh555-dyktando-ksztalty/rogalik-mockup.json`, `build-rogalik.mts`, `check-mockup.mts`, `render-preview.mts`, `preview-rogalik-*.png`

**Intent**: Narysować połowy rogalika (baza, części i warianty części, kolory kredek) na trzy rozmiary, wzorując się na zatwierdzonym rysunku dyktanda (łuk, prążki, ciemniejsze końce) i na szablonach auta w `src/lib/symmetry/objects/kosmos.ts`. Sprawdzić regułami produktu: karta symetrii, nonogram z jednym rozwiązaniem (łatwy, średni, trudny), obrys dyktanda bez styku rogiem i co najmniej kilka różnych obrysów na poziom. Pomiar zapisać w `mockup-measure.txt`.

**Contract**: Skrypt sprawdzający z `context/changes/seasons-spring-more-objects/check-mockup.mts` (obiekty: symetria, nonogram, dyktando); części zmieniają sylwetkę, nie tylko kolor, albo rogalik trafia do wyjątku obiektów wariantowych kolorów (jak żonkil). Jeśli nonogram rogalika nie ma jednego rozwiązania na którymś poziomie, obiekt dostaje inne warianty albo wypada; decyzja po podglądzie.

### Success Criteria:

#### Automated Verification:

- Skrypt sprawdzający przechodzi dla rogalika (symetria, nonogram, dyktando, trzy rozmiary)
- Podglądy PNG rogalika powstają bez błędu

#### Manual Verification:

- Użytkowniczka zatwierdziła wygląd szablonu rogalika (albo zrezygnowała z niego)

**Implementation Note**: Po akceptacji zatrzymaj się; kod produktu zaczyna się dopiero po niej.

---

## Faza 3: Kod

### Overview

Zatwierdzone kształty w katalogu i testy.

### Changes Required:

#### 1. Katalog kształtów

**File**: `src/lib/dictation/shapes.ts`

**Intent**: Dopisać zatwierdzone kształty jako stałe `DictationShape` (kategoria `jedzenie` albo `ksztalty`, `onCopyDrawing: true`, `byLevel` z zatwierdzonymi rysunkami) i dodać je do `DICTATION_SHAPES`; z komentarzem o makiecie jak przy kształtach wiosennych.

**Contract**: Rysunki są dokładnie zatwierdzonymi bitmapami; `id` unikalne; kategoria z `ObjectCategoryId`.

#### 2. Rogalik jako szablon

**File**: `src/lib/symmetry/objects/jedzenie.ts` (trzy rozmiary), `src/lib/dictation/shapes.ts`, testy symetrii (`src/lib/symmetry/generate.test.ts`, lista obiektów wariantowych, jeśli potrzeba)

**Intent**: Dopisać zatwierdzony szablon rogalika (4×12, 6×15, 9×24, kategoria `jedzenie`) do katalogu szablonów i nie dodawać go do listy kształtów dyktanda, żeby nie powtarzał się w dwóch katalogach.

**Contract**: Szablon przechodzi testy katalogu symetrii, nonogramu i dyktanda bez zmian logiki; w `DICTATION_SHAPES` nie ma rogalika, więc test „nie jest symetryczny” nie wymaga wyjątku. Jeśli użytkowniczka zrezygnowała z szablonu w Fazie 2, rogalik wypada całkiem.

#### 3. Testy

**File**: `src/lib/dictation/shapes.test.ts`, `src/lib/dictation/generate.test.ts`, `src/lib/copy-drawing/*.test.ts` (tylko jeśli liczby lub zakresy się zmieniają)

**Intent**: Przypiąć, że Jedzenie i Kształty mają kształty dyktanda na każdym poziomie, na którym są narysowane, że losowanie dyktanda w tych kategoriach daje co najmniej kilka różnych obrysów na poziom, i że istniejące testy kształtów (obrys, limit poleceń, asymetria, kolory „Skopiuj obrazek”) obejmują nowe kształty. Poprawić testy, które zakładały brak kształtów w tych kategoriach.

**Contract**: Istniejące testy generatorów przechodzą bez zmian w logice.

### Success Criteria:

#### Automated Verification:

- Testy przechodzą: `npm test`
- Lint przechodzi: `npm run lint`
- Typy przechodzą: `npx astro check`

#### Manual Verification:

- Dyktando w kategoriach Jedzenie i Kształty losuje nowe kształty na każdym poziomie, a karta mieści się na A4
- „Skopiuj obrazek” pokazuje nowe kształty w kolorach

**Implementation Note**: Po automatach zatrzymaj się na potwierdzenie ręczne.

---

## Faza 4: Dokumenty i weryfikacja

### Overview

PRD, pełny pakiet i przegląd.

### Changes Required:

#### 1. PRD

**File**: `context/foundation/prd.md` (sekcje „Karta dyktanda graficznego” i „Katalog szablonów obiektów”), ewentualnie `context/domain/glossary.md`

**Intent**: Dopisać nowe kształty do tabeli kształtów dyktanda (kategoria, poziomy), rogalika do listy obiektów Jedzenia i do wyjątków „niski i szeroki” (obok auta i autobusu), przeliczyć liczbę obiektów katalogu, usunąć zdanie „Jedzenie nie ma kształtów dyktanda” i dopasować opis kategorii „Kształty”, krótkie odniesienie „(decyzja RRRR-MM-DD, GitHub 555)”, bez historii.

**Contract**: Reguły obrysu i poziomów bez zmian.

#### 2. Weryfikacja

**File**: `context/changes/gh555-dyktando-ksztalty/reviews/impl-review.md`

**Intent**: `/10x-impl-review` przed PR-em oraz pełny pakiet lokalnie.

**Contract**: `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, `npm run build`, e2e Chromium dla `dictation` i `copy-drawing`.

### Success Criteria:

#### Automated Verification:

- Pakiet przechodzi: lint, depcruise, test, astro check, build
- E2E Chromium przechodzi dla dyktanda i „Skopiuj obrazek”

#### Manual Verification:

- impl-review ma werdykt APPROVED
- Użytkowniczka potwierdza wydruk próbny dyktanda z nowym kształtem na stagingu po merge

**Implementation Note**: Push i PR dopiero po zgodzie użytkowniczki; PR nie zamyka #555.

---

## Testing Strategy

### Unit Tests:

- Każdy nowy kształt na każdym narysowanym poziomie, zwykły i odbity: obrys bez problemów, limit poleceń, odbicie to inny obrys.
- Kategorie Jedzenie i Kształty mają na każdym poziomie co najmniej kilka różnych obrysów w losowaniu dyktanda.
- „Skopiuj obrazek”: kolory każdego nowego kształtu przechodzą istniejące sprawdzenie.

### Manual Testing Steps:

1. Wygenerować kilka kart dyktanda w kategorii Jedzenie i Kształty na trzech poziomach.
2. Sprawdzić „Skopiuj obrazek” z nowymi kształtami w kolorach.
3. Wydrukować próbną kartę i ocenić czytelność obrysu (banan, błyskawica, bumerang mają ostre lub cienkie części).

## Performance Considerations

Dyktando i „Skopiuj obrazek” liczą obrys z bitmapy, a limit czasu karty (5 s) mierzy testy generatora; więcej kształtów nie zmienia kosztu jednej karty.

## References

- Issue: GitHub 555, punkt A
- Katalog i testy: `src/lib/dictation/shapes.ts`, `src/lib/dictation/shapes.test.ts`, `src/lib/dictation/outline.ts`
- „Skopiuj obrazek”: `src/lib/copy-drawing/generate.ts`, `src/lib/copy-drawing/colors.test.ts`
- Wzorzec makiety: `context/changes/seasons-spring-more-objects/` (`build-shapes.mts`, `render-preview.mts`, `emit-shapes.mts`)

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Makieta

#### Automated

- [x] 1.1 Skrypt sprawdzający przechodzi dla każdego narysowanego kształtu i poziomu (zwykły i odbity) — 2d4e3a5f
- [x] 1.2 Podglądy PNG powstają bez błędu — 2d4e3a5f

#### Manual

- [x] 1.3 Użytkowniczka wybrała z podglądów zatwierdzone kształty i poziomy — 2d4e3a5f

### Phase 2: Makieta rogalika jako szablonu symetrii

#### Automated

- [x] 2.1 Skrypt sprawdzający przechodzi dla rogalika (symetria, nonogram, dyktando, trzy rozmiary) — bf59a710
- [x] 2.2 Podglądy PNG rogalika powstają bez błędu — bf59a710

#### Manual

- [x] 2.3 Użytkowniczka zatwierdziła wygląd szablonu rogalika (albo zrezygnowała z niego) — bf59a710

### Phase 3: Kod

#### Automated

- [x] 3.1 Testy przechodzą: `npm test` — e1f5fe14
- [x] 3.2 Lint przechodzi: `npm run lint` — e1f5fe14
- [x] 3.3 Typy przechodzą: `npx astro check` — e1f5fe14

#### Manual

- [x] 3.4 Dyktando w kategoriach Jedzenie i Kształty losuje nowe kształty na każdym poziomie, a karta mieści się na A4 — e1f5fe14
- [x] 3.5 „Skopiuj obrazek” pokazuje nowe kształty w kolorach — e1f5fe14

### Phase 4: Dokumenty i weryfikacja

#### Automated

- [x] 4.1 Pakiet przechodzi: lint, depcruise, test, astro check, build
- [x] 4.2 E2E Chromium przechodzi dla dyktanda i „Skopiuj obrazek”

#### Manual

- [ ] 4.3 impl-review ma werdykt APPROVED
- [ ] 4.4 Użytkowniczka potwierdza wydruk próbny dyktanda z nowym kształtem na stagingu po merge
