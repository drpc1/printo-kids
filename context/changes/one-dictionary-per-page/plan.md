# Tylko słownik języka strony: plan

> Status: sposób (wariant 1) zatwierdzony przez użytkowniczkę 2026-12-27.

## Overview

Serwer wpisuje w stronę teksty jednego języka, a `t()` w przeglądarce czyta je stamtąd zamiast z pliku ze wszystkimi słownikami. Na serwerze, w testach Node i w skryptach `t()` działa jak dziś.

## Current State Analysis

`src/i18n/t.ts` importuje wszystkie słowniki, więc każda wyspa pobiera cztery języki (ok. 17,8 KB gzip we wspólnym pliku). Każdy kolejny język dokłada ok. 4 KB gzip do każdej strony. Wszystkie wyspy są `client:only`, więc nie ma hydratacji tekstu. Szczegóły i pomiary: `research.md`.

## Desired End State

- Strona pobiera tylko teksty swojego języka, a pliki JS nie zawierają żadnego słownika.
- Dodanie języka nie powiększa stron innych języków poza wpisem w rejestrze i wierszem przełącznika.
- Brakujący klucz lub słownik nadal nie przechodzi kontroli typów i testu kompletności.
- Teksty, wydruk i miniatury są takie same.

### Key Discoveries:

- `src/components/ui/dialog.tsx:44` i `:139` domyślnie proszą o polski tekst na każdej stronie; bez poprawki okno wyjścia z gry psuje się poza polskim.
- Wtyczka Cloudflare ustawia warunek `browser` także dla workera, więc w `imports` warunek `workerd` musi stać pierwszy.
- `src/layouts/Layout.astro:28` ma już wzór skryptu `is:inline` z `define:vars`; `set:html` jest błędem ESLint.

## What We're NOT Doing

- Osobny plik z tekstami (wariant 2). Można na niego przejść później bez zmiany `t()`.
- Dzielenie słownika na części dla poszczególnych stron, choć „Jak to działa” używa w przeglądarce tylko kilku kluczy.
- Zmiany słowników stron, tłumaczeń, rejestru języków i widoczności języków na produkcji.
- Naprawa `es` w `src/lib/plain-instruction-cards.test.ts`, która psuje dziś `main`. To osobna poprawka.
- Fazy 3 portugalskiego i francuskiego. Nie mogą iść równolegle z tą zmianą.

## Implementation Approach

Jeden alias `#dictionaries` prowadzi do dwóch plików z tą samą funkcją `dictionaryOf(language)`. Serwer, Node i skrypty dostają plik ze wszystkimi słownikami, a przeglądarka plik, który czyta teksty wpisane w stronę. `t()` zmienia tylko źródło słownika.

## Critical Implementation Details

- **Timing & lifecycle**: skrypt z tekstami musi być zwykłym skryptem `is:inline` w `<head>`, nie modułem. Wyspa `client:only` może wystartować, zanim wykona się moduł.
- **State sequencing**: kolejność warunków w `imports` to `workerd`, `browser`, `default`. Po zamianie dwóch pierwszych worker dostałby plik przeglądarki i strony przestałyby się renderować.

## Phase 1: Jeden słownik na stronę

### Overview

Cała zmiana kodu wraz z ochroną przed powrotem starego stanu i pomiarem.

### Changes Required:

#### 1. Źródło słowników

**File**: `src/i18n/dictionaries.ts` (nowy), `src/i18n/dictionaries.browser.ts` (nowy), `src/i18n/t.ts`, `package.json`

**Intent**: Oddzielić wybór słownika od `t()`, żeby przeglądarka nie importowała słowników.

**Contract**:

- `dictionaries.ts` eksportuje `MESSAGES` (`satisfies Record<LanguageId, Messages>`) i `dictionaryOf(language: LanguageId): Messages`.
- `dictionaries.browser.ts` eksportuje tę samą `dictionaryOf`. Czyta `globalThis.printoKidsTexts` (`{ language, messages }`), a gdy go nie ma albo język jest inny, rzuca błąd z nazwą języka. Importuje tylko typy słowników.
- `package.json`: `"#dictionaries"` z warunkami `workerd` → `dictionaries.ts`, `browser` → `dictionaries.browser.ts`, `default` → `dictionaries.ts`.
- Sygnatura `t()` i `PlainMessageKey` bez zmian. `MESSAGES` nie jest już eksportowane z `t.ts`; importują je z `dictionaries.ts` `messages.test.ts`, `screen-instructions.test.ts` i `scripts/translation-review.mjs`.

#### 2. Teksty w stronie

**File**: `src/layouts/Layout.astro`

**Intent**: Podać przeglądarce teksty języka strony, zanim wystartuje jakakolwiek wyspa lub skrypt.

**Contract**: Skrypt `is:inline` z `define:vars` w `<head>`, po skrypcie przenoszącym do zapamiętanego języka, ustawia `window.printoKidsTexts` z `Astro.locals.language` i `dictionaryOf(...)`.

#### 3. Okno dialogowe

**File**: `src/components/ui/dialog.tsx`

**Intent**: Usunąć domyślny polski tekst przycisku zamykania, żeby komponent nie prosił o słownik innego języka.

**Contract**: `closeLabel` bez wartości domyślnej. Typ wymaga go zawsze, gdy przycisk zamykania jest widoczny (`DialogContent` domyślnie, `DialogFooter` przy `showCloseButton`), więc brak nazwy nie przechodzi kontroli typów.

