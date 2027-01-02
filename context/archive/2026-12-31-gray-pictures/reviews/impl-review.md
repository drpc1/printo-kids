<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Szare rysunki zamiast czarnych sylwetek

- **Plan**: brak `plan.md`; punktem odniesienia jest `context/changes/gray-pictures/change.md`
- **Scope**: cały PR 842 (`origin/main...claude/gray-pictures`)
- **Reviewed phases**: none
- **Date**: 2027-01-01
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 3 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Sprawdzone: wszystkie 684 szare pliki istnieją, żaden nie jest zbędny i każdy odpowiada dzisiejszemu rysunkowi (średnia różnica jasności najwyżej 1,3 na 255). Dziesięć najjaśniejszych (m.in. płatek śniegu, chmura, gęś, iglo) ma czytelny kontur na ekranie. Kartka, gra na ekranie, wczytywanie przed drukiem i miniatury biorą szare kopie; „Cienie” dalej biorą czarne. `npm test`, lint, depcruise, `astro check` i build przeszły lokalnie, a `ci` i `smoke` w PR. Job `e2e` przeszedł przed scaleniem PR 842. Wydruk próbny 1:1 użytkowniczka potwierdziła 2027-01-02: odcienie są w porządku.

## Findings

### F1 — Nieaktualnej szarej kopii nic nie wykryje

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: src/lib/drawings/catalog.test.ts:18, scripts/drawings-gray.mjs
- **Detail**: Test sprawdza tylko, czy szary plik istnieje. Gdy ktoś podmieni `nazwa.png` i nie uruchomi skryptu, karta bez kolorów pokaże stary rysunek, a z kolorami nowy. Przegląd stylu (`picture-style-review`) przewiduje właśnie takie podmiany, a `scripts/shadows-cutout.mjs`, który zapisuje rysunki, nie wspomina o szarych kopiach.
- **Fix A ⭐ Recommended**: `drawings-gray.mjs` zapisuje skrót (sha) każdego kolorowego pliku jako dane w kodzie, a test porównuje go z plikiem.
  - Strength: Wykrywa każdą podmianę bez ponownego przebiegu; nie wymaga `sharp` w testach, tak jak dane z `shadows-colors.mjs`.
  - Tradeoff: Nowy plik danych (684 wiersze), który zmienia się przy każdym nowym rysunku i może dawać konflikty.
  - Confidence: HIGH — ten sam wzorzec danych z generatora jest już w repozytorium.
  - Blind spot: Nie zmierzono, o ile wydłuży to `npm test` (do przeczytania jest ok. 80 MB).
- **Fix B**: Tylko przypomnienie na końcu i w nagłówku `shadows-cutout.mjs`.
  - Strength: Dwie linijki.
  - Tradeoff: Nie pomaga, gdy plik podmieni się ręcznie.
  - Confidence: MEDIUM — zależy od tego, czy ktoś przeczyta komunikat.
  - Blind spot: None significant.
- **Decision**: FIXED via Fix A (`gray-sources.data.ts`, `gray.test.ts`)

### F2 — Dwa komentarze dalej mówią o czarnym cieniu

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/lib/odd-one-out/rules.ts:34, scripts/build-thumbnails.mjs:1292
- **Detail**: „as a black shadow without” i „black shadows of the goods” nie są już prawdą. Drugi został po zmianie „Sklepiku” (PR 836).
- **Fix**: Zamienić na „gray copy” / „gray copies of the goods”.
- **Decision**: FIXED

### F3 — „Szara kopia” nie ma wiersza w słowniku

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: context/domain/glossary/karty.md
- **Detail**: Termin pojawia się tylko w opisie „Rysunku kategorii”, a używają go cztery karty, skrypt i nazwy plików. AGENTS.md każe nazywać rzeczy w słowniku.
- **Fix**: Dodać wiersz „Szara kopia (rysunku)” z `grayImage`, `sheetPicture`, `scripts/drawings-gray.mjs` obok wiersza „Cień”.
- **Decision**: FIXED

### F4 — Czarnych kopii w `public/drawings/` nikt już nie pokazuje

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: public/drawings/*-cien.png (117 plików, 2,9 MB)
- **Detail**: Pokazywały je tylko cztery karty, które mają teraz szare kopie. „Cienie” biorą czarne pliki z `public/shadows/`, a porównywanie cieni używa masek z kodu. Pliki są nadal wdrażane i wymaga ich test katalogu.
- **Fix**: Zostawić w tym PR. Usunięcie wymaga zmiany `RasterPicture.shadow`, `shadows-cutout.mjs` i testu, więc to osobne sprzątanie.
- **Decision**: FIXED (osobna zmiana po scaleniu PR 843: 117 plików usuniętych, `RasterPicture.shadow` mają tylko obrazki „Cieni”)
