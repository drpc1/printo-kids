# Frame Brief: Pory roku — dziewięć postaci

## Reported Observation

Dziewięć rysunków pór roku (webp w `public/characters/`, źródłowe PNG w `context/ideas/postacie/`) nie ma wierszy w `CHARACTER_CHOICES`, więc rodzic ich nie wybierze.

## Initial Framing (preserved)

- **Stated approach**: dodać wiersze z oknem dat jak zimowe z S-54; przepisać wiersz „Święta i zima” w „Jak to działa”.
- **Proposed direction**: wiosna bocian, motyl, pszczółka; lato krab, biedronka; jesień lis, wiewiórka, jeż; zima + niedźwiedź polarny; najwyżej 3 na porę.
- **Pre-dispatch narrowing**: pominięte, bo decyzje podała użytkowniczka (2026-11-29): okna kalendarzowe 1.03–31.05, 1.06–31.08, 1.09–30.11; pszczółka tylko w oknie wiosny; wiersz „Pory roku i wydarzenia specjalne”.

## Dimension Map

1. **Dane katalogu** — wiersze z `window`, `contentLeft/Right` (`src/lib/sheet/character.ts:11`).
2. **Kadr rysunków** — czy webp mają ten sam kadr co dotychczasowe.
3. **Lista wyboru** — kreska pod sezonowymi, przewijanie na telefonie przy wielu oknach naraz (`characterPickRowsOn`, linie 118–127).
4. **Treść i kontrakty** — „Jak to działa”, PRD, testy, glosariusz.
5. **Konflikt z równoległymi zmianami** — okno świąt 1.12 i #513 dotykają tych samych plików.

## Hypothesis Investigation

| Hypothesis                           | Evidence                                                                                                                      | Verdict                       |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Wystarczy dopisać wiersze z `window` | `characterPickRowsOn` obsługuje dowolne `window` i `selected` zostaje na liście (`character.ts:118`)                          | STRONG                        |
| Rysunki wymagają dopasowania kadru   | pomiar sharp: wszystkie 9 mają obrys y 96–415 na 512, wyśrodkowany (jak bałwanek, kot)                                        | NONE                          |
| Mechanizm potrzebuje listy okien     | żadna z 9 postaci nie ma wielu okien; tylko #513                                                                              | NONE (poza zakresem)          |
| Kreska pod sezonowymi wymaga zmiany  | jedna kreska pod ostatnim sezonowym; w jednym oknie naraz maks. 2 pory (zima + święta w grudniu) plus jedna pora kalendarzowa | WEAK — sprawdzić na telefonie |

## Narrowing Signals

- Okna kalendarzowe wraz z zimą pokrywają cały rok bez luk: zawsze widoczne 2–3 postacie sezonowe, w grudniu–lutym nawet 6 (zima 3, święta 2 do 6.01).
- Pomiar `contentLeft/Right` (/1024): bocian 274/274, motyl 162/160, pszczółka 158/158, krab 136/136, biedronka 170/170, lis 172/172, wiewiórka 192/192, jeż 138/138, niedźwiedź polarny 202/202.

## Cross-System Convention

Tak samo jak S-39 i S-54: katalog pełny niezależnie od daty, lista zależna od daty, zapisana postać zostaje.

## Reframed (or Confirmed) Problem Statement

> **Problem**: dodać dziewięć wierszy z oknami do istniejącego mechanizmu i przepisać wiersz „Jak to działa”; framing był poprawny.

## Confidence

HIGH.

## What Changes for /10x-plan

Bez skryptu dopasowania kadru. Plan: dane + okna + kolejność na liście, „Jak to działa” (wspólny wiersz z #513), PRD/glosariusz/test-plan, testy jednostkowe i e2e z zegarem. Uwaga na rebase po PR z oknem świąt 1.12.

## References

- `src/lib/sheet/character.ts`, `src/lib/date-window.ts`, `src/pages/how-it-works.astro:32`
- `context/archive/2026-11-15-christmas-characters/`, `context/archive/2026-11-22-seasons-objects-characters/`
