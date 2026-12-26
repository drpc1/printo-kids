<!-- PLAN-REVIEW-REPORT -->

# Plan Review: Wersja niemiecka (S-73)

- **Plan**: `context/changes/german-version/plan.md`
- **Mode**: Deep, bez subagenta (sprawdzenie w kodzie zrobione w tej samej sesji, na c25e1939)
- **Date**: 2026-12-26
- **Verdict**: SOUND po poprawkach (przed nimi REVISE)
- **Findings**: 0 critical, 6 warnings, 3 observations

Przegląd robił ten sam agent, który pisał plan. Nie zastępuje decyzji użytkowniczki ani osoby znającej niemiecki.

## Verdicts

| Dimension             | Verdict przed | Po poprawkach |
| --------------------- | ------------- | ------------- |
| End-State Alignment   | PASS          | PASS          |
| Lean Execution        | PASS          | PASS          |
| Architectural Fitness | WARNING       | PASS          |
| Blind Spots           | WARNING       | PASS          |
| Plan Completeness     | WARNING       | PASS          |

## Grounding

- Ścieżki: istniejące pliki, które plan zmienia, są w repo. Brakuje tylko tych, które powstaną ✓
- Symbole: `languageSwitchTarget`, `DEFAULT_CURRENCY`, `GENDER_NAMES`, `isTwoLines`, `DIALOG_ROW_CLASS`, `LANGUAGES` ✓
- Progress: każde kryterium ma jeden wiersz, w fazach nie ma pól wyboru ✓
- `plan-brief.md` nie istnieje celowo (sekcja „Założenia” w planie).

## Findings

### F1 — Lista języków zrobiłaby cykl importów

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architectural Fitness
- **Location**: Phase 1, punkt 2
- **Detail**: Plan każe użyć wierszy „jak lista postaci”, czyli `DIALOG_ROW_CLASS` z `src/components/ProfileCorner.tsx:41`. Ten plik importuje `LanguageSwitch`. Powstałby cykl (reguła `no-circular`, ostrzeżenie), a „Jak to działa” ładowałoby cały róg profilu. Do tego przycisk zamknięcia okna ma domyślnie polską nazwę.
- **Fix**: Przenieść stałą do osobnego modułu i podać `closeLabel` w języku strony.
- **Decision**: FIXED

### F2 — Skrypt arkusza pisze do folderu, który trafi do archiwum

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Phase 1, punkt 4 i kryterium 1.5
- **Detail**: `scripts/translation-review.mjs:21-24` ma na stałe `context/changes/english-version/`. Faza 1 rusza po zamknięciu S-72, więc folder będzie już w archiwum i kryterium 1.5 nie dałoby się wykonać.
- **Fix**: Ścieżka wyniku jako parametr, a porównanie przez plik tymczasowy.
- **Decision**: FIXED

### F3 — Kryterium fazy 2 przeczyło jej treści

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Phase 2, kryteria ręczne
- **Detail**: Treść pozwala iść dalej ze statusem „do sprawdzenia”, a kryterium wymagało osoby sprawdzającej. Faza nie dałaby się zamknąć.
- **Fix**: Kryterium przyjmuje także zapisany status „do sprawdzenia”. Faza 5 dalej wymaga osoby.
- **Decision**: FIXED

### F4 — Plan znał górny limit długości, a nie znał dolnego

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Blind Spots
- **Location**: Phase 2, punkt 1
- **Detail**: Dyktando i Kodowanie w Zapisz muszą mieć bez postaci dwie linie (`src/lib/plain-instruction-cards.test.ts:19`). Skrócenie polecenia do 54 znaków da jedną linię i czerwony test dopiero w fazie 3.
- **Fix**: Pomiar w fazie 2 sprawdza liczbę linii w obie strony.
- **Decision**: FIXED

### F5 — Nazwy kart wybierane bez sprawdzenia szerokości

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Blind Spots
- **Location**: Phase 2, punkt 1
- **Detail**: Użytkowniczka wybiera tytuły w fazie 2, a na 360 px widać je dopiero w fazie 3. Kolumna ma 148 px i nie dzieli wyrazów, więc długie złożenie wystanie po decyzji. Plan nie mówił, co wtedy zrobić.
- **Fix**: Zmierzyć tytuły i umiejętności w przeglądarce już w fazie 2; za długie słowo zastępuje krótsza nazwa.
  - Strength: Decyzja zapada raz, na nazwach, które się mieszczą.
  - Tradeoff: Mniejszy wybór nazw.
  - Confidence: HIGH — w `src` nie ma dziś dzielenia wyrazów.
  - Blind spot: Szerokość czcionki na iPhonie i Androidzie sprawdza dopiero faza 3.
- **Decision**: FIXED

### F6 — E2E „z parametrem języka” ma angielskie nazwy w kodzie

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Phase 1, punkt 4
- **Detail**: `english-cards.spec.ts` i `english-print.spec.ts` klikają „Generate”, „Size:”, „Print” i „New card” wpisane na stałe. Sama tabela języków nie wystarczy.
- **Fix**: Nazwy przycisków i okien z `t()`.
- **Decision**: FIXED

### F7 — Nie było wiadomo, co robi bieżący język na liście

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Phase 1, punkt 2
- **Detail**: Rodzic z zapamiętanym innym językiem, który wszedł na `/pl/…` z linku, musi móc wrócić do polskiego na stałe.
- **Fix**: Bieżący język też jest linkiem i zapisuje wybór.
- **Decision**: FIXED

### F8 — Zależności od S-74, S-75, S-78 i S-79

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Architectural Fitness
- **Location**: Critical Implementation Details, lista do ponownego sprawdzenia
- **Detail**: Plany hiszpański i portugalski czekają na fazę 1, a ich fazy 3 zmieniają te same pliki. S-78 dokłada klucze i drugi tryb zegara w grze, S-79 siedemnastą kartę, a wspólna faza 2 S-74 i S-75 piąty klucz pory dnia.
- **Fix**: Zakaz równoległych faz 3 i trzy pozycje na liście do sprawdzenia.
- **Decision**: FIXED

### F9 — Fakty nieaktualne po PR 739

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Overview, lista do ponownego sprawdzenia, `research.md` punkt 4
- **Detail**: Poprawki angielskiego są zmergowane, a słownik domeny podzielony na części. Pomiar na nowo: nonogram ma 5 znaków zapasu (było 4), „Od najmniejszego” 7 (było 8), Kodowanie Poziom 4 10 (było 15). Tekstów jest dalej 411.
- **Fix**: Przeliczona tabela, krótsza lista, nowa ścieżka słownika.
- **Decision**: FIXED