#### 4. Ochrona

**File**: `.dependency-cruiser.cjs`, `src/i18n/dictionaries.test.ts` (nowy, dopisany do `test` w `package.json`), `tests/e2e/language.spec.ts`

**Intent**: Nie dopuścić, żeby słowniki wróciły do plików przeglądarki.

**Contract**:

- Reguła depcruise: w `src` wartości z `src/i18n/dictionaries.ts` i `src/i18n/messages/*.ts` importują tylko `t.ts`, `dictionaries.ts`, `page-text.ts`, pliki słowników, `.astro` i testy. Import samych typów jest dozwolony.
- Test jednostkowy `dictionaries.browser.ts`: właściwy język zwraca słownik, inny język i brak tekstów rzucają błąd.
- E2E dla każdego języka rejestru i adresu bez prefiksu, na `/maze`, `/` i `/how-it-works`: w HTML są teksty tylko tego języka, a żaden pobrany plik JS nie zawiera wybranego tekstu z żadnego słownika. Brak błędów w konsoli.

#### 5. Dokumentacja

**File**: `AGENTS.md`, `src/i18n/messages/pl.ts` (komentarz), `context/domain/glossary/wersje-jezykowe.md`, plany `portuguese-version` i `french-version`

**Intent**: Opisać nową zasadę tam, gdzie dziś stoi, że słownik trafia do przeglądarki z każdą wyspą, i podać fazom 3 nowe miejsce wpisu.

**Contract**: Tekst tylko dla `.astro` nadal idzie do słownika stron, bo słownik aplikacji jest w HTML każdej strony. W planach obu języków `src/i18n/t.ts` zmienia się na `src/i18n/dictionaries.ts`. Decyzja F4 w przeglądzie fazy 3 hiszpańskiego dostaje odnośnik do tej zmiany.

#### 6. Pomiar

**File**: `context/changes/one-dictionary-per-page/research.md`

**Intent**: Pokazać rozmiar przed i po oraz to, że kolejny język nie powiększa innych stron.

**Contract**: Tabela z `measure-page.mts` dla `/maze`, `/en/maze`, `/how-it-works` i `/`. Drugi pomiar z próbnym piątym językiem (kopia angielskiego, bez commitu): różnica na stronach pozostałych języków poniżej 200 B gzip.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe przechodzą: `npm test`
- Lint, zależności i typy przechodzą: `npm run lint`, `npm run depcruise`, `npx astro check`
- Build przechodzi, a pliki w `dist/client/_astro` nie zawierają tekstów słowników
- Miniatury bez zmian: `npm run thumbnails` i pusty `git status public/thumbnails`
- E2E na projektach CI i smoke na `npm run preview` przechodzą
- Usunięty klucz w `en` daje błąd typów i czerwony test kompletności (sprawdzone próbnie i cofnięte)
- Pomiar gzip przed i po oraz z próbnym piątym językiem zapisany w `research.md`

#### Manual Verification:

- Katalog, karta, gra i „Jak to działa” po polsku i angielsku działają na iPhonie w Safari, bez migania tekstu
- Przełącznik języka i powrót przyciskiem Wstecz pokazują właściwy język

**Implementation Note**: Po bramkach `/10x-impl-review`, potem commit. PR dopiero na prośbę użytkowniczki.

## Testing Strategy

Testy jednostkowe działają na wszystkich słownikach w Node jak dotąd. To, co trafia do przeglądarki, sprawdza e2e na buildzie produkcyjnym, bo tylko tam widać wynik warunków z `imports`. Najbardziej narażone są okna dialogowe i gry poza polskim (`english-play`, `german`, `translated-phone`).

## Performance Considerations

Teksty (ok. 5,6 KB gzip) idą z każdą odsłoną. Pierwsza odsłona `/maze` jest mniejsza o ok. 12 KB. Od czwartej odsłony z rzędu suma przekracza dzisiejszą przy czterech językach. Przy sześciu językach dzisiejszy sposób kosztowałby ok. 26 KB.

## Migration Notes

Brak danych do migracji. Wycofanie to cofnięcie jednego commitu.

## References

- Research: `context/changes/one-dictionary-per-page/research.md`
- Źródło decyzji: `context/changes/spanish-version/reviews/impl-review-phase-3.md` (F4)

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Jeden słownik na stronę

#### Automated

- [x] 1.1 Testy jednostkowe przechodzą: `npm test` — beed697d
- [x] 1.2 Lint, zależności i typy przechodzą: `npm run lint`, `npm run depcruise`, `npx astro check` — beed697d
- [x] 1.3 Build przechodzi, a pliki w `dist/client/_astro` nie zawierają tekstów słowników — beed697d
- [x] 1.4 Miniatury bez zmian: `npm run thumbnails` i pusty `git status public/thumbnails` — beed697d
- [x] 1.5 E2E na projektach CI i smoke na `npm run preview` przechodzą — beed697d
- [x] 1.6 Usunięty klucz w `en` daje błąd typów i czerwony test kompletności (sprawdzone próbnie i cofnięte) — beed697d
- [x] 1.7 Pomiar gzip przed i po oraz z próbnym piątym językiem zapisany w `research.md` — beed697d

#### Manual

- [ ] 1.8 Katalog, karta, gra i „Jak to działa” po polsku i angielsku działają na iPhonie w Safari, bez migania tekstu
- [ ] 1.9 Przełącznik języka i powrót przyciskiem Wstecz pokazują właściwy język
