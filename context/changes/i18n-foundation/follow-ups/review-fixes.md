# Poprawki z przeglądów

## Z przeglądu fazy 1 (`reviews/impl-review-phase-1.md`)

- **F2, faza 3:** klucz `language.switchLabel` („Język” / „Language”) użyć jako `title` przycisku języka albo usunąć z obu słowników. Przełącznik to jeden przycisk „EN”/„PL” bez grupy.
- **F4, S-72:** z pierwszym prawdziwym tekstem z liczbą mnogą dodać test `t("pl", klucz, { count: 22 })` i `t("en", …)`, żeby sprawdzić `tagOf` (`en` → `en-GB`) przez `t()`.

## Z przeglądu fazy 2 (`reviews/impl-review-phase-2.md`)

- **F3, faza 3:** dopisane do planu (Changes Required 3 i e2e): `ProfileCorner` bierze język z `useLanguage()`, a link podsumowania profilu na `/en/` zaczyna się od `/en/`.
- **F6, faza 3:** w `language.spec.ts` i na telefonie sprawdzić, czy przed przeniesieniem z `/maze` na `/en/maze` nie miga polska strona. Jeśli miga, po `location.replace` ukryć `documentElement`.
