<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Wersja francuska (S-76, GitHub 704)

- **Plan**: context/changes/french-version/plan.md
- **Scope**: Phase 3 of 6
- **Reviewed phases**: 3
- **Date**: 2026-12-28
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 4 observations

Przegląd bez subagentów, przez sesję, która pisała fazę.

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Zgodność z planem

| Punkt planu       | Stan                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1. Słowniki       | jest; dopisane teksty „Policz” i `page.cardDescription`, których plan nie zna                                            |
| 2. Typografia     | jest, `src/i18n/french-typography.test.ts`; czerwony po zamianie U+00A0 na zwykłą spację w `sheet.sekwencje.instruction` |
| 3. Rejestr        | jest, na końcu listy, `inProduction: false`; doszło pole `countryShort`                                                  |
| 4. Waluta         | jest, `eur`                                                                                                              |
| 5. Głos           | jest, reguła wyboru bez zmian, wszystkie nazwy z planu w teście; pytanie 5 według rekomendacji                           |
| 6. Miniatury      | 17 plików w `public/thumbnails/fr/`; pozostałe języki bez zmian po `npm run thumbnails`                                  |
| 7. Rozmiar paczki | `/maze` 157 011 → 157 042 B gzip (+31 B, 0,02%); `/how-it-works` 95 976 → 96 002 (+26 B); `paths.*.js` 816 → 842 (+26 B) |

Próg 5% z planu powstał, gdy każda wyspa ładowała słowniki wszystkich języków. Dziś słownik strony jest w jej HTML, więc kolejny język dokłada do skryptów tylko wpis w rejestrze, walutę i nazwy głosów. Próg nie jest już miarą kosztu słownika.

## Findings

### F1 — Cztery polecenia stoją w dwóch liniach

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/plain-instruction-cards.test.ts
- **Detail**: Plan zakłada jedną linię poza sudoku, dyktandem i Kodowaniem Zapisz. Od GitHub 761 kartka liczy litery szerzej i dzieli dłuższe polecenia. „Kto ma więcej” ma dwie linie tylko po francusku. Obejrzane w przeglądarce w widoku druku: „Kto ma więcej”, „Od najmniejszego” i nonogram mieszczą się i nie dotykają zadania. Kartki Kodowania nie obejrzałem; pilnuje jej test układu.
- **Fix**: Wpis `TWO_LINES.fr` i akapit w `decisions.md`.
- **Decision**: FIXED

### F2 — Kwoty z dwukropkiem zamiast „de”

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/i18n/messages/fr/levels.ts (`money.coin.*`, `money.note.*`)
- **Detail**: Reguła 6 z `decisions.md` zakazuje parametru po „de”, więc jest „pièces : 1 et 2 €”. Przed liczbą elizji nie ma, więc „pièces de 1 et 2 €” też byłoby poprawne i brzmi naturalniej.
- **Fix**: Zapytać osobę z Francji w fazie 5; dopisane do listy pytań w `decisions.md`.
- **Decision**: FIXED

### F3 — Teksty „Policz” bez decyzji użytkowniczki

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/changes/french-version/decisions.md, „Karta „Policz” (S-79)”
- **Detail**: Karta doszła po fazie 1. Nazwa „Compter les images”, opis i polecenia to propozycja agenta.
- **Fix**: Zostają ze statusem „do sprawdzenia”.
- **Decision**: ACCEPTED

### F4 — Francuskich gier e2e jeszcze nie ma

- **Severity**: 👁 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/
- **Detail**: Specyfikacje z tabelą języków nie mają jeszcze francuskiego. Plan przewiduje to w fazie 4; faza 3 wymaga tylko istniejących e2e.
- **Fix**: Faza 4.
- **Decision**: ACCEPTED

## Success Criteria

- `npm test`: 3707 z 3708 przeszło, 1 pominięty (test pomijany też przed fazą), 0 czerwonych
- `npx astro check`: 0 błędów; `npm run lint`, `npm run depcruise`, `npm run build`: zielone
- e2e na projektach CI: 3640 testów, 1903 przeszły, 1737 pominiętych (warunki projektu), 0 czerwonych
- Ręczne 3.6–3.8: potwierdzone przez użytkowniczkę 2026-12-28
