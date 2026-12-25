<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja angielska (S-72, GitHub 700)

- **Plan**: context/changes/english-version/plan.md
- **Scope**: Phase 2 of 7, cała: część 2a (§1–4, nazwy postaci z §5, strona karty z §6, PR 730) i część 2b (reszta §5 i §6: róg profilu, plakietki, e2e). Liczby i pierwsze akapity niżej dotyczą 2a, sekcja „Część 2b” obejmuje drugą część.
- **Reviewed phases**: 2
- **Date**: 2026-12-22
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 7 observations

Zmiany 2a na gałęzi `claude/english-version-p2a` przed commitem, przeciw 2e6f5682. Kryteria automatyczne: `npm test` 2746 pass / 0 fail / 1 skipped, `npx astro check` 0 błędów, `npm run lint` 0 błędów (1 stare ostrzeżenie w `context/archive`), `npm run depcruise` czysty, `npm run build` przechodzi, pełne e2e na projektach CI (z `english-card-page.spec.ts` i `language.spec.ts`) 1414 passed, 0 failed, 1074 pominiętych z założenia projektów. Po poprawce F1 ponownie: `npm test`, `astro check`, `lint`, e2e `english-card-page language` 17 passed.

Sprawdzenie na zepsutym kodzie: zła liczba mnoga i zły opis poziomu walut po angielsku dały 2 czerwone testy jednostkowe; dawny napis przycisku ulubionej i inny tytuł okna ponownego druku dały 2 czerwone testy e2e.

Polskie teksty: 468 porównań starego i nowego wyniku (poziomy, tryby, kategorie, waluty, postacie, zdania o braku kart, podsumowania profilu), 0 różnic.

Paczka (cała strona, B / gzip B), przed → po:

| Strona          | Przed             | Po                        |
| --------------- | ----------------- | ------------------------- |
| `/`             | 522 992 / 147 561 | 540 739 / 152 123         |
| `/maze`         | 547 192 / 156 503 | 565 236 / 161 045 (+2,9%) |
| `/money`        | 579 866 / 170 035 | 598 176 / 174 700         |
| `/clock`        | 582 859 / 171 022 | 601 077 / 175 665         |
| `/how-it-works` | 254 957 / 80 869  | 272 629 / 85 845          |
| `paths.*.js`    | 3 750 / 1 560     | 21 422 / 6 538            |

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | WARNING |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Findings

### F1 — „Set {name} as favourite” mówi, że ulubionym zostaje dziecko

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/i18n/messages/en/card-page.ts (`bar.setFavorite`)
- **Detail**: `{name}` to imię dziecka z profilu (`useFavoriteCharacter.ts`), nie nazwa postaci. „Set Ania as favourite” czyta się jako wybór dziecka na ulubione.
- **Fix**: „Set as favourite for {name}” (cytat ‘Set as favourite’ w „How it works” dalej pasuje) i asercja e2e.
- **Decision**: FIXED. Napis zmieniony, `english-card-page.spec.ts` sprawdza przycisk.

### F2 — Polskie napisy w oknie postaci na pasku

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/ProfileCorner.tsx (`FILE_ERROR_TEXT`, `STORE_ERROR_TEXT`, „Zmień”), src/components/ui/dialog.tsx (domyślne `closeLabel`)
- **Detail**: `CharacterChoiceRows` pokazuje też okno „Character” na pasku, więc na `/en/<karta>` widać „Zmień” i polskie błędy pliku. Okno profilu nie podaje `closeLabel`, więc ma „Zamknij”. To napisy profilu (2b), ale łatwo je przeoczyć.
- **Fix**: W 2b przenieść te napisy i podać `closeLabel` w oknie profilu; e2e 2b sprawdza „Change” przy własnym obrazku.
- **Decision**: FIXED w 2b. Napisy są w `messages/{pl,en}/profile.ts`, okno profilu podaje `closeLabel`, `english-card-page.spec.ts` sprawdza „Change”, błąd złego pliku i „Close”.

### F3 — Plakietki i okno profilu mieszają języki

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/card-summary.ts (`badgeOf`, `UNUSED_DETAIL`, „kolory”, „bez linii”, „cyfry”, „kształty”)
- **Detail**: Nazwy poziomów, trybów i kategorii są już po angielsku, a „poz.”, „domyślne” i pozostałe zostają polskie do 2b.
- **Fix**: Zgodnie z §5 i §6 w 2b.
- **Decision**: FIXED w 2b. Plakietka to „level 3”, opis np. „9×9 · easy · shapes · colours”, niewybrana karta „default”.

