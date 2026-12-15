# Kategoria „Lato” z obiektami na kartach i rysunkami do „Cieni” — Implementation Plan

## Overview

Od 1.06 do 31.08 pasek kategorii (symetria, nonogram, dyktando graficzne, „Skopiuj obrazek”) ma kategorię „Lato”, tym samym mechanizmem okna dat co „Zima”, „Boże Narodzenie” i „Wiosna”. Zawiera 8 nowych obiektów szablonów (lody w rożku, słońce, arbuz, parasol plażowy, muszla, rozgwiazda, namiot, krab; wybór po makiecie), 5 nowych kształtów dyktanda i „Skopiuj obrazek” (żaglówka, rower, wiaderko z łopatką, flaming, krab, muszla; wybór po makiecie) oraz istniejące obiekty z kategorią Lato obok dotychczasowych. Do katalogu „Cieni” (a przez nią „Który nie pasuje” i „Od najmniejszego”) wchodzi 5 letnich rodzin z arkuszy Gemini. GitHub 563.

## Current State Analysis

- `OBJECT_CATEGORIES` w `src/lib/symmetry/template-format.ts:20-45` ma kategorie z oknem (`boze-narodzenie`, `zima`, `wiosna`); wpis `lato` dochodzi tak samo, okno 1.06–31.08, bez przejścia przez Nowy Rok.
- Obiekty szablonów: pliki `src/lib/symmetry/objects/*.ts`, składane w `src/lib/symmetry/templates.ts:7,51` (`WIOSNA`). Wzór wiosny: `objects/wiosna.ts` (pisanka, krokus, stokrotka, ul, żonkil), a istniejące obiekty dostają kategorię przez pole `categories` (biedronka w `zwierzeta.ts`, tulipan w `przyroda.ts`).
- Istniejące kandydaci do Lato: truskawka i ananas (`jedzenie.ts`), kaktus, słonecznik (`przyroda.ts`), latarnia (`budowle.ts`), biedronka (`zwierzeta.ts`, już Wiosna).
- Kształty dyktanda: `src/lib/dictation/shapes.ts` (`DictationShape`: `id`, `categories`, `onCopyDrawing`, `byLevel`, kolorowy rysunek S-55). Istniejące kandydaci do Lato: parasol (`przyroda`), arbuz i rożek z lodami (`jedzenie`), łódka z masztem (`kosmos`).
- Testy przypinające kategorie i liczby: `src/lib/object-categories.test.ts`, `src/lib/symmetry/templates.test.ts`, `src/lib/symmetry/generate.test.ts` (wyjątek `COLOR_VARIANT_OBJECTS`), e2e `tests/e2e/spring-category.spec.ts` jako wzór.
- „Cienie”: rodziny z arkuszy w `src/lib/shadows/pictures/rodziny-z-arkuszy.ts` (poziom z `familyDifficulty` i `familyLook`), PNG w `public/shadows/<rodzina>-N(.-cien).png`, cięcie `scripts/shadows-cutout.mjs`. Katalog ma już `plaza`, `lody`, `parasole`, `kaktusy`, `morskie-kawaii`, `morskie-wydluzone`, `lodki`, `plac-zabaw`, `safari`: nowe arkusze nie mogą ich powtarzać.
- Wzór folderu zmiany z makietą: `context/changes/seasons-spring-objects/` (`build-drawings.mts`, `build-shapes.mts`, `check-mockup.mts`, `render-preview.mts`, `emit-*.mts`, podglądy PNG) oraz `context/changes/gh588-sezonowe-ikony/` (prompty, plan, przegląd).
- PRD: `prd.md:386,401` (katalog szablonów i pasek kategorii), tabela obiektów z wierszem „Wiosna” (`prd.md:1177`), tabela kształtów (`prd.md:1227-1228`); `how-it-works.astro:45`; test-plan §11.

## Desired End State

W dniach 1.06–31.08 pasek kategorii po „Wszystkie” i innych kategoriach z oknem ma „Lato”; losowanie z niej daje kartę z co najmniej czterema obiektami w każdym z trzech rozmiarów szablonu, z jednym rozwiązaniem nonogramu i obrysem bez dotknięć. Poza oknem „Lato” znika z paska, zapamiętana czyta się jako „Wszystkie”, a „Wszystkie” losuje z pełnego katalogu przez cały rok. Dyktando i „Skopiuj obrazek” mają letnie kształty. „Cienie” mają letnie rodziny wybrane po pomiarze. `npm test`, lint, `astro check`, depcruise, build i e2e są zielone; PRD, glosariusz i „Jak to działa” opisują Lato.

