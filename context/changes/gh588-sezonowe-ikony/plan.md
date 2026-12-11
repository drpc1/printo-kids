# Sezonowe ikony i kategoria „Ubrania” w „Który nie pasuje” — Implementation Plan

## Overview

Karta „Który nie pasuje” (i „Od najmniejszego”, które biorą te same ikony) ma 44 ikony w pięciu kategoriach, bez ikon zimy i wiosny. Dodajemy 16 ikon z dwóch arkuszy Gemini użytkowniczki, zamienionych na wektor śledzeniem potrace jak w GitHub 555, punkt B: 8 sezonowych w istniejących kategoriach (wiosna: tulipan, pisanka, biedronka, bocian; zima: bałwanek, płatek śniegu, pingwin, iglo) i nową kategorię „Ubrania” z 8 ikonami (czapka, rękawiczka, szalik, but, kalosze, kurtka, sukienka, skarpetka; wybór po makiecie). Ikony są dostępne przez cały rok, bez okien dat. GitHub 588.

## Current State Analysis

- `src/lib/odd-one-out/icons.ts` składa `ICONS` z plików kategorii `icons/{zwierzeta,jedzenie,przyroda,kosmos,budowle}.ts`; typy i `IconCategory` są w `icons/types.ts:2` (`"zwierzeta" | "jedzenie" | "przyroda" | "kosmos" | "budowle"`), `ICON_CATEGORIES` i `ICON_CATEGORY_NAMES` w `icons.ts`.
- Reguła kategorii losuje dwie kategorie z `ICON_CATEGORIES` i `n−1` ikon z jednej, jedną z drugiej (`generate.ts:98-106`). Poziom ma do 6 obrazków w rzędzie (`levels.ts`, `itemCount` 4, 5, 6), więc kategoria musi mieć co najmniej 5 ikon.
- „Od najmniejszego” bierze `ICONS` w całości (`size-order/generate.ts:16`, `card.ts:73`); szerokie ikony zmniejszają rząd, filtr `minStepMm` to ogarnia.
- Ścieżki ikon rysuje się z `fill-rule="evenodd"` w trzech miejscach (`OddOneOutPicture.tsx`, `SizeOrderRowPicture.tsx`, `scripts/build-thumbnails.mjs`); nowe ikony tego nie wymagają zmian.
- Testy przypinają liczby i nazwy kategorii: `icons.test.ts:84-104` (liczby 9/8/7/10/10, nazwy pięciu kategorii, po pięć ikon w przykładowych wierszach).
- Narzędzia z B w `context/archive/2026-12-08-gh555-ikony-ktory-nie-pasuje/`: `trace-icons.mts`, `check-icons.mts`, `render-preview.mts`, `icons-traced.json`. `potrace` jest tylko w `C:\Users\agapp\tmp-trace` (poza repo); `sharp` jest w `node_modules`.
- PRD o ikonach: `prd.md:484` (reguła kategorii, „Zwierzęta, Jedzenie, Przyroda, Kosmos i maszyny, Domy i budowle”), `prd.md:1263` i `prd.md:1406` („44 ikony w pięciu kategoriach”); glosariusz ma wiersz „Rysunek kategorii”, który odróżnia ikony od rysunków.

## Desired End State

Katalog ma 60 ikon w sześciu kategoriach: Zwierzęta, Jedzenie, Przyroda, Kosmos i maszyny, Domy i budowle oraz Ubrania. Sezonowe ikony stoją w kategoriach: pisanka w Jedzeniu, tulipan, bałwanek i płatek śniegu w Przyrodzie, biedronka, bocian i pingwin w Zwierzętach, iglo w Domach i budowlach; Ubrania mają 8 ikon (lub tyle, ile zostanie po makiecie, nie mniej niż 5). Każda ikona jest czytelna w kolorze i w czerni w rzędzie 15 mm. `npm test`, lint, `astro check`, depcruise, build i e2e są zielone; PRD i glosariusz opisują nowy katalog.

### Key Discoveries:

- Kategoria potrzebna jest bo czapka i rękawiczka z issue nie pasują do pięciu istniejących; próg 5 ikon wynika z `itemCount` 6 (`levels.ts:63`).
- Dodanie szóstej kategorii zmienia pulę par `major`/`minor` w `generate.ts:98`; nic więcej w generatorze nie trzeba ruszać.
- Pisanka (jajko) wygląda jak owal; w czerni może zlewać się z innymi owalami (ryzyko jak w GitHub 562).

## What We're NOT Doing

