<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wielojęzyczność - fundament (F-04)

- **Plan**: context/changes/i18n-foundation/plan.md
- **Scope**: Phase 3 of 5
- **Reviewed phases**: 3
- **Date**: 2026-12-21
- **Verdict**: APPROVED
- **Findings**: 0 critical, 2 warnings, 4 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

Bramki (commit 4f7833f4):

- `npm test`: 2711 pass, 0 fail, 1 skipped.
- lint: 0 errors.
- depcruise, `astro check`, build: czyste.
- e2e Chromium na czterech projektach: 1395 passed, 0 failed.
- Break-check: `languageSwitchTarget` bez zapytania i `languageOfTag` z rozróżnianiem wielkości liter dają 3 czerwone testy; pliki przywrócone.
- 3.4 i 3.5 sprawdzone w przeglądarce (375 px):
  - „EN” ma 44 × 44 px, stoi obok rogu, z dala od Generuj, a stuknięcie przenosi na `/en/maze`;
  - stopka „How it works / Share feedback” i „All cards” są po angielsku, reszta po polsku.

Dryf względem planu: brak blokującego. Adaptacje są nieszkodliwe:

- czyste `languageOfTag` i `languageSwitchTarget` z testami;
- `<a>` z zapisem w try/catch;
- `title` w języku docelowym (F2 z fazy 1 zamknięte);
- `CatalogProfileCorner` dostaje przełącznik przez `ProfileCorner`.

Specy, które miały zostać bez zmian (`phone-layout.spec.ts`, `catalog.spec.ts`), nie były edytowane. Nic z faz 4–5 ani S-72 nie weszło.

## Findings

### F1 — Widoczny kod „PL” nie jest częścią nazwy dostępnej „Polski”

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/LanguageSwitch.tsx:38-41
- **Detail**: WCAG 2.5.3 (etykieta w nazwie). Osoba sterująca głosem, która mówi „kliknij PL”, może nie trafić, bo nazwa to „Polski”; „EN” i „English” pasują tylko jako przedrostek.
- **Fix**: Nazwa zaczyna się od kodu: `aria-label` „PL Polski” / „EN English” (dalej w języku docelowym, z `lang`); poprawić lokatory w `language.spec.ts`.
- **Decision**: FIXED (nazwa „EN English” / „PL Polski”, lokatory w `language.spec.ts`)

### F2 — Sonda migania w e2e zależy od czasu

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/language.spec.ts:137-171
- **Detail**: Asercja „alias nic nie namalował” zależy od tego, kiedy `/en/maze` przejmie stronę. Pod obciążeniem CI alias może zdążyć namalować i test padnie bez zmiany kodu. Może też przejść pusto, gdy obserwator nie zdąży przed wyładowaniem.
- **Fix**: Uruchomić test 20 razy na `chromium`. Jeśli stabilny, zostawić; jeśli nie, zdjąć asercję migania i zostawić to sprawdzenie ręczne.
- **Decision**: ACCEPTED (20 z 20 powtórzeń przechodzi na `chromium`, test zostaje)

### F3 — Wiersz rogu ma `items-center`, plan mówi `items-start`

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/ProfileCorner.tsx:330
- **Detail**: Przy myszy róg (ok. 32 px) stoi teraz ok. 6 px niżej niż przed zmianą, gdy jest przełącznik. Na dotyku oba mają 44 px, więc nic się nie zmienia.
- **Fix**: Zmienić na `items-start`, jak w planie: róg wraca dokładnie na dawne miejsce.
- **Decision**: FIXED (`items-start` w `ProfileCorner.tsx`)

### F4 — Nazwa głośnika idzie za językiem strony, a pomoc e2e ma ją po polsku

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architecture
- **Location**: tests/e2e/speech-mock.ts:34, plan.md Phase 4, glossary „Głośnik”
- **Detail**: Na `/en/sudoku` głośnik nazywa się „Read the instruction”, a `SPEAKER = "Przeczytaj polecenie"` jest wpisane na sztywno. Przypadek fazy 4 („na `/en/sudoku` głośnik jest i czyta pl-PL”) musi go szukać po angielskiej nazwie.
- **Fix**: Dopisać w fazie 4 planu, że e2e szuka głośnika po `t("en", "play.readInstruction")`. W fazie 5 dopisać w słowniku, że nazwa przycisku idzie za językiem strony, a głos za językiem polecenia.
- **Decision**: FIXED (kontrakt fazy 4 w planie; uwaga do słownika w follow-ups na fazę 5)

### F5 — Tekst planu i słownika: „rodzime nazwy” i „przycisk”

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: plan.md Phase 3, Changes Required 2 (Intent); glossary „Przełącznik języka”
- **Detail**: Intent mówi „dostępne języki w rodzimych nazwach”, a kontrakt i `decisions.md` mówią o jednym przycisku z kodem. Słownik mówi „przycisk”, a w kodzie to link.
- **Fix**: Poprawić zdanie Intent w planie teraz; „przycisk-link” w słowniku w fazie 5.
- **Decision**: FIXED (zdanie Intent w planie; „przycisk-link” w follow-ups na fazę 5)

### F6 — Drobne: tablet bez przypadków, Ctrl+klik zapisuje wybór, kopie pomocników

- **Severity**: OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: tests/e2e/language.spec.ts, src/components/LanguageSwitch.tsx:27-33, src/hooks/useLanguage.ts:9
- **Detail**:
  - `tablet-768` nie uruchamia żadnego przypadku `language.spec.ts`.
  - Ctrl/Cmd+klik otwiera nową kartę, ale zapisuje wybór, a bieżąca karta zostaje po polsku.
  - `boxOf`, `overlaps` i `LONG_NAME` są skopiowane z innych spec, jak w reszcie repo.
  - `useLanguage` rzuci na serwerze, gdyby wyspa przeszła z `client:only` na `client:load`; komentarz to opisuje.
- **Fix**: Bez zmian.
- **Decision**: ACCEPTED