### Key Discoveries:

- Mechanizm okna dat jest ogólny; dochodzi wpis i dane (`template-format.ts:20-45`).
- Obiekty szerokie (parasol, arbuz) mogą wypaść z 4×12; kategoria musi zostać z co najmniej 4 obiektami w każdym rozmiarze (Open Questions 11), więc odpadnięcia ocenia makieta.
- Lody w rożku były zastąpione marchewką i ananasem, bo nieczytelne w 4×12; makieta ocenia je ponownie.
- Wspólny obiekt w dwóch kategoriach jest dozwolony (choinka, gwiazda, biedronka).
- Rodziny „Cieni” o zbyt podobnych cieniach skrypt odrzuca; pozy kraba (L5) mają ryzyko podobnych cieni (jak wianki i bociany w pozach przy wiośnie).

## What We're NOT Doing

- Jesieni (GitHub 564) i osobnej kategorii „Wakacje”.
- Okien dat dla katalogu „Cieni” (rodziny wchodzą na stałe).
- Ręcznych wyjątków poziomu rodziny „Cieni” (poziom wynika z pomiaru).
- Nowych zależności w `package.json` (`potrace` tylko poza repo, jeśli potrzebny).
- Zmian mechanizmu okien dat, generatorów kart i paska.
- Próbnego wydruku w tej zmianie (po merge, na stagingu, potwierdza użytkowniczka, potem `/10x-archive`).

## Implementation Approach

Makieta najpierw (zasada użytkownika dla zmian wizualnych): skrypty w folderze zmiany rysują obiekty i kształty na siatce, `render-preview.mts` robi podglądy PNG w trzech rozmiarach (4×12, 6×15, 9×24) w kolorze i w czerni; użytkowniczka zatwierdza. Równolegle powstają prompty L1–L5 (z issue, z poprawkami na nakładanie się z istniejącymi rodzinami) i użytkowniczka generuje arkusze. Po zatwierdzeniu: kod kategorii i obiektów, potem kształty, potem „Cienie” z arkuszy (osobna faza, bo zależy od dostarczenia arkuszy), na końcu dokumenty. Każda faza kończy się rytuałem: bramki, staging po jawnych ścieżkach, komunikat commita zatwierdzony przez użytkownika, SHA w Progress.

## Phase 1: Makieta obiektów i kształtów, prompty do Gemini

### Overview

Pliki w `context/changes/gh563-lato/`, żadnego kodu produktu. Wynik: zatwierdzona lista obiektów i kształtów oraz prompty arkuszy.

### Changes Required:

#### 1. Rysunki i podglądy

**File**: `context/changes/gh563-lato/build-drawings.mts`, `build-shapes.mts`, `check-mockup.mts`, `render-preview.mts`, `mockup-drawings.json`, `shapes-colored.json`, `preview-*.png`

**Intent**: Kopie i adaptacja narzędzi z `seasons-spring-objects`: obiekty z szablonów (lody w rożku, słońce, arbuz, parasol plażowy, muszla, rozgwiazda, namiot, krab) w trzech rozmiarach z częściami i wariantami, oraz kształty kolorowe (żaglówka, rower, wiaderko z łopatką, flaming, krab, muszla) na poziomach dyktanda. Podglądy w kolorze i w czerni, także połowa 4×12.

**Contract**: `mockup-drawings.json` i `shapes-colored.json` w formacie zgodnym z `SymmetryTemplate` i `DictationShape`; `check-mockup.mts` kończy kodem ≠ 0, gdy obiekt łamie reguły szablonów (jedno rozwiązanie nonogramu, obrys bez dotknięć, co najmniej cztery obiekty w rozmiarze po odpadnięciach).

#### 2. Prompty do Gemini

**File**: `context/changes/gh563-lato/prompts.md`

**Intent**: Prompty L1–L5 z issue (blok stylu + treść), z uwagami o nakładaniu się z istniejącymi rodzinami (`plaza`, `lody`, `parasole`, `kaktusy`, `morskie-*`, `lodki`) i o poprawkach w razie podobnych cieni.

