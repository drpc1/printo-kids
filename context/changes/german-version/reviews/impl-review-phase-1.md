<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja niemiecka (S-73), faza 1

- **Plan**: context/changes/german-version/plan.md
- **Scope**: Phase 1 of 6
- **Reviewed phases**: 1
- **Date**: 2026-12-26
- **Verdict**: APPROVED
- **Findings**: 0 critical, 3 warnings, 4 observations

Przegląd zrobiony w tej samej sesji co kod, bez osobnych recenzentów. Kroki ręczne 1.6 i 1.7 czekają na użytkowniczkę.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | WARNING |

## Doprecyzowania planu

- `english-cards.spec.ts` i `english-print.spec.ts` zostają pod swoimi nazwami, a języki biorą z nowego `tests/e2e/translations.ts` (język i jego lista obcych słów). `play-speaker.spec.ts` korzysta z tej samej tabeli i z głosów `PAGE_VOICE`.
- Stała `DIALOG_ROW_CLASS` leży w `src/components/dialog-row.ts`.
- Arkusz bierze `--language` (domyślnie `en`) i `--out`. Bez `--out` pisze do folderu zmiany języka, a gdy folderu nie ma, kończy się błędem z podpowiedzią.
- Próba na kopii repo ze sztucznym językiem `de`: ze sprawdzonych testów czerwony był tylko ten z dokładną listą rejestru, czyli dane do dopisania.

## Findings

### F1 — Fokus po otwarciu listy był na „Zamknij”

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/LanguageSwitch.tsx
- **Detail**: Okno Radix pomija linki przy pierwszym fokusie. Klawiatura i czytnik ekranu zaczynały od przycisku zamknięcia, a nie od listy.
- **Fix**: `onOpenAutoFocus` ustawia fokus na bieżącym języku; pilnuje tego test w `language.spec.ts`.
- **Decision**: FIXED

### F7 — Test „Wstecz” niczego nie pilnował

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/language.spec.ts
- **Detail**: Przeszedł także na kodzie, który nie zamyka listy przed wyjściem, bo przeglądarka Playwrighta nie przechowuje strony dla „Wstecz”.
- **Fix**: Test zostaje na stronie po kliknięciu linku i sprawdza, że lista jest zamknięta. Na popsutym kodzie jest czerwony.
- **Decision**: FIXED

### F2 — PRD i słownik domeny opisują jeszcze stary przełącznik

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: context/foundation/prd.md („Wersje językowe”), context/domain/glossary/wersje-jezykowe.md
- **Detail**: Oba mówią o linku z kodem drugiego języka, a słownik wymienia usuniętą funkcję `languageSwitchTarget`. Plan przewiduje te dokumenty dopiero w fazie 6, a S-74 i S-75 ruszą wcześniej.
- **Fix**: Zmienić je w fazie 6 albo wcześniej osobnym PR z samymi dokumentami.
- **Decision**: ACCEPTED (zakres fazy 1 to pliki z planu; zgłoszone w raporcie)

### F3 — Wybór bieżącego języka nie przeładowuje strony

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/LanguageSwitch.tsx
- **Detail**: Plan mówi, że bieżący język jest linkiem i zapisuje wybór. Zwykły link przeładowałby stronę i zgubił wygenerowaną kartę, więc stuknięcie zapisuje wybór i tylko zamyka okno.
- **Fix**: Zostaje; test sprawdza, że karta jest ta sama.
- **Decision**: ACCEPTED

### F4 — „Jak to działa” ładuje teraz kod okna

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/pages/how-it-works.astro
- **Detail**: Strona nie ma innych okien, więc plik przełącznika z oknem (25,7 kB gzip) jest tam nowym kosztem. Katalog i strony kart miały okna już wcześniej.
- **Fix**: Zostaje; wynika z decyzji o oknie z listą.
- **Decision**: ACCEPTED

### F5 — Arkusz angielski nie miał nowego tekstu

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: context/changes/english-version/translation-review.md
- **Detail**: Faza dodaje nazwę przełącznika (`language.switchName`), a użytkowniczka jeszcze przegląda ten arkusz.
- **Fix**: Zbudować arkusz od nowa (jeden nowy wiersz i liczby).
- **Decision**: FIXED

### F6 — Gra po angielsku ma dalej własną tabelę zdań

- **Severity**: 💬 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Plan Adherence
- **Location**: tests/e2e/english-play.spec.ts
- **Detail**: Umowa fazy 1 wymienia przejście 16 kart i druk, więc nazwy pól i zdania dziesięciu gier zostały wpisane po angielsku. Faza 4 chce tego samego dla niemieckiego.
- **Fix**: W fazie 4 wydzielić z tego pliku część wspólną (głośnik i wyjście z gry) i wziąć zdania z `t()`; dokładne angielskie nazwy zostawić jako osobny test.
- **Decision**: ACCEPTED (faza 4)
