# Decyzje po makiecie: Sekwencje na ekranie, liczby do wyboru (GitHub 636)

Wariant wybrany 2026-12-18: **B, liczby w palecie** (makieta `mockup.mts`, wariant B, zestaw „Liczby karty i obce”).

## Decyzje

1. **Jedna paleta.** Kształty karty (kolejność katalogu), potem liczby karty rosnąco, na końcu gumka. Nie ma osobnego paska. Paleta jest stała przez całą kartę i nie zależy od zaznaczonego pola.
2. **Zestaw liczb karty.** Każda liczba będąca odpowiedzią pustego pola karty (raz) plus **4 obce liczby**. Obce liczby bierze się najpierw z dziur między najmniejszą a największą odpowiedzią (losowo), a gdy dziur jest za mało, z brzegów poza zakresem (kolejno wyżej i niżej od krańców, w granicach 1–20). Dzięki temu lista nie jest samymi odpowiedziami i nie ma w niej dziur, które zdradzałyby, gdzie są odpowiedzi. Karta bez liczby w odpowiedziach nie ma liczb w palecie.
3. **Wstawianie jak kształty.** Liczba działa jak symbol sudoku: stempel (liczba, potem pola; ponowne stuknięcie tą samą liczbą czyści pole, ponowne stuknięcie w palecie wyłącza stempel) albo pole, potem liczba. Liczba może trafić także w pole, w którym odpowiedzią jest kształt (jak pomyłka na papierze), tak jak kształt w pole z liczbą.
4. **Bez szarzenia.** Liczba, która stoi już w którymś polu, nie szarzeje: ta sama liczba może być odpowiedzią w kilku polach.
5. **Klawiatura komputera.** Cyfry 1–9 w zaznaczonym polu, którego odpowiedzią jest liczba, wstawiają N-tą liczbę palety, w polu z kształtem N-ty kształt. Dalsze liczby (od 10.) są dostępne tylko stuknięciem.
6. **Układ.** Kształty, liczby i gumka stoją w jednym bloku; ✓ w poziomie zajmuje wolne miejsce na końcu bloku, a w pionie stoi pod nim (jak dziś). Przyciski mają co najmniej 56 px; w poziomie blok ma tyle przycisków w rzędzie, ile trzeba, żeby rzędy mieściły się w wysokości ekranu (co najmniej 3, 4 na 780×360), a plansza bierze resztę szerokości. Karta bez liczb (Poziomy 1–3) zostaje w dawnym układzie, z planszą pośrodku.
7. **Trudność.** Poziom 4 na ekranie jest trudniejszy niż dziś: dobra liczba nie jest już jedną z pięciu kolejnych liczb, tylko jedną z ok. 11 liczb karty. Zamierzone (framing: „każdy stały zestaw jest trudniejszy”).

## Odrzucone

- A (osobny stały pasek), C (pasek 1–20), D (klawiatura cyfr): decyzja 2026-12-18; B daje jeden model wstawiania dla kształtów i liczb, a stały zestaw jest widoczny cały czas.
- Wyłączenie stempla dla liczb (opcja makiety): odpowiedzi liczbowe w polach często się powtarzają (5–10 różnych na 8–9 pól), więc stempel pomaga.

## Do zmiany

- `src/lib/sequence/play.ts`, `src/components/SequencePlay.tsx`, testy `play.test.ts`.
- PRD US-47 (kryterium o palecie), słownik („Pasek liczb” → „Liczby w palecie”), wiersz „Paleta” w słowniku.
- `mockup.mts` i `public/mockup-sequence-numbers.html` usunąć przed wydaniem na `prod` (strona tymczasowa).