**Contract**: Pliki wejściowe arkuszy dostarcza użytkowniczka (nazwy w `change.md`).

### Success Criteria:

#### Automated Verification:

- Sprawdzenia makiety przechodzą: `node --experimental-strip-types context/changes/gh563-lato/check-mockup.mts`
- Podglądy powstają: `node --experimental-strip-types context/changes/gh563-lato/render-preview.mts`

#### Manual Verification:

- Użytkowniczka ocenia podglądy obiektów (kolor i czerń, 4×12, 6×15, 9×24) i kształty, wskazuje, co zostaje i co odpada
- Użytkowniczka dostaje prompty L1–L5 i dostarcza arkusze

**Implementation Note**: Po automatach zatrzymaj się na akceptację; bez niej Faza 2 się nie zaczyna.

---

## Phase 2: Kategoria Lato i obiekty szablonów

### Overview

Kod kategorii, zatwierdzone obiekty z makiety, kategoria Lato dla istniejących obiektów, testy i e2e.

### Changes Required:

#### 1. Kategoria i okno dat

**File**: `src/lib/symmetry/template-format.ts`

**Intent**: Wpis `lato` w `OBJECT_CATEGORIES` z oknem 1.06–31.08 (granice włącznie, według daty urządzenia).

**Contract**: `{ id: "lato", label: "Lato", window: { from: { month: 6, day: 1 }, to: { month: 8, day: 31 } } }` po `wiosna`; typy `ObjectCategoryId` i lista kategorii wynikają z `as const`.

#### 2. Obiekty szablonów

**File**: `src/lib/symmetry/objects/lato.ts`, `src/lib/symmetry/templates.ts`, `emit-lato.mts` w folderze zmiany

**Intent**: Zatwierdzone obiekty z makiety w trzech rozmiarach (jak `wiosna.ts`), emitowane skryptem z `mockup-drawings.json`; rejestracja `LATO` obok `WIOSNA`.

**Contract**: Każdy obiekt ma `categories: ["lato", …]`; po odpadnięciach kategoria ma co najmniej 4 obiekty w każdym rozmiarze.

#### 3. Istniejące obiekty

**File**: `src/lib/symmetry/objects/jedzenie.ts`, `przyroda.ts`, `budowle.ts`, `zwierzeta.ts`

**Intent**: Truskawka, ananas, kaktus, słonecznik, latarnia i biedronka dostają `lato` obok dotychczasowych kategorii.

**Contract**: Tylko pole `categories`; bez zmian rysunków.

#### 4. Testy i e2e

**File**: `src/lib/object-categories.test.ts`, `src/lib/symmetry/templates.test.ts`, `src/lib/symmetry/generate.test.ts`, `tests/e2e/summer-category.spec.ts`

**Intent**: Testy okna z datą (31.05/1.06, 31.08/1.09), liczby obiektów w kategorii w każdym rozmiarze, wyjątki dla obiektów z wariantami kolorów; e2e na wzór `spring-category.spec.ts` (w lipcu „Lato” na pasku i Generuj losuje z niej, we wrześniu zapamiętane Lato czyta się jako „Wszystkie”).

**Contract**: Data urządzenia ustalona w teście; bez zależności od zegara.

### Success Criteria:

#### Automated Verification:

- Testy: `npm test`
- Lint: `npm run lint`
- Typy: `npx astro check`
- Zależności: `npm run depcruise`
- Build: `npm run build`

#### Manual Verification:

- Użytkowniczka oglądając stronę (lub podgląd) widzi „Lato” na pasku symetrii przy dacie w oknie i znika poza nim
- Pasek na telefonie nie ucina się, kreska pod ostatnią kategorią z oknem jest na właściwym miejscu (GitHub 454)

---

## Phase 3: Kształty dyktanda i „Skopiuj obrazek”

### Overview

Zatwierdzone letnie kształty kolorowe oraz kategoria Lato dla istniejących.

### Changes Required:

#### 1. Nowe kształty

**File**: `src/lib/dictation/shapes.ts`, `emit-shapes.mts` w folderze zmiany

**Intent**: Zatwierdzone z makiety kształty (żaglówka, rower, wiaderko z łopatką, flaming, krab, muszla) jako `DictationShape` z `onCopyDrawing: true` i kolorowym rysunkiem, tylko na poziomach z zatwierdzonym rysunkiem.

