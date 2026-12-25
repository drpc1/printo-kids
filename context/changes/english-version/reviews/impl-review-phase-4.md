<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: English version (S-72)

- **Plan**: context/changes/english-version/plan.md
- **Scope**: Phase 4 of 7
- **Reviewed phases**: 4
- **Date**: 2026-12-25
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 4 observations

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

- Zamiast `allPlainInstructions(language)` jest `allInstructions(language)`: jedna lista z tekstem dymka i linią bez postaci, dla obu testów.
- Nazwa przypadku testu to `<język> <karta> <poziom/tryb>`, a postać jest w komunikacie błędu. Osobny test na każdą z 40 szerokości dałby ok. 2700 testów.
- Słowo pory dnia i „Start” w widoku gry (Zegar, Kodowanie) są już w języku strony, bo widok gry rysuje je tymi samymi częściami co kartka.
- `size-order/layout.test.ts` stracił własny test polecenia: ten sam przypadek sprawdza teraz wspólny test dymka i linii.

## Findings

### F1 — Najciaśniejsze teksty sprawdzone tylko szacunkiem i w Chrome na Windows

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Success Criteria
- **Location**: src/lib/sheet/speech.ts (`bubbleLines`)
- **Detail**: Jedno zdanie, które się mieści, nie ma wymaganego zapasu: „Follow the numbers 1, 2, 3… from start to finish.” przy Krabie ma 0,9 mm. To przyjęta zasada z `decisions.md`, ale czcionka iPhone'a może być szersza.
- **Fix**: Wydruk z punktu 4.7 (Labirynt liczbowy z Krabem, Kodowanie Zapisz i polskie sudoku z własnym obrazkiem) w Safari, Chrome iOS i Brave iOS. Gdyby tekst dotykał ramki, dać zapas 3 mm także jednemu zdaniu.
- **Decision**: PENDING (wydruk użytkowniczki, 4.7)

### F2 — Archiwalne skrypty podglądu zmieniają się razem z kodem

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Scope Discipline
- **Location**: context/archive/*/preview.mts, mockup.mts (9 plików)
- **Detail**: `astro check` sprawdza też `context/`, więc zmiana nazw pól wymusiła poprawki w dziewięciu archiwalnych skryptach. Tak samo było w fazie 2.
- **Fix**: Dodać `context/archive` do `exclude` w `tsconfig.json`, osobną małą zmianą.
- **Decision**: ACCEPTED (2026-12-25). Zostaje bez zmian, `tsconfig.json` też.

### F3 — `buildThumbnails` to jedna funkcja na ponad 1000 linii

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: scripts/build-thumbnails.mjs
- **Detail**: Skrypt już wcześniej był jednym ciągiem kodu. Teraz ten ciąg jest w funkcji wołanej raz na język, więc diff jest duży, choć prawie cały to wcięcia (`git diff -w`).
- **Fix**: Zostawić. Podział na funkcję na kartę dopiero przy kolejnej zmianie tego skryptu.
- **Decision**: ACCEPTED (2026-12-25). Podział dopiero przy kolejnej większej zmianie skryptu.

### F4 — Widok gry jest na razie mieszany językowo

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/components/NumberMazePlayBoard.tsx, `*Play.tsx`
- **Detail**: Na `/en/…` głośnik czyta po polsku, a „Meta” na planszy „Labiryntu liczbowego” jest po polsku. Tak planuje faza 6; angielski nie jest na produkcji.
- **Fix**: Faza 6.
- **Decision**: FIXED w fazie 6 (7da9de3e). Widok gry i głośnik są po angielsku.

### F5 — Zaległe opisy „Start”/„Meta” w komentarzach

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/lib/number-maze/sheet.ts, src/lib/number-maze/layout.ts
- **Detail**: Komentarze nazywają podpisy polskimi słowami, choć tekst zależy od języka. Kod jest poprawny.
- **Fix**: Zostawić; polski jest źródłem kluczy, więc nazwa jest zrozumiała.
- **Decision**: ACCEPTED (2026-12-25). Komentarze zostają.

## Sprawdzenia

- `npm test`: 2898 przeszło, 0 błędów, 1 pominięty.
- `npx astro check`: 0 błędów; `npm run lint`: 0 błędów po poprawce jednego; `npm run depcruise`: czysto; `npm run build`: przechodzi.
- `npm run thumbnails`: polskie pliki bajt w bajt takie jak przed zmianą, tylko w `public/thumbnails/pl/`.
- E2E na `chromium`, `phone-360`, `pixel-7`, `tablet-768`: 1430 przeszło, 1137 pominiętych (specy tylko dla jednego projektu), 5 padło na `pixel-7` w chwili uśpienia komputera (`ERR_NETWORK_CHANGED` i przekroczony czas). Powtórka tych plików na świeżym buildzie: 97 przeszło, 0 błędów.
- Smoke na `npm run preview`: zielony.
- Podgląd druku w Chrome: 8 kartek z Krabem i 8 bez postaci (pl i en), wszystkie na jednej stronie i w marginesach.

Świadome zepsucie kodu (każdy test zrobił się czerwony, kod przywrócony): dymek bez zmniejszania linii, za długi tekst angielski, podpis labiryntu zawsze na środku, polska miniatura w zestawie angielskim, za szerokie „Use:”.

Kryteria ręczne 4.6–4.8 czekają na wydruk użytkowniczki.
