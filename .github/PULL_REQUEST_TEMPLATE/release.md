<!-- Tytuł: Wydanie RRRR-MM-DD. Merge commitem, bez squash. -->

## Zmiany od ostatniego wydania

<!-- Lista PR-ów i krótki opis, np. z `git log --merges prod..main`. -->

-

## Testy na stagingu

Strona: printo-kids-staging (adres Workera na workers.dev).

- [ ] Druk jednej strony A4 z marginesem 10 mm: Chrome, Edge, Brave, Firefox, Safari
- [ ] Telefon: Generuj i Drukuj nie nachodzą na siebie, karta mieści się na A4
- [ ] Każdy rodzaj karty (po jednej wygenerowanej i wydrukowanej): labirynt, symetria, sekwencje, sudoku, nonogram, dyktando graficzne, „Kto ma więcej”, „Który nie pasuje”, „Skopiuj obrazek”, szlaczki, krzyżówka matematyczna, zegar, kodowanie, „Od najmniejszego”, „Labirynt liczbowy”, „Cienie”
- [ ] „Cienie” Poziom 4 (pozy z arkuszy: koty, bałwanki, rakiety, stracharze): jedna strona A4, cienie rozróżnialne w polu ok. 35 mm, także Safari, Chrome iOS i Brave iOS
- [ ] Okna sezonowe według daty urządzenia (zmień datę na 30.11 i 1.12): od 1.12 do 6.01 „Boże Narodzenie”, Mikołaj i Renifer; od 1.12 do 29.02 „Zima”, Bałwanek, Pingwin i Niedźwiedź polarny; w pozostałych porach roku postacie wiosny, lata albo jesieni; poza oknem lista ma tylko postacie stałe
- [ ] Postacie wydarzeń (Babcia, Dziadek, Miś, Amorek, Zajączek i pozostałe) pokazują się tylko w swoich oknach dat; wydruk karty z kilkoma nowymi postaciami (np. Babcia, Amorek, Bocian) jest czytelny
- [ ] Zapamiętana postać sezonowa albo wydarzeniowa zostaje na liście i na karcie także poza oknem (sprawdź po przejściu jesień → zima)
- [ ] „Cienie” na kilku poziomach układają się po usunięciu wektorowej świnki, a Poziom 2 (farma, plaża, plac zabaw, safari) ma kompletne obrazki
- [ ] Głośnik czyta polecenie na iPhonie i Androidzie: w widoku gry stuknięcie czyta polecenie karty po polsku, drugie przerywa, wyjście przerywa; na `/en/sudoku` czyta angielskie polecenie angielskim głosem (bez głosu języka strony przycisku nie ma); zanotuj, czy wyciszony iPhone milczy
- [ ] Wersja angielska: `/en/maze` się otwiera, przełącznik „EN” / „PL” przenosi na tę samą stronę w drugim języku i zapamiętuje wybór, a potem `/maze` od razu przenosi na `/en/maze`; każdy rodzaj karty ma na `/en/` angielskie polecenie, a „Kto ma więcej” domyślnie liczy funty
- [ ] Profil dziecka i zapamiętane ustawienia działają
- [ ] Staging zwraca `X-Robots-Tag: noindex`, produkcja go nie ma

## Po merge

- [ ] Tag `vRRRR.MM.DD` (`.2` przy drugim wydaniu tego dnia)
- [ ] Produkcja otwiera `/` i `/maze`
- [ ] Produkcja: `/en/` i `/en/maze` działają, przełącznik języka jest widoczny, a w `<head>` są `hreflang` `pl`, `en` i `x-default`
- [ ] Po pilnej poprawce: merge `prod` → `main`
