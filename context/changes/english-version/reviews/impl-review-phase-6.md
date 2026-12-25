<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: English version (S-72)

- **Plan**: context/changes/english-version/plan.md
- **Scope**: Phase 6 of 7
- **Reviewed phases**: 6
- **Date**: 2026-12-25
- **Verdict**: APPROVED
- **Findings**: 0 critical, 2 warnings, 3 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | WARNING |

Przegląd zrobiony w tej samej sesji co kod, bez osobnych recenzentów.

## Odstępstwa od planu (bez wpływu na zakres)

- Kształty mają jeden zestaw kluczy `shape.<id>`, ale po polsku sudoku pisze je małą literą („koło”), a Sekwencje dużą („Koło”). Słownik ma małą literę, a Sekwencje podnoszą pierwszą, więc obie karty mają te same polskie nazwy co przed zmianą.
- Klucze zdań ekranowych używają id kart, jak `sheet.*` (`speech.pieniadze.instruction`, a nie `speech.money.instruction` z przykładu w planie).
- Tekst i język głośnika składa jedna funkcja `instructionSpeech` (`src/lib/play/instruction-speech.ts`), więc widok nie może ich rozdzielić.
- Poza listą plików: `src/hooks/useInstructionSpeech.ts` (komentarz), wiersz „Zdanie ekranowe” w `context/domain/glossary.md` (nowa nazwa pola) i dwa archiwalne skrypty `.mts`, które sprawdza `astro check`.

## Findings

### F1 — Angielski głośnik nie był sprawdzony na prawdziwym telefonie

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Success Criteria
- **Location**: src/lib/play/speech-voice.ts (`GENDER_NAMES`)
- **Detail**: E2E używa zastępczej syntezy mowy. Nazwy głosów na iPhonie i Androidzie są znane z dokumentacji i list, nie z pomiaru. Nierozpoznana nazwa nie zabiera głośnika, najwyżej wybierze inny brytyjski głos.
- **Fix**: Kroki 6.4 i 6.5. Gdyby wybrał się męski głos mimo kobiecego, dopisać jego nazwę do listy.
- **Decision**: PENDING (kroki ręczne użytkowniczki)

### F2 — Test „en-Latn-GB” przechodził na zepsutym kodzie

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/play/speech-voice.test.ts
- **Detail**: Po rozszerzeniu listy imion „Alex” jest męski, więc brytyjski głos wygrywał płcią, a nie regionem.
- **Fix**: Porównanie z kobiecym głosem en-US („Samantha”).
- **Decision**: FIXED

### F3 — Dokumenty mówią jeszcze, że głośnik na `/en/` czyta po polsku

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: AGENTS.md (głośnik), .github/PULL_REQUEST_TEMPLATE/release.md, context/domain/glossary.md („Język polecenia”)
- **Detail**: Plan zmienia te zdania w fazie 7. Do tego czasu lista wydania każe sprawdzić na stagingu polskie polecenie na `/en/sudoku`, a czyta się angielskie.
- **Fix**: Faza 7, punkt 5.
- **Decision**: SKIPPED (zostaje w fazie 7)

### F4 — Angielskie nazwy dostępne do przeglądu tłumaczenia

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/i18n/messages/en/play.ts
- **Detail**: Gumka to „Rubber” (brytyjskie, w USA „eraser”), pole to „Box”, a pole sudoku „given”. Nowe zdania głośnika też są tłumaczeniem Claude'a.
- **Fix**: Użytkowniczka sprawdza je w `translation-review.md` w fazie 7.
- **Decision**: SKIPPED (przegląd w fazie 7)

### F5 — „Finish” na planszy Labiryntu liczbowego wystaje poza kratkę

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: src/components/NumberMazePlayBoard.tsx
- **Detail**: Podpis jest szerszy od ostatniej kratki i na telefonie 360 px kończy się tuż za ramką planszy, ale w oknie. E2E sprawdza to na Poziomie 1, a na wyższych poziomach kratki i podpis są mniejsze.
- **Fix**: Zostawić.
- **Decision**: SKIPPED

## Sprawdzenia

- `npm test`: 2946 przeszło, 0 błędów, 1 pominięty.
- `npx astro check`: 0 błędów; `npm run lint`: 0 błędów; `npm run depcruise`: czysto; `npm run build`: przechodzi; smoke na `npm run preview`: zielony.
- E2E na `chromium`, `phone-360`, `pixel-7`, `tablet-768` (specy gry i ich układu, głośnik, angielskie, `phone-layout`, `how-it-works`, `language`): 518 przeszło, 733 pominięte (specy tylko dla jednego projektu), 1 padł. Padł nowy `english-play.spec.ts` na `/en/sudoku`: test stukał w symbol, który wylosowana plansza miała już w komplecie. Test bierze teraz aktywny symbol; powtórka `english-play` i `play-speaker` jest zielona, a testy sudoku przeszły jeszcze 10 razy na losowych planszach.
- Polskie teksty porównane ze starym kodem: każdy usunięty napis jest w słowniku co do znaku, a nazwy składane z szablonu sprawdzają polskie e2e.

Świadome zepsucie kodu (każdy test zrobił się czerwony, kod przywrócony): lista imion głosów, region w „en-Latn-GB” (po poprawce F2), język głośnika na stałe „pl”, cyfra w angielskim zdaniu, zdanie z kartki zamiast ekranowego, „Meta” i „Gotowe” wpisane na stałe w widoku.

Kryteria ręczne 6.4 i 6.5 czekają na telefon użytkowniczki.