### F4 — Postacie na `/en/` w kolejności polskiego alfabetu

- **Severity**: 💬 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/lib/sheet/character.ts (`CHARACTER_CHOICES`, `characterPickRowsOn`)
- **Detail**: Stałe postacie czytają się „Dinosaur, Unicorn, Cat, Dog, Rocket, Robot…”. Karty i kategorie sortują się już według języka strony. Plan nie wymienia postaci.
- **Fix A ⭐ Recommended**: Sortować grupę stałych postaci po przetłumaczonej nazwie (w `pl` wynik bez zmian, do sprawdzenia testem).
  - Strength: ta sama reguła co karty i kategorie.
  - Tradeoff: kolejność grup sezonowych i wydarzeń zostaje po dacie; trzeba dopisać regułę do PRD.
  - Confidence: MED — nie sprawdziłem, czy dzisiejsza polska kolejność jest ściśle alfabetyczna.
  - Blind spot: e2e polskie, które liczą na kolejność.
- **Fix B**: Zostawić i zapisać w planie jako świadomą decyzję.
  - Strength: zero zmian.
  - Tradeoff: angielska lista wygląda na przypadkową.
  - Confidence: HIGH.
  - Blind spot: None significant.
- **Decision**: FIXED w 2b, decyzja użytkowniczki: w każdym języku alfabetycznie, najpierw „Brak”, potem postacie z oknem dat, potem stałe. Szerzej niż Fix A: sortowana jest też grupa z oknem dat, więc zmienia się kolejność polska. Zapamiętana postać poza swoim oknem sortuje się w grupie z oknem, kreska zostaje jedna, pod tą grupą. Reguła jest w PRD i słowniku domeny.

### F5 — Cztery klucze czytane tylko na serwerze są w słowniku wysp

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architecture
- **Location**: `currency.{pln,eur,usd}.heading`, `levels.sudoku.single`, `levels.sudoku.singleDescription` (czyta je tylko `card-levels.ts` dla „How it works”)
- **Detail**: Kilkadziesiąt bajtów w paczce w obu językach; przeniesienie wymagałoby wyjątku od reguły `page-texts-only-on-server`.
- **Fix**: Zostawić.
- **Decision**: ACCEPTED (2026-12-25). Zostaje bez zmian.

### F6 — Angielskie sformułowania do przeglądu tłumaczenia

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/i18n/messages/en/levels.ts, en/card-page.ts
- **Detail**: „at level ‘Level 3’” w zdaniu o braku kart (po polsku jest to samo powtórzenie); „finish the pattern with a line on ruled lines” jest niezgrabne; „shape with number” może brzmieć lepiej jako „shapes with numbers”.
- **Fix**: Rozstrzygnąć w przeglądzie tłumaczenia (2.5 albo faza 7).
- **Decision**: PENDING (przegląd tłumaczenia, faza 7)

### F7 — Dziesięć skryptów w `context/archive/` zmienionych poza planem

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: context/archive/_/preview.mts (7), context/archive/_/mockup.mts (3)
- **Detail**: `tsconfig.json` obejmuje `**/*`, więc po zmianie pól poziomów `astro check` nie przechodził na archiwalnych skryptach. Zmienione są tylko linie z dawnymi polami. Precedens: 3e468dc7. Inna droga: dopisać `context` do `exclude` w `tsconfig.json` (wtedy żaden skrypt w `context/` nie jest sprawdzany).
- **Fix**: Zostawić zmiany i wymienić je w PR.
- **Decision**: ACCEPTED (2026-12-25). Zmiany w archiwalnych skryptach zostają.

### F8 — „›” w oknie profilu spada sama do drugiej linii

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/ProfileCorner.tsx (wiersz karty w oknie profilu)
- **Detail**: Na telefonie 360 px angielski wiersz „9×9 · medium · shapes · colours ›” łamie się tak, że w drugiej linii zostaje sama „›”. Polski mieści się w jednej. Tekstu nie skracałem.
- **Fix**: Twarda spacja przed „›”, żeby przenosiła się z ostatnim słowem.
- **Decision**: FIXED (2026-12-25). Twarda spacja przed „›”. Szerokość, przy której strzałka spadała, zależy od fontu i wiersza (w Chromium: angielskie sudoku 362–368 px, polskie 346–354 px), więc `english-card-page.spec.ts` sprawdza szerokości 320–430 px; na kodzie bez poprawki jest czerwony.

