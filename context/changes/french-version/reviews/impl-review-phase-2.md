<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja francuska (S-76, GitHub 704), faza 2

- **Plan**: context/changes/french-version/plan.md
- **Scope**: Phase 2 of 6
- **Reviewed phases**: 2
- **Date**: 2026-12-26 (punkty 1 i 2), 2026-12-27 (punkt 3)
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 2 observations

Przegląd bez subagentów, w tej samej sesji co kod. Punkty 1 i 2 weszły w PR 760. Punkt 3 („Départ” w kółku startu) czekał na funkcję `startTextSize` ze wspólnej fazy 2 S-74 i S-75 (PR 763) i ma osobny PR.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Sprawdzone: punkty 1 i 2

- `breakSentence` i `instructionLines` dzielą tylko po zwykłej spacji. Po przywróceniu `\s+` oba nowe testy są czerwone.
- Klucz `bar.choiceLabel` jest w polskim, angielskim i niemieckim z wartością „{label}:”, więc widoczny tekst przycisków się nie zmienia.
- Wyszukanie dwukropka dopisywanego do przetłumaczonego tekstu w `src/components`, `src/layouts` i `src/pages`: były cztery miejsca, wszystkie na przyciskach paska, i nie ma już żadnego. Zostają dwukropki godzin na zegarze cyfrowym, które nie są tekstem z tłumaczenia.
- `barButton` w `english-cards.spec.ts` bierze znak po nazwie ze słownika i zamienia U+00A0 na zwykłą spację.
- Zakres zmian zgadza się z planem, bez dodatków.
- Bramki: `npm test` 0 błędów, `npm run lint`, `npm run depcruise`, `npx astro check` i `npm run build` bez błędów, `npm run thumbnails` niczego nie zmienia.
- E2E na projektach CI (strony kart, pasek, ustawienia, Kodowanie, okna): 181 zaliczonych, 2 błędy w `card-settings.spec.ts` przy komputerze obciążonym w 100% (strona nie pojawiła się w 5 s). Powtórka tej grupy testów, po dwa razy w Chromium: 30 z 30 zaliczonych.

## Sprawdzone: punkt 3

- `startTextSize` liczy 0,55 wielkości czcionki na literę (`CODING_SHEET.startLetterWidthRatio`). Dymek i linia bez postaci zostają przy 0,52. Kartka i gra biorą rozmiar z tej samej funkcji.
- „Start” ma pełny rozmiar na każdym poziomie i w grze, więc polski, angielski i niemiecki się nie zmieniają. „Départ”, „Inicio” i „Início” mają 89–93%.
- Próg testu to 85%, a słowo siedmioliterowe dalej go nie przechodzi. Test z prawdziwą szerokością „Départ” (3,24) jest czerwony przy 0,52.
- `measure.mts` używa teraz `startTextSize` zamiast własnej kopii wzoru. Wynik pomiaru się nie zmienił.
- Zakres zmian w `src`: trzy pliki Kodowania, bez dodatków.
- Bramki: `npm test` 3178 zaliczonych i 0 błędów, `npm run lint`, `npm run depcruise`, `npx astro check` i `npm run build` bez błędów, `npm run thumbnails` niczego nie zmienia (hiszpańskiego i portugalskiego nie ma jeszcze w rejestrze).
- E2E Kodowania na projektach CI: 97 zaliczonych, 0 błędów, 87 pominiętych (testy tylko dla telefonu albo tylko dla komputera).

## Findings

### F1 — `barButton` w `card-settings.spec.ts` ma dwukropek na stałe

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: tests/e2e/card-settings.spec.ts:146
- **Detail**: Ten test chodzi tylko po polskich stronach, więc znak jest poprawny. Plan wymienia tylko `english-cards.spec.ts`.
- **Fix**: Nic nie zmieniać, dopóki test jest tylko polski.
- **Decision**: ACCEPTED

### F2 — Faza jest zrobiona częściowo

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: plan.md, Progress 2.1–2.5
- **Detail**: Punkty Progress obejmują też kółko startu, więc zostają nieodhaczone.
- **Fix**: Odhaczyć po zrobieniu punktu 3.
- **Decision**: FIXED (2.1–2.4 odhaczone 2026-12-27; ręczne 2.5 potwierdzone 2026-12-27)
