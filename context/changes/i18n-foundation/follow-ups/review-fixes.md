# Poprawki z przeglądów

## Z przeglądu fazy 1 (`reviews/impl-review-phase-1.md`)

- **F2, faza 3:** klucz `language.switchLabel` („Język” / „Language”) użyć jako `title` przycisku języka albo usunąć z obu słowników. Przełącznik to jeden przycisk „EN”/„PL” bez grupy.
- **F4, S-72:** z pierwszym prawdziwym tekstem z liczbą mnogą dodać test `t("pl", klucz, { count: 22 })` i `t("en", …)`, żeby sprawdzić `tagOf` (`en` → `en-GB`) przez `t()`.

## Z przeglądu fazy 2 (`reviews/impl-review-phase-2.md`)

- **F3, faza 3:** dopisane do planu (Changes Required 3 i e2e): `ProfileCorner` bierze język z `useLanguage()`, a link podsumowania profilu na `/en/` zaczyna się od `/en/`.
- **F6, faza 3:** w `language.spec.ts` i na telefonie sprawdzić, czy przed przeniesieniem z `/maze` na `/en/maze` nie miga polska strona. Jeśli miga, po `location.replace` ukryć `documentElement`.

## Z przeglądu fazy 3 (`reviews/impl-review-phase-3.md`)

- **F4, faza 4:** dopisane do kontraktu fazy 4: na `/en/…` e2e szuka głośnika po `t("en", "play.readInstruction")`.
- **F4, faza 5:** w słowniku, w wierszu „Głośnik”: nazwa dostępna przycisku idzie za językiem strony, a głos za językiem polecenia.
- **F5, faza 5:** w słowniku, w wierszu „Przełącznik języka”: to przycisk-link (`<a>`), a nazwa dostępna zaczyna się od kodu („EN English”).

## Z przeglądu fazy 4 (`reviews/impl-review-phase-4.md`)

- **F1, faza 5:** kolejność głosu zapisać w słowniku („Głośnik”) i w BL PRD: urządzenie, potem region tagu (en-GB przed innymi en-*), potem kobiecy, potem pierwszy z listy.
- **F2, faza 5:** dopisane do planu: `test-plan.md` (ryzyko 25), `roadmap.md`, wiersze `prd.md`, linia głośnika w liście wydania (`/en/sudoku`); sprawdzenie 5.1 rozszerzone.
- **F4, S-72:** `speech-mock.ts` rozpoznaje głośnik tylko po polskiej nazwie (`TOOL_SELECTOR`, `expectSpeakerClear`). Przed specami układu na `/en/` dodać `data-speaker` w `PlaySpeakButton` i selektor po nim.
- **F6, S-72:** `language: "pl"` stoi obok polskiej stałej w 10 komponentach `*Play.tsx`. Przy tłumaczeniu poleceń jedno źródło `{ text, language }`. Przy okazji: `?? language` w `pickVoice` nigdy nie działa i powtarza `tagOf` z `t.ts`; tag „en-Latn-GB” przegrałby z „en-GB”.
