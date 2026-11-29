# Frame Brief: Postaci wydarzeń specjalnych

## Reported Observation

Katalog postaci (24 po #512) nie ma postaci wydarzeń; rysunki piętnastu leżą w `context/ideas/postacie/` (zajączek i kurczaczek mają już webp w `public/characters/`).

## Initial Framing (preserved)

- **Stated approach**: ten sam mechanizm okna dat co świąteczne i sezonowe (`window` wiersza w `CHARACTER_CHOICES`, `characterPickRowsOn`, `inWindow`); `window` musi przyjmować listę okien (miś).
- **Proposed direction**: 15 postaci, okna wydarzeń, rozszerzenie wiersza „Pory roku i wydarzenia specjalne”, dokumenty.
- **Pre-dispatch narrowing**: zakres znany; blokowały tylko okna, Wielkanoc i podział na fazy.

## Dimension Map / Hypotheses

Zakres to dodanie danych na istniejącym mechanizmie (`src/lib/sheet/character.ts:4-13` okna, wiersze od l. 25; `src/lib/date-window.ts` `inWindow`). Jedyne nowe wymiary: lista okien na wierszu (miś), wasze okna krótsze niż pory roku (lista nie ma być zawsze długa), kadr rysunków. Hipotezy o błędnym sformułowaniu: brak.

| Hipoteza                          | Dowód                                             | Werdykt             |
| --------------------------------- | ------------------------------------------------- | ------------------- |
| Mechanizm wystarcza bez zmian     | miś ma 2 okna, `window` to jedno `DateWindow`     | WEAK (wymaga listy) |
| Mechanizm z listą okien wystarcza | `inWindow` działa na jednym oknie, lista = `some` | STRONG              |

## Decyzje użytkowniczki (2026-11-29)

- Okna krótkich wydarzeń: 14 dni przed, 1 dzień po święcie.
- Pierwszy dzwonek 15.08–7.09; Dynioween 17.10–1.11.
- Wielkanoc: okno stałe 8.03–30.04 (Wielkanoc 22.03–25.04); bez algorytmu.
- Fazy: dwie (najbliższe wydarzenia + mechanizm; potem reszta + „Jak to działa” i dokumenty).
- Arlekin (Karnawał) poza zakresem.

## Reframed (or Confirmed) Problem Statement

> Initial framing held: dodać 15 postaci jako dane na istniejącym mechanizmie okien, z oknem jako listą.

Confidence: HIGH.

## What Changes for /10x-plan

Plan: lista okien w wierszu, 15 wierszy z oknami, webp i kadr, lista wyboru, „Jak to działa”, PRD/glosariusz/test-plan; dwie fazy.
