# „Policz” z rysunkami z „Cieni” — skrót

Pełny plan: [plan.md](plan.md)

## Co i dlaczego

Proste ikony na karcie „Policz” się nie podobają. Na wydruku i na ekranie zastępują je rysunki z „Cieni”: w kolorze albo jako czarne cienie.

## Punkt wyjścia

Karta rysuje ikony z „Który nie pasuje”. Katalog rysunków i ich obrys już istnieją, w modułach dwóch innych kart.

## Kluczowe decyzje

| Decyzja                     | Wybór                                            | Dlaczego                                                        |
| --------------------------- | ------------------------------------------------ | --------------------------------------------------------------- |
| Pula                        | 267 rysunków (282 minus 15 słabych sylwetek)     | decyzja użytkowniczki                                           |
| Rodzaje na karcie           | każdy z innej kategorii, na wszystkich poziomach | jak na makiecie; w kategorii są prawie bliźniaki                |
| „Dwa rysunki jednej rzeczy” | jawna lista: trzy żółwie; wróbel obok ptaków     | porównanie sylwetek ich nie wykrywa (0,26–0,64 przy progu 0,08) |
| Wspólne dane                | kategorie i obrys w `src/lib/shadows/`           | karta nie zależy od modułu innej karty                          |

## Fazy

| Faza                           | Daje                           |
| ------------------------------ | ------------------------------ |
| 1. Katalog we wspólnym miejscu | refaktor bez zmiany zachowania |
| 2. „Policz” z rysunkami        | kartka, gra, reguły, testy     |
| 3. Miniatury i dokumenty       | katalog, PRD, słownik          |

Jeden PR do `main` po trzech fazach, z `/10x-impl-review` po każdej.

## Ryzyka

- Lista „to samo” powstała z oglądu arkusza; nowe rysunki w katalogu „Cieni” trzeba do niej dopisać ręcznie.
- Strona „Policz” pobierze więcej danych (do ok. 1 MB obrazków na kartę).
- Czytelność 14 mm w druku 1:1 potwierdzi dopiero drukarka.

## Poza zakresem

Ikony w „Który nie pasuje” i „Od najmniejszego”, liczby i układ kartki, kompresja PNG, wydanie na produkcję.