- Zmian generatora, poziomów, reguł karty i „Od najmniejszego” poza nowymi ikonami w puli.
- Okien dat i ukrywania ikon poza sezonem.
- Rastrów (PNG) jako ikon; nowej zależności w `package.json` (`potrace` tylko lokalnie).
- Sezonowych rysunków „Cieni” (są w #562) i pozostałych kategorii obiektów szablonów.
- Naprawy `npm run thumbnails` na karcie „Od najmniejszego” (osobna sprawa od GitHub 499) i poprawki `iconBounds` bananu.
- Wydruku próbnego w tej zmianie (po merge, na stagingu, potwierdza użytkowniczka).

## Implementation Approach

Makieta najpierw, kod po akceptacji. Prompty do Gemini dwóch arkuszy (sezonowe 8, ubrania 8) trafiają do folderu zmiany; użytkowniczka generuje arkusze, skrypty z B śledzą je do `IconFigure` i dają podglądy: arkusz w kolorze i w czerni oraz wiersze kategorii 15 mm, także z kategorią „Ubrania”. Zatwierdzony wynik idzie do `src/lib/odd-one-out/icons/` (nowy `ubrania.ts`, ikony sezonowe dopisane do plików kategorii), `IconCategory` dostaje `ubrania`.

## Phase 1: Makieta

### Overview

Pliki w `context/changes/gh588-sezonowe-ikony/`; żadnego kodu produktu. Wynik: zatwierdzone ikony (JSON) i lista Ubrań.

### Changes Required:

#### 1. Prompty do Gemini

**File**: `context/changes/gh588-sezonowe-ikony/prompts.md`

**Intent**: Dwa prompty (arkusz sezonowych 8 ikon, arkusz ubrań 8 ikon) w stylu arkuszy z B: biały papier, pogrubiony kontur, bez tekstu, jedna sylwetka na komórkę, ikony odwrócone w ten sam sposób, bez cienkich części.

**Contract**: Pliki wejściowe `sheets/sezonowe.jpg` i `sheets/ubrania.jpg` (dostarcza użytkowniczka).

#### 2. Śledzenie i podglądy

**File**: `context/changes/gh588-sezonowe-ikony/trace-icons.mts`, `check-icons.mts`, `render-preview.mts`

**Intent**: Kopie narzędzi z B dostosowane do nowych arkuszy: każda ikona jako ścieżki `ink` z `crayon` w pudełku 100×100 (jedno miejsce po przecinku, tylko M, L, C, Z), z listą dozwolonych kredek na ikonę. Podglądy: arkusz każdej kategorii w kolorze i w czerni oraz wiersze kategorii jak na karcie (n−1 + 1, rozmiar ok. 15 mm), także z „Ubraniami” jako kategorią główną i odstającą.

**Contract**: `icons-traced.json` (`{ id, name, category, figures }`), PNG `preview-<kategoria>.png` i `preview-rzedy.png`; `check-icons.mts` kończy kodem ≠ 0, gdy ikona wychodzi poza pudełko, nie ma `ink` z `crayon` albo ma za duży rozmiar danych; sprawdza też, że żadna kategoria nie ma mniej niż 5 ikon.

### Success Criteria:

#### Automated Verification:

- Śledzenie i sprawdzenia przechodzą: `node --experimental-strip-types context/changes/gh588-sezonowe-ikony/trace-icons.mts && node --experimental-strip-types context/changes/gh588-sezonowe-ikony/check-icons.mts`
- Podglądy powstają: `node --experimental-strip-types context/changes/gh588-sezonowe-ikony/render-preview.mts`

#### Manual Verification:

- Użytkowniczka dostarcza dwa arkusze Gemini i ocenia podglądy w kolorze i w czerni (arkusz i wiersze 15 mm); zatwierdza albo wskazuje poprawki
- Użytkowniczka wskazuje, które ikony Ubrań zostają (co najmniej 5)

**Implementation Note**: Po automatach zatrzymaj się na akceptację; bez niej Faza 2 się nie zaczyna.

---

## Phase 2: Kod

### Overview

Zatwierdzone ikony trafiają do katalogu, a szósta kategoria do generatora.

### Changes Required:

#### 1. Ikony i kategoria

**File**: `src/lib/odd-one-out/icons/types.ts`, `icons/ubrania.ts` (nowy), `icons/zwierzeta.ts`, `jedzenie.ts`, `przyroda.ts`, `budowle.ts`, `src/lib/odd-one-out/icons.ts`

**Intent**: `IconCategory` dostaje `"ubrania"`; ikony z makiety idą do plików swoich kategorii, ubrania do `ubrania.ts`; `ICON_CATEGORIES` i `ICON_CATEGORY_NAMES` dostają „Ubrania”, a `ICONS` składa nowy plik.

**Contract**: Id unikalne, bez polskich znaków (np. `tulipan`, `pisanka`, `biedronka`, `bocian`, `balwanek`, `platek`, `pingwin`, `iglo`, `czapka`, `rekawiczka`, `szalik`, `but`, `kalosze`, `kurtka`, `sukienka`, `skarpetka`); `ICONS` zachowuje kształt `Icon[]`; ścieżki wypełnione (bez `strokeWidth`), z `evenodd` obsługiwanym już w trzech rendererach. Pliki w `icons/` importują tylko `types.ts`/`helpers.ts` (bez cyklu).

#### 2. Testy

**File**: `src/lib/odd-one-out/icons.test.ts`, według potrzeby `rules.test.ts`, `size-order/*.test.ts`

**Intent**: Test liczb sprawdza nowe liczby ikon w sześciu kategoriach i nazwę „Ubrania”; przykładowe wiersze kategorii obejmują nową kategorię; test, że każda kategoria ma co najmniej 5 ikon (dla `itemCount` 6).

**Contract**: Reszta testów pudełka 100×100, `crayon`, braku `<` obejmuje nowe ikony bez zmian.

### Success Criteria:

#### Automated Verification:

- Testy przechodzą: `npm test`
- Lint: `npm run lint`
- Typy: `npx astro check`
- Zależności: `npm run depcruise`
- Build: `npm run build`

#### Manual Verification:

- Na `/odd-one-out` i `/size-order` nowe ikony rysują się w kolorze i w czerni, wiersze kategorii z „Ubraniami” się losują

**Implementation Note**: Deliberate-break: usunięcie ikony z „Ubrań” poniżej 5 albo literówka w id ma zaczerwienić test.

---

## Phase 3: Dokumenty i weryfikacja

### Overview

PRD, glosariusz i pełna weryfikacja.

### Changes Required:

#### 1. PRD i glosariusz

**File**: `context/foundation/prd.md` (`:484`, `:1263`, `:1406` i wiersze Business Logic o ikonach), `context/domain/glossary.md`

**Intent**: Lista kategorii ikon i liczba ikon (60 w sześciu kategoriach) zgodne z kodem; ikony sezonowe stoją w kategoriach bez okien dat. Dopisek „(decyzja RRRR-MM-DD, GitHub 588)”, bez historii w treści reguły.

**Contract**: Wiersz „Kategoria ikon” albo odwołanie w glosariuszu, jeśli nowa kategoria wymaga nazwy w kodzie (`ubrania`).

#### 2. Wydruk próbny

**File**: `context/changes/gh588-sezonowe-ikony/` (po merge)

**Intent**: Użytkowniczka drukuje próbnie na stagingu i potwierdza czytelność nowych ikon (po merge, przed archiwizacją).

### Success Criteria:

#### Automated Verification:

- Testy: `npm test`
- Lint: `npm run lint`
- Typy: `npx astro check`
- Zależności: `npm run depcruise`
- Build: `npm run build`

#### Manual Verification:

- E2E (Chromium) zielone w CI
- Wydruk próbny użytkowniczki na stagingu (po merge)

## Testing Strategy

### Unit Tests:

- Liczby ikon i nazwy kategorii, minimum 5 ikon w kategorii, unikalne id, pudełko 100×100.
- Wiersz kategorii z „Ubraniami” przechodzi reguły (`n−1` + 1 z innej kategorii).

### Manual Testing Steps:

1. Otwórz `/odd-one-out` i `/size-order` w `npm run dev`; wygeneruj kilka kart, włącz i wyłącz kolory.
2. Wydrukuj kartę z wierszem „Ubrania” na stagingu po merge.

## References

- Archiwum zmiany B: `context/archive/2026-12-08-gh555-ikony-ktory-nie-pasuje/` (narzędzia śledzenia, plan)
- Issue: GitHub 588

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Makieta

#### Automated

- [x] 1.1 Śledzenie i sprawdzenia przechodzą — 476fa42d
- [x] 1.2 Podglądy powstają — 476fa42d

#### Manual

- [x] 1.3 Użytkowniczka dostarcza arkusze i zatwierdza podglądy — 476fa42d
- [x] 1.4 Użytkowniczka wskazuje ikony Ubrań (co najmniej 5) — 476fa42d

### Phase 2: Kod

#### Automated

- [x] 2.1 Testy przechodzą — 8bf6a4f7
- [x] 2.2 Lint — 8bf6a4f7
- [x] 2.3 Typy (`astro check`) — 8bf6a4f7
- [x] 2.4 Zależności (depcruise) — 8bf6a4f7
- [x] 2.5 Build — 8bf6a4f7

#### Manual

- [ ] 2.6 Nowe ikony i wiersze z „Ubraniami” widać na `/odd-one-out` i `/size-order`

### Phase 3: Dokumenty i weryfikacja

#### Automated

- [x] 3.1 Testy — faa1a89f
- [x] 3.2 Lint — faa1a89f
- [x] 3.3 Typy (`astro check`) — faa1a89f
- [x] 3.4 Zależności (depcruise) — faa1a89f
- [x] 3.5 Build — faa1a89f

#### Manual

- [ ] 3.6 E2E (Chromium) zielone w CI
- [ ] 3.7 Wydruk próbny użytkowniczki na stagingu (po merge)