## Część 2b

Zmiany 2b na gałęzi `claude/english-version-p2b` przed commitem, przeciw 62ceb0ad. Przegląd bez subagentów (diff 9 zmienionych i 2 nowe pliki).

- Plan §5: `ProfileCorner.tsx` nie ma już polskich napisów, `cardSummaries` tłumaczy teksty, `sortProfiles(language, …)` sortuje według języka strony, waluta domyślna „pln” dalej jest ukryta w podsumowaniu. `CatalogProfileCorner.tsx` i `child-profiles.ts` nie mają innych napisów; porównanie duplikatów imion zostaje polskie („What We're NOT Doing”).
- Plan §6: profil tworzony po angielsku, „Change”, plakietka i nazwa dostępna miniatury, okno profilu bez polskich liter. Opisu „default” (dawne `UNUSED_DETAIL`) żaden widok nie pokazuje (lista domyślnych ma sam tytuł i „›”), więc sprawdza go test jednostkowy, a e2e nagłówek „Default (N)”.
- `language.spec.ts` szukał na `/en/` polskich „Edytuj Ania” i „Karty z ustawieniami profilu”; szuka angielskich.
- Na `/en/` z polskich napisów ekranu poza widokiem gry został „Rozwiąż na ekranie” (`CardPage.tsx`), to faza 6.
- Polskie teksty: 2905 porównań `cardSummaries` i `profileCardGroups` starego i nowego kodu (363 zestawy ustawień, 4 daty), 0 różnic.
- Sprawdzenie na zepsutym kodzie: stałe „default” / „domyślne” i sortowanie zawsze po polsku dały 2 czerwone testy jednostkowe; polskie „Change”, „level”, „colours” w słowniku angielskim i brak `closeLabel` dały 3 czerwone testy e2e.

Kryteria automatyczne dla całej fazy: `npm test` 2749 pass / 0 fail / 1 skipped, `npx astro check` 0 błędów, `npm run lint` 0 błędów (to samo stare ostrzeżenie), `npm run depcruise` czysty, `npm run build` przechodzi, pełne e2e na projektach CI 1418 passed, 0 failed, 1086 pominiętych z założenia projektów. Po zmianie na „the child” ponownie `english-card-page`, `english-catalog`, `language` i `play-speaker` na tych projektach: 59 passed, 0 failed, 173 pominięte.

Sortowanie postaci (F4) sprawdzone na zepsutym kodzie: kolejność z katalogu dała 11 czerwonych testów jednostkowych i 13 czerwonych testów e2e.

Paczka po całej fazie (cała strona, B / gzip B), przed fazą → po 2b:

| Strona                 | Przed             | Po 2b                             |
| ---------------------- | ----------------- | --------------------------------- |
| `/`                    | 522 992 / 147 561 | 543 871 / 152 832                 |
| `/maze`                | 547 192 / 156 503 | 568 368 / 161 752 (+3,9% / +3,4%) |
| `/money`               | 579 866 / 170 035 | 601 308 / 175 407                 |
| `/clock`               | 582 859 / 171 022 | 604 209 / 176 373                 |
| `/sudoku`              | 581 887 / 170 784 | 603 182 / 176 060                 |
| `/how-it-works`        | 254 957 / 80 869  | 275 240 / 86 639                  |
| `paths.*.js` (słownik) | 3 750 / 1 560     | 24 033 / 7 335                    |

Nowa uwaga z części 2b: F8.

Poza planem, na prośbę użytkowniczki (2026-12-24): angielskie teksty piszą „the child” zamiast „your child” (48 miejsc w `messages/en/`, także teksty z fazy 1, i dwie asercje w `english-card-page.spec.ts`). Reguła dla kolejnych faz jest w `change.md`.

## Kryteria ręczne

2.5 i 2.6 potwierdzone przez użytkowniczkę 2026-12-24 na podglądzie całej fazy.

## Triage

2026-12-22: Fixed F1. F2 i F3 należą do 2b, F4 to decyzja użytkowniczki, F5–F7 zostają PENDING.

Część 2b: F2, F3 i F4 (decyzja użytkowniczki) FIXED; F5–F8 zostają PENDING.

2026-12-25 (decyzja użytkowniczki): F8 FIXED, F5 i F7 ACCEPTED. F6 zostaje PENDING do przeglądu tłumaczenia w fazie 7.
