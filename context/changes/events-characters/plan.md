# Wydarzenia specjalne — piętnaście postaci z oknami dat: plan

## Overview

Piętnaście postaci wydarzeń specjalnych wchodzi do katalogu `CHARACTER_CHOICES` z oknami dat, na mechanizmie S-39 i #512. Pole `window` wiersza przyjmuje listę okien (miś ma dwa). Wiersz „Pory roku i wydarzenia specjalne” w „Jak to działa” jest rozszerzony o wydarzenia. Źródło: GitHub #513, `frame.md`.

## Current State Analysis

- `src/lib/sheet/character.ts:4-13` definiuje okna; wiersz z jednym `window` jest na liście tylko w oknie albo gdy jest wybrany (`characterPickRowsOn`), a kreska stoi pod ostatnim sezonowym wierszem tablicy.
- `inWindow` (`src/lib/date-window.ts`) obsługuje jedno okno, także przez Nowy Rok.
- Zajączek i kurczaczek mają webp w `public/characters/`; trzynaście pozostałych ma tylko PNG w `context/ideas/postacie/` (sowa, dziecko, dziewczynka, duszek, nietoperz, pajak, mis, mis-z-balonem, babcia, dziadek, amorek, mama, tata).
- Trzynaście źródłowych PNG ma czarne, nieprzezroczyste tło (brak kanału alfa), więc sam resize nie wystarcza: `normalize.mjs` w folderze zmiany usuwa tło i kadruje (decyzja przy implementacji fazy 1).
- `scripts/characters-webp.mjs` robi tylko resize do 512 px, bez kadrowania. Kadr (obrys y 96–415 na 512, wyśrodkowany) trzeba sprawdzić, a `contentLeft`/`contentRight` zmierzyć.
- „Jak to działa” ma już wiersz „Pory roku i wydarzenia specjalne” (`src/pages/how-it-works.astro:34`), test `tests/e2e/how-it-works.spec.ts:82`.

## Desired End State

W oknie wydarzenia lista postaci (pasek, profil, ulubiona) pokazuje jego postacie po postaciach pór roku, pod jedną kreską. Zapisana postać poza oknem zostaje. Na okazję najwyżej 3 postacie. „Jak to działa” opisuje okna wydarzeń w tym samym wierszu co pory roku. Przechodzą `npm test`, `npm run lint`, `npx astro check`, `npm run build` i Playwright.

### Okna (decyzje użytkowniczki 2026-11-29: 14 dni przed, 1 dzień po; Wielkanoc stałe)

| Okazja                           | Postacie                   | Okno        |
| -------------------------------- | -------------------------- | ----------- |
| Dzień Babci i Dziadka (21–22.01) | babcia, dziadek            | 7.01–23.01  |
| Walentynki (14.02)               | miś, amorek                | 31.01–15.02 |
| Wielkanoc (22.03–25.04)          | zajączek, kurczaczek       | 8.03–30.04  |
| Dzień Mamy (26.05)               | mama                       | 12.05–27.05 |
| Dzień Dziecka (1.06)             | miś z balonem              | 18.05–2.06  |
| Dzień Taty (23.06)               | tata                       | 9.06–24.06  |
| Pierwszy dzwonek (1.09)          | sowa, dziecko, dziewczynka | 15.08–7.09  |
| Dynioween (31.10)                | duszek, nietoperz, pająk   | 17.10–1.11  |
| Dzień Pluszowego Misia (25.11)   | miś                        | 11.11–26.11 |

Miś ma więc dwa okna: 31.01–15.02 i 11.11–26.11.

### Key Discoveries:

- Kolejność wierszy listy to kolejność tablicy. Wiersze wydarzeń idą po wierszach pór roku, w kolejności kalendarza od stycznia: babcia, dziadek, miś, amorek, zajączek, kurczaczek, mama, miś z balonem, tata, sowa, dziecko, dziewczynka, duszek, nietoperz, pająk.
- Testy `src/lib/sheet/character.test.ts` i e2e (`christmas-characters`, `winter-characters`, `seasons-characters`) zakładają liczby wierszy i pierwsze wiersze listy w dniach, które po zmianie mają dodatkowe wydarzenia; trzeba je przeliczyć.
- Zapisane id czytają się bez migracji: `characterChoice` bierze id z pełnego katalogu, niezależnie od daty.

## What We're NOT Doing

