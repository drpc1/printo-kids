# Karta „Od najmniejszego” na ekranie (S-63) — Plan Brief

> Full plan: `context/changes/size-order-on-screen/plan.md`
> Research: `context/changes/size-order-on-screen/research.md`

## What & Why

Dziecko rozwiązuje kartę „Od najmniejszego” na ekranie telefonu, tabletu albo komputera rodzica: stuka obrazki od najmniejszego, miejsca pokazują kropki (bez cyfr, bo dziecko nie pisze), ✓ sprawdza, a postać chwali. Ekran zdejmuje z tej karty koszt zapisu cyfry albo kropek (US-46, FR-056); druk zostaje bez zmian.

## Starting Point

Są wspólna powłoka widoku gry, wzory S-61 i S-62 oraz odpowiedź karty (`answerOf`). Karta „Od najmniejszego” nie ma przycisku „Rozwiąż na ekranie”, a rysowanie jej obrazków jest prywatne w arkuszu do druku.

## Desired End State

Przy pokazanej karcie jest „Rozwiąż na ekranie”. Widok pokazuje rzędy w tej samej skali co na papierze; stuknięcie nadaje następne miejsce (kropki w polu pod obrazkiem), stuknięcie obrazka z miejscem cofa je i wyższe. Zły wynik obrysowuje złe rzędy, dobry daje pochwałę i „Nową kartę”. Wszystko mieści się bez przewijania, a pole stuknięcia ma co najmniej 56 px.

## Key Decisions Made

| Decision                 | Choice                                                            | Why (1 sentence)                                            | Source   |
| ------------------------ | ----------------------------------------------------------------- | ----------------------------------------------------------- | -------- |
| Stan rzędu               | lista stuknięć w kolejności, miejsce = pozycja + 1                | cofanie („zdejmij wyższe”) wynika z obcięcia listy          | Plan     |
| Sprawdzenie              | miejsca porównane z `answerOf(row)`                               | odpowiedź jest w danych karty, solver niepotrzebny          | Research |
| Zły wynik                | obrys złych rzędów, bez dobrej kolejności                         | wariant startowy, czeka na test z dzieckiem (OQ 23)         | PRD      |
| Kolory                   | prop `colors` ze strony, nie z karty                              | karta nie ma `colors`, a przełącznik jej nie układa na nowo | Research |
| Kropki                   | jeden rząd kropek w polu pod obrazkiem                            | miejsce 5 w układzie kostki byłoby za małe w polu 13 jedn.  | Plan     |
| Pole stuknięcia          | cała kwadratowa komórka (obrazek + pole odpowiedzi)               | trudny 5×5 w poziomie daje 67 px na rząd, więc slot ≥ rząd  | Plan     |
| Rysowanie obrazków       | wydzielone z arkusza do wspólnego komponentu                      | bez kopiowania; arkusz i plansza rysują to samo             | Plan     |
| Klawiatura               | strzałki, spacja, Backspace/Delete, Enter; bez rysowanego kursora | PRD jej nie wymaga, spójnie z S-62                          | Plan     |
| Zdanie w „Jak to działa” | w fazie 3, po rebase, wspólny plik z S-66                         | `cards.ts` edytują równolegle S-66 i S-64                   | Brief    |

## Scope

**In scope:** reguły gry, plansza z kropkami, widok na `PlayShell`, przycisk na stronie, wspólne rysowanie obrazków, e2e przepływu i układu, słownik, zdanie w opisie karty, status w roadmapie.

**Out of scope:** tag „Interaktywna” i chip (S-66), Stryker (S-59), inne karty, zapis gry, cyfry, paleta, „Pokaż rozwiązanie”, rozstrzyganie OQ 23.

## Architecture / Approach

Czyste funkcje w `src/lib/size-order/play.ts`, widok `SizeOrderPlay` na `PlayShell` z `controls={null}`, plansza jako jedno SVG z siatką kwadratowych komórek. Geometrię wysokości obrazków liczy istniejące `rowTallestMm` na własnej geometrii planszy, więc szeroka ikona zmniejsza cały rząd jak na kartce.

## Phases at a Glance

| Phase                 | What it delivers                                             | Key risk                                                    |
| --------------------- | ------------------------------------------------------------ | ----------------------------------------------------------- |
| 1. Reguły             | Stan gry, testy, słownik                                     | —                                                           |
| 2. Widok i integracja | Wspólne rysowanie, plansza, widok, przycisk, e2e przepływu   | Wydzielenie rysowania nie może zmienić arkusza              |
| 3. Układ i domknięcie | Bez przewijania, ≥ 56 px, zdanie w „Jak to działa”, roadmapa | Trudny 5×5 w poziomie na `phone-360`; konflikt w `cards.ts` |

**Prerequisites:** S-61 i S-62 scalone. **Estimated effort:** ~2 sesje, 3 fazy.

## Open Risks & Assumptions

- OQ 23 (zły wynik) nierozstrzygnięte; wariant do podmiany po teście z dzieckiem.
- Czytelność najmniejszego obrazka (0,55 × najwyższy) i kropek na trudnym w poziomie na małym telefonie: zmierzą e2e i zrzut ekranu; jeśli za mało, zmniejszamy obrazek w komórce, nie pole stuknięcia.
- `cards.ts` jest wspólny z S-66 i S-64; zdanie może wejść po ich scaleniu.

## Success Criteria (Summary)

- Dziecko rozwiąże kartę stuknięciami i dostanie pochwałę; karta do druku i inne widoki gry bez regresji.
- CI zielone, PR-y do `main`.
