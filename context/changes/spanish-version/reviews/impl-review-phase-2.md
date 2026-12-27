<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja hiszpańska (S-74, GitHub 702), kółko startu i piąte słowo pory dnia

- **Plan**: context/changes/spanish-version/plan.md (ta sama faza co w context/changes/portuguese-version/plan.md)
- **Scope**: Phase 2 of 6
- **Reviewed phases**: 2
- **Date**: 2026-12-26
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning (naprawione), 3 observations

Przegląd bez subagentów, zrobiony w sesji, która pisała fazę.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Sprawdzone

- Kontrakt kółka: jedna funkcja `startTextSize` (`src/lib/coding/layout.ts`), wołana przez kartkę, planszę gry i miniatury; `layoutCodingSheet` nie zna języka. „Start” ma dokładnie dzisiejszy rozmiar. „Inicio” i „Início”: 98,0% / 97,3% / 95,8% / 94,3% na Poziomach 1–4, 95,1% na planszy.
- Kontrakt pory dnia: godziny 0–4 na `smallHours`, 22–23 na `night`; `PARTS_OF_DAY`, `partOfDay`, `BORDER_HOURS` i generator bez zmian. Po polsku i angielsku słowo to samo co dla `night`.
- `npm run thumbnails` nie zmienia żadnej miniatury. `translation-review.mjs` wymienia pięć słów jako „druk, ekran”.
- Celowe zepsucie, trzy razy, każde dało czerwony test i zostało przywrócone: czcionka bez zmniejszania; brak klucza po północy; słowo po północy równe popołudniowemu.
- PRD („Karta „Zegar””) i słownik pojęć („Pora dnia”) mówią o regule w mocy, bez dopisku obok.

## Findings

### F1 — Druga pętla po zakresach pór dnia

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architecture
- **Location**: src/lib/clock/levels.ts (`partOfDayKey`)
- **Detail**: Pierwsza wersja miała `partOfDayKey` w `levels.ts` z własnym szukaniem zakresu, a `partOfDay` w `card.ts` zostało bez użytkownika poza testami.
- **Fix**: Przenieść `partOfDayKey` do `card.ts`, obok `partOfDay`, i wołać ją. Testy razem z nią.
- **Decision**: FIXED

### F2 — Pliki spoza listy planu

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/ClockReadPlayBoard.tsx i inne
- **Detail**: Plan nie wymieniał: `ClockReadPlayBoard.tsx` i `clock-read-on-screen-layout.spec.ts` (gra Odczytaj też pokazuje słowo), trzech skryptów pomiaru z fazy 1 (niemiecki, hiszpański, portugalski) z danymi hiszpańskiego i niemieckiego oraz archiwalnego `preview.mts` karty Kodowania (czytał `start.textSize`). Bez tego `astro check` był czerwony albo skrypty się nie uruchamiały. Raporty z fazy 1 zostały bez zmian.
- **Fix**: Nic; wpisane tutaj.
- **Decision**: ACCEPTED

### F3 — Słowniki w przygotowaniu muszą dostać nowy klucz

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/i18n/messages/pl/sheet.ts (`sheet.zegar.partOfDay.smallHours`)
- **Detail**: Klucz jest wymagany w każdym języku, a niemieckiego nie ma jeszcze na `main`. Jego PR musi po wciągnięciu `main` dodać „nachts”.
- **Fix**: Ta faza wchodzi na `main` przed fazą 3 niemieckiego; napisane w opisie PR.
- **Decision**: ACCEPTED. Później niemiecki wszedł na `main` pierwszy (#757), więc „nachts” jest dodane w tej fazie; nowego klucza potrzebują następne języki.

### F4 — Szerokość słowa to szacunek

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/lib/coding/layout.ts (`startTextSize`)
- **Detail**: Rozmiar liczy `estimatedTextWidth` (0,52 czcionki na literę), nie prawdziwa czcionka. Pogrubione, szerokie litery mogłyby wyjść ciaśniej. Sprawdza to próbny wydruk z fazy 4 (krok 4.4).
- **Fix**: Nic teraz.
- **Decision**: SKIPPED