- Karnawał (arlekin): brak rysunku.
- Dynia (obiekt Dynioweenu, nie postać).
- Okno Wielkanocy liczone z daty Wielkanocy (algorytm); okno jest stałe 8.03–30.04.
- Osobny wiersz „Jak to działa” na wydarzenie albo postać.
- Zmiana okna świąt (zrobiona w #517).

## Implementation Approach

Dwie fazy według kalendarza. Faza 1 dodaje typ listy okien i sześć postaci najbliższych kalendarzowo (Pluszowy Miś, Babcia i Dziadek, Walentynki, Wielkanoc), z testami. Faza 2 dodaje dziewięć pozostałych postaci oraz tekst strony i dokumenty.

## Phase 1: Lista okien i pierwsze sześć postaci

### Overview

`window` może być oknem albo listą okien; wchodzą miś, babcia, dziadek, amorek, zajączek, kurczaczek.

### Changes Required:

#### 1. Lista okien

**File**: `src/lib/sheet/character.ts` (i `src/lib/date-window.ts` w razie potrzeby)

**Intent**: Wiersz ma być w oknie, gdy dzień mieści się w którymkolwiek z jego okien; `characterPickRowsOn` i wiersz, który jest wybrany, działają jak dotąd.

**Contract**: `window: DateWindow | readonly DateWindow[]`; pomocnik `inAnyWindow(window, today)` korzysta z `inWindow`. Istniejące wiersze z jednym `window` zostają bez zmian.

#### 2. Okna wydarzeń i wiersze

**File**: `src/lib/sheet/character.ts`

**Intent**: Nazwane stałe okien wydarzeń (komentarz z okazją i datą) i sześć wierszy po wierszach pór roku: babcia, dziadek, miś (dwa okna), amorek, zajączek, kurczaczek, w kolejności kalendarza.

**Contract**: id: `babcia`, `dziadek`, `mis`, `amorek`, `zajaczek`, `kurczaczek`; etykiety: Babcia, Dziadek, Miś, Amorek, Zajączek, Kurczaczek; `src` `/characters/<id>.webp`; `contentLeft`/`contentRight` zmierzone na webp.

#### 3. Webp i kadr

**File**: `scripts/characters-webp.mjs`, `public/characters/`

**Intent**: Wygenerować webp dla babci, dziadka, misia i amorka; sprawdzić kadr wszystkich sześciu (obrys y 96–415 na 512, wyśrodkowany) i zmierzyć `contentLeft`/`contentRight`, jak w archiwum `2026-11-15-christmas-characters` (`mockup-lineup.mts`). Zajączek i kurczaczek mają webp; tylko pomiar.

**Contract**: `mis.webp`, `babcia.webp`, `dziadek.webp`, `amorek.webp` w `public/characters/`; do repozytorium trafiają tylko nowe pliki (istniejących webp innych postaci nie nadpisujemy).

#### 4. Testy

**File**: `src/lib/sheet/character.test.ts`, `tests/e2e/events-characters.spec.ts` (nowy), istniejące `tests/e2e/*characters*.spec.ts`

**Intent**: Testy okien (granice 7.01, 23.01, 31.01, 15.02, 8.03, 30.04, 11.11, 26.11), miś w obu oknach i poza nimi, zapisana postać zostaje poza oknem, limit 3 postaci na okazję, każdy dzień roku ma kreskę; e2e z `page.clock.setFixedTime` jak `christmas-characters.spec.ts`; przeliczone liczby wierszy w istniejących testach.

**Contract**: test limitu czyta okazje z danych: żadna okazja nie ma więcej niż 3 postaci.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe: `npm test`
- Lint: `npm run lint`
- Typy: `npx astro check`
- Build: `npm run build`
- Playwright okien postaci z `E2E_PORT` na wolnym porcie: `npx playwright test characters`

#### Manual Verification:

- Na telefonie 360 px lista postaci mieści się i przewija w styczniu i lutym
- Miś, babcia, dziadek i amorek są odróżnialni w wierszu listy 40 px i czytelni na karcie

**Implementation Note**: Po fazie i `/10x-impl-review` PR do `main`; dopiero potem faza 2.

---

## Phase 2: Pozostałe dziewięć postaci, „Jak to działa” i dokumenty

### Overview

Wchodzą mama, miś z balonem, tata, sowa, dziecko, dziewczynka, duszek, nietoperz, pająk. Tekst strony i dokumenty mówią prawdę o wszystkich piętnastu.

### Changes Required:

#### 1. Postacie

**File**: `src/lib/sheet/character.ts`, `public/characters/`

**Intent**: Dziewięć wierszy po wierszach z fazy 1, w kolejności kalendarza (mama, miś z balonem, tata, sowa, dziecko, dziewczynka, duszek, nietoperz, pająk); webp i pomiar jak w fazie 1.

**Contract**: id: `mama`, `mis-z-balonem`, `tata`, `sowa`, `dziecko`, `dziewczynka`, `duszek`, `nietoperz`, `pajak`; okna z tabeli wyżej.

#### 2. „Jak to działa”

**File**: `src/pages/how-it-works.astro`, `tests/e2e/how-it-works.spec.ts`

**Intent**: Wiersz „Pory roku i wydarzenia specjalne” (jest od #512) dostaje krótki opis wydarzeń i ich okien (okazja, postacie, od–do), bez wiersza na postać; test sprawdza nowe zdania.

**Contract**: tytuł wiersza bez zmian; kolejność alfabetyczna grupy zachowana.

#### 3. Dokumenty

**File**: `context/foundation/prd.md` (US-03, US-05, FR-012, Business Logic „Postać na kartach”, Open Questions 3), `context/domain/glossary.md`, distillation, `context/foundation/test-plan.md`

**Intent**: Katalog 39 postaci (24 + 15), okna wydarzeń, limit 3 na okazję, miś z dwoma oknami, Karnawał poza zakresem; ryzyko 16 w test-plan obejmuje także postacie wydarzeń; glosariusz i distillation spójne.

**Contract**: liczby i okna w PRD zgadzają się z tabelą w tym planie.

#### 4. Testy

**File**: `src/lib/sheet/character.test.ts`, `tests/e2e/events-characters.spec.ts`

**Intent**: Okna pozostałych wydarzeń, nakładanie (mama i miś z balonem 18.05–27.05), zawsze kreska, limit 3 na okazję, przeliczone liczby wierszy.

**Contract**: jak w fazie 1.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe: `npm test`
- Lint: `npm run lint`
- Typy: `npx astro check`
- Build: `npm run build`
- Playwright (postacie, „Jak to działa”) z `E2E_PORT` na wolnym porcie

#### Manual Verification:

- Mama, tata, babcia, dziadek, dziecko i dziewczynka są odróżnialni w wierszu 40 px
- Strona „Jak to działa” czyta się prawdziwie i nie rośnie o wiersz na postać
- Wydruk karty z postacią wydarzenia drukuje ją w kolorze

**Implementation Note**: Po fazie i `/10x-impl-review` PR do `main`.

---

## Testing Strategy

### Unit Tests:

- Okna: granice dni, przejście przez Nowy Rok (okno świąt), 29.02, miś w dwóch oknach.
- Limit 3 postaci na okazję czytany z danych; każdy dzień roku ma kreskę; zapisana postać poza oknem zostaje.

### Integration Tests:

- Playwright z `page.clock.setFixedTime`: lista w kilku datach (np. 10.02, 10.03, 20.05, 15.06, 1.09, 25.10, 20.11), zapisana postać poza oknem, karta z postacią.

### Manual Testing Steps:

1. Telefon 360 px: lista w dniach z największą liczbą wierszy (np. 20.05, 10.02).
2. Wydruk karty z postacią wydarzenia.

## Performance Considerations

Brak: lista ma kilkadziesiąt wierszy, filtr po datach.

## Migration Notes

Brak: katalog zostaje pełny niezależnie od daty, więc zapisane id czytają się bez migracji.

## References

- Frame: `context/changes/events-characters/frame.md`
- Podobna zmiana: `context/archive/2026-11-29-seasons-characters/`, `context/archive/2026-11-15-christmas-characters/`
- Mechanizm: `src/lib/sheet/character.ts`, `src/lib/date-window.ts`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Lista okien i pierwsze sześć postaci

#### Automated

- [x] 1.1 Testy jednostkowe: `npm test` — df0242ac
- [x] 1.2 Lint: `npm run lint` — df0242ac
- [x] 1.3 Typy: `npx astro check` — df0242ac
- [x] 1.4 Build: `npm run build` — df0242ac
- [x] 1.5 Playwright okien postaci z `E2E_PORT` na wolnym porcie: `npx playwright test characters` — df0242ac

#### Manual

- [ ] 1.6 Na telefonie 360 px lista postaci mieści się i przewija w styczniu i lutym
- [ ] 1.7 Miś, babcia, dziadek i amorek są odróżnialni w wierszu listy 40 px i czytelni na karcie

### Phase 2: Pozostałe dziewięć postaci, „Jak to działa” i dokumenty

#### Automated

- [x] 2.1 Testy jednostkowe: `npm test` — 22f62ab3
- [x] 2.2 Lint: `npm run lint` — 22f62ab3
- [x] 2.3 Typy: `npx astro check` — 22f62ab3
- [x] 2.4 Build: `npm run build` — 22f62ab3
- [x] 2.5 Playwright (postacie, „Jak to działa”) z `E2E_PORT` na wolnym porcie

#### Manual

- [ ] 2.6 Mama, tata, babcia, dziadek, dziecko i dziewczynka są odróżnialni w wierszu 40 px
- [ ] 2.7 Strona „Jak to działa” czyta się prawdziwie i nie rośnie o wiersz na postać
- [ ] 2.8 Wydruk karty z postacią wydarzenia drukuje ją w kolorze
