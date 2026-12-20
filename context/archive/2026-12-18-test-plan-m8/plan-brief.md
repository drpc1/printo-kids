# Test plan po M-8 (S-60) — Plan Brief

> Full plan: `context/changes/test-plan-m8/plan.md`
> Research: `context/changes/test-plan-m8/research.md`

## What & Why

Zaktualizować `context/foundation/test-plan.md` do stanu po M-8, czyli opisać grę na ekranie dziesięciu kart, jej testy i zakresy Strykera. S-60 to ostatni slice kamienia; dokument ma opisywać to, co zbudowały i sprawdziły poprzednie slice'y.

## Starting Point

Plik stoi na stanie z 2026-11-28 (po M-7). Gra na ekranie ma w nim tylko trzy wiersze §5a i akapit, który zapowiada, że resztę dopisze S-60. Tabela §2 ma ponadto wadę z M-7: pięć wierszy faz (12–16) stoi w tabeli ryzyk zamiast w §3.

## Desired End State

Otwierając plik, widać ryzyka 1–24 (22–24 dla gry na ekranie), fazy 1–17 w §3, aktualne liczby testów, akapit „Karty na ekranie” ze znanymi granicami, wiersze wszystkich dziesięciu zakresów `on-screen-*` w §5a oraz wzorzec w §6 i granice w §7. Roadmapa ma S-60 `done`.

## Key Decisions Made

| Decision           | Choice                                                                     | Why (1 sentence)                                                  | Source   |
| ------------------ | -------------------------------------------------------------------------- | ----------------------------------------------------------------- | -------- |
| Metoda             | Bezpośrednia edycja, bez `/10x-test-plan`, trzy fazy                       | Tak zrobiono M-6 i M-7, struktura §1–§7 się nie zmienia.          | Research |
| Ryzyka M-8         | Trzy: 22 dotyk i układ, 23 sprawdzenie i brak zapisu, 24 mechaniki wejścia | Grupowanie po rodzaju awarii i warstwie testu zamiast po karcie.  | Plan     |
| Wiersze 12–16 w §2 | Przenieść do §3 jako fazy 12–16 w tej zmianie                              | Ten sam plik, a błąd pochodzi z M-7 i weryfikacja go nie wykryła. | Plan     |
| Luki w testach     | Opisać jako znane granice w §5 i §7, bez nowych testów                     | Zakres S-60 to dokument; M-7 też wykluczył nowe testy.            | Plan     |
| Kodowanie w §5a    | Osobna faza 3, po merge #654 i S-71 `done`                                 | Liczby mają pochodzić z pliku wyników po merge, nie z opisu PR.   | Plan     |
| Liczba testów      | Z ostatniego `npm test` w fazie 2                                          | Liczby z innej sesji nie są dowodem w tym dokumencie.             | Research |

## Scope

**In scope:** `context/foundation/test-plan.md` (§2, §3, §4–§7, frontmatter), `context/foundation/roadmap.md` (tylko S-60), przegląd `/10x-impl-review`.

**Out of scope:** kod, PRD, skrypty, nowe testy i przebiegi Strykera, zamykanie issue #621 i #625, ingerencja w PR #654, wygląd gry na ekranie i wydruku.

## Architecture / Approach

Edycja jednego dokumentu według wzoru M-7: każda liczba i nazwa ma źródło w kodzie, teście albo archiwum. Scenariusze ryzyk opisują zachowanie, ścieżki testów trafiają do Risk Response Guidance i §5. Nowa kontrola kształtu tabel (numeracja i liczba kolumn) pilnuje błędu, którego M-7 nie wykryło.

## Phases at a Glance

| Phase                             | What it delivers                                              | Key risk                                 |
| --------------------------------- | ------------------------------------------------------------- | ---------------------------------------- |
| 1. §2 i §3                        | Naprawione tabele, ryzyka 22–24, faza 17                      | Źle przeniesiona treść wierszy 12–16     |
| 2. §4–§7 i frontmatter            | Liczby, akapit „Karty na ekranie”, sześć wierszy S-59, §6, §7 | Liczba testów rozjeżdża się z `npm test` |
| 3. Kodowanie, roadmapa i przegląd | Wiersz `on-screen-coding`, S-60 `done`, impl-review           | Faza stoi, jeśli #654 długo nie wejdzie  |

**Prerequisites:** fazy 1–2 nie mają; faza 3 wymaga zmergowanego #654 i S-71 `done`.
**Estimated effort:** ~2–3 sesje w trzech fazach.

## Open Risks & Assumptions

- #654 miał `e2e` w toku i `mergeStateStatus` BLOCKED w chwili badania; jego liczby (85,39% → 89,09%, 486 mutantów) pochodzą z opisu PR.
- Sześć wierszy S-59 nie ma łącznej liczby mutantów w źródle; kolumna „Mutanty” dostanie sumę ubitych i ocalałych albo „—”.
- Nie sprawdzono w pełni testów `playInProgress` w pięciu kartach ani kryteriów US-44, US-47, US-49.

## Success Criteria (Summary)

- Tabele §2 (1–24, pięć kolumn) i §3 (1–17, siedem kolumn) przechodzą kontrolę numeracji i kształtu.
- Liczby w §4–§5a zgadzają się z `CARD_KINDS`, `npm test` i plikami wyników Strykera.
- `/10x-impl-review` kończy się werdyktem APPROVED, a S-60 jest `done` w roadmapie.