**Contract**: `categories: ["lato", …]` (np. krab także `zwierzeta`); pole `byLevel` według `DictationLevelId`.

#### 2. Istniejące kształty

**File**: `src/lib/dictation/shapes.ts`

**Intent**: Parasol, arbuz, rożek z lodami i łódka z masztem dostają `lato` w `categories`.

**Contract**: Tylko pole `categories`.

#### 3. Testy

**File**: `src/lib/dictation/*.test.ts`, `src/lib/copy-drawing/*.test.ts` (istniejące testy kształtów)

**Intent**: Liczby kształtów w kategorii Lato, jedno rozwiązanie, kolorowe rysunki, poziomy bez rysunku pominięte.

### Success Criteria:

#### Automated Verification:

- Testy: `npm test`
- Lint: `npm run lint`
- Typy: `npx astro check`
- Build: `npm run build`

#### Manual Verification:

- Użytkowniczka ogląda kartę dyktanda i „Skopiuj obrazek” w kategorii Lato w przeglądarce (lub podglądzie) i akceptuje kształty

---

## Phase 4: Rodziny „Cienie” z arkuszy Gemini

### Overview

Rusza po dostarczeniu arkuszy L1–L5. Cięcie, pomiar, wejście do katalogu.

### Changes Required:

#### 1. Cięcie i pomiar

**File**: `scripts/shadows-cutout.mjs` (uruchomienie), `public/shadows/<rodzina>-N(.-cien).png`

**Intent**: Wycięcie rysunków z arkuszy, sprawdzenie nakładania z `plaza`, `lody`, `parasole`, `kaktusy`, `morskie-*`, `lodki` i odrzucenie rysunków o zbyt podobnym cieniu; rodziny odpadające w pomiarze (jak wianki i bociany w pozach) zostają poza katalogiem.

**Contract**: Poziom rodziny wynika z `familyDifficulty` i `familyLook`, bez ręcznych wyjątków; rodziny bez okien dat.

#### 2. Rejestracja rodzin

**File**: `src/lib/shadows/pictures/rodziny-z-arkuszy.ts`, `rodziny-z-arkuszy.data.ts`, `kolory.data.ts`

**Intent**: Wpisanie rodzin (maski cieni 64×64, kolory) i testy katalogu „Cieni” oraz kategorii rysunków „Który nie pasuje” i „Od najmniejszego”, jeśli rodziny wchodzą do `PICTURE_CATEGORIES`.

**Contract**: Zgodne z istniejącymi rodzinami z arkuszy; testy poziomów i różnicy cieni przechodzą.

### Success Criteria:

#### Automated Verification:

- Testy: `npm test`
- Lint: `npm run lint`
- Typy: `npx astro check`
- Build: `npm run build`

#### Manual Verification:

- Użytkowniczka ogląda „Cienie” na kilku poziomach z letnimi rodzinami: obrazki kompletne, cienie rozróżnialne
- Karty „Który nie pasuje” i „Od najmniejszego” z letnimi rysunkami wyglądają dobrze w kolorze i w czerni

---

## Phase 5: PRD, glosariusz, „Jak to działa”

### Overview

Dokumentacja produktu zgodna z kodem.

### Changes Required:

#### 1. PRD i indeks

**File**: `context/foundation/prd.md`, `context/foundation/prd-index.md`

**Intent**: Reguła obowiązująca (bez historii): katalog szablonów z kategorią Lato i oknem 1.06–31.08, lista obiektów i kształtów, nowe rodziny „Cienie”; tylko skrót „(decyzja 2026-12-12, GitHub 563)”. Szukać Grepem po nagłówkach (`^### US-19`, `^### US-20`, `^### US-41`, wiersz „Wiosna”).

**Contract**: Liczby kategorii i obiektów zgodne z kodem.

#### 2. Glosariusz, strona, test-plan

**File**: `context/domain/glossary.md`, `src/pages/how-it-works.astro`, `context/foundation/test-plan.md`

**Intent**: Kategoria obiektów i okno kategorii z Latem, tekst o kategoriach sezonowych, wiersz §11 testu planu.

**Contract**: Brak zmian w nazwach domenowych poza dopisaniem Lato.

### Success Criteria:

#### Automated Verification:

- Lint i format: `npm run lint`
- Testy: `npm test`
- Build: `npm run build`

#### Manual Verification:

- Użytkowniczka czyta zmiany w PRD i „Jak to działa” i akceptuje

---

## Testing Strategy

### Unit Tests:

- Okno dat Lato: 31.05 poza, 1.06 w, 31.08 w, 1.09 poza; zapamiętane Lato poza oknem czyta się jako „Wszystkie”
- Każdy rozmiar szablonu ma co najmniej 4 obiekty Lato z jednym rozwiązaniem nonogramu i obrysem bez dotknięć
- Kształty: kolorowy rysunek, poziomy bez rysunku pominięte
- Rodziny „Cienie”: poziom z pomiaru, różnica cieni w rodzinie

### Integration Tests:

- e2e `summer-category.spec.ts` na wzór wiosny (Chromium: `chromium`, `phone-360`, `pixel-7`, `tablet-768`; uruchamia CI, lokalnie `workerd.exe` jest zablokowany)

### Manual Testing Steps:

1. Strona symetrii z datą urządzenia w lipcu: „Lato” na pasku, Generuj losuje z niej
2. Ta sama strona z datą we wrześniu: brak „Lato”, zapamiętane czyta się jako „Wszystkie”
3. Druk próbny jednej strony A4 na stagingu z kartami letnimi (po merge, przed `/10x-archive`)

## Performance Considerations

Czas generowania karty poniżej 5 s (CPU, `cpuClock()`); letnie obiekty nie powinny go zmieniać.

## Migration Notes

Brak migracji danych: zapamiętane kategorie czytają się z tablicy kategorii; `lato` to nowa wartość, a poza oknem czyta się jako „Wszystkie”.

## References

- Issue: `gh issue view 563` (drpc1/printo-kids)
- Wzór: `context/changes/seasons-spring-objects/`, `context/changes/seasons-spring-more-objects/`, `context/changes/gh588-sezonowe-ikony/`
- `src/lib/symmetry/template-format.ts:20-45`, `src/lib/symmetry/objects/wiosna.ts`, `src/lib/dictation/shapes.ts:741`, `src/lib/shadows/pictures/rodziny-z-arkuszy.ts`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Makieta obiektów i kształtów, prompty do Gemini

#### Automated

- [x] 1.1 Sprawdzenia makiety przechodzą — 5d7720fb
- [x] 1.2 Podglądy powstają — 5d7720fb

#### Manual

- [x] 1.3 Użytkowniczka ocenia podglądy obiektów i kształtów — 5d7720fb
- [x] 1.4 Użytkowniczka dostaje prompty L1–L5 i dostarcza arkusze — 5d7720fb

### Phase 2: Kategoria Lato i obiekty szablonów

#### Automated

- [x] 2.1 Testy — 57f8ef38
- [x] 2.2 Lint — 57f8ef38
- [x] 2.3 Typy — 57f8ef38
- [x] 2.4 Zależności — 57f8ef38
- [x] 2.5 Build — 57f8ef38

#### Manual

- [x] 2.6 „Lato” na pasku w oknie, znika poza nim (sprawdzone na stagingu 2026-12-15)
- [x] 2.7 Pasek na telefonie nie ucina się (sprawdzone na stagingu 2026-12-15)

### Phase 3: Kształty dyktanda i „Skopiuj obrazek”

#### Automated

- [x] 3.1 Testy — 8f6488e6
- [x] 3.2 Lint — 8f6488e6
- [x] 3.3 Typy — 8f6488e6
- [x] 3.4 Build — 8f6488e6

#### Manual

- [x] 3.5 Użytkowniczka akceptuje kształty na kartach (sprawdzone na stagingu 2026-12-15)

### Phase 4: Rodziny „Cienie” z arkuszy Gemini

#### Automated

- [ ] 4.1 Testy
- [ ] 4.2 Lint
- [ ] 4.3 Typy
- [ ] 4.4 Build

#### Manual

- [ ] 4.5 „Cienie” z letnimi rodzinami na kilku poziomach
- [ ] 4.6 „Który nie pasuje” i „Od najmniejszego” z letnimi rysunkami

### Phase 5: PRD, glosariusz, „Jak to działa”

#### Automated

- [x] 5.1 Lint i format — 3d0db0eb
- [x] 5.2 Testy — 3d0db0eb
- [x] 5.3 Build — 3d0db0eb

#### Manual

- [x] 5.4 Użytkowniczka akceptuje dokumentację — 3d0db0eb
