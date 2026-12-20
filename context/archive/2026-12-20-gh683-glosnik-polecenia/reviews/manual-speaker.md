# Testy ręczne głośnika (GitHub 683)

- **Gdzie**: staging (`main` po PR 691, 693, 695 i 696)
- **Kto**: użytkowniczka
- **Data**: 2026-12-20
- **Wynik**: wszystko OK

Wyniki zgłoszone zbiorczo („wszystko ok, Paulina czyta”), bez rozpisania na urządzenia. Obejmują testy 1.7–1.9 i 2.6–2.9 z planu oraz krok głośnika z szablonu wydania.

| Test | Co sprawdza                                                                                     | Wynik |
| ---- | ----------------------------------------------------------------------------------------------- | ----- |
| 1.7  | iPhone Safari: Kodowanie czyta i przerywa; wyciszenie zanotowane                                | OK    |
| 1.8  | Komputer z Windows: przycisk jest; głos zanotowany                                              | OK    |
| 1.9  | Telefon w pionie i poziomie: przycisk obok strzałki, plansza bez zmian                          | OK    |
| 2.6  | iPhone: każda z 10 kart czyta swoje zdanie                                                      | OK    |
| 2.7  | Android Chrome: każda z 10 kart czyta swoje zdanie                                              | OK    |
| 2.8  | Komputer z Windows: przycisk jest we wszystkich kartach                                         | OK    |
| 2.9  | Telefon w poziomie: Sekwencje i Kodowanie Poziom 4 bez nachodzenia (po poprawce palety, PR 695) | OK    |

## Głos

- Telefon: głos brzmiał dobrze od początku.
- Brave na Windows: przed PR 696 czytał męski głos „Microsoft Adam” (stoi na liście przed Pauliną, a brany był pierwszy głos z urządzenia) i brzmiał źle. Po PR 696 wybór woli głos kobiecy rozpoznany po nazwie i czyta „Microsoft Paulina”. Tempo zostało domyślne (decyzja użytkowniczki).

## Poprawki po pierwszym teście (PR 696)

- Ikona głośnika wyraźniejsza zamiast większej: fale dźwięku, kolor tekstu, grubsza kreska, okrągłe tło w kolorze akcentu podczas czytania.
- Odstęp od strzałki 16 px zamiast 4 px.
- Wybór głosu: w grupie głosów z urządzenia i w grupie sieciowych najpierw kobiecy, potem nieznany, na końcu męski; głos z urządzenia nadal wygrywa z sieciowym.

## Wcześniej znaleziony błąd (PR 695)

Na telefonie w poziomie paleta Sekwencji Poziom 4 zostawała na 3 kolumnach i nachodziła na gumkę i ✓ (ref palety pusty przy pierwszym pomiarze). Poprawione w `usePaletteColumns` (element zamiast obiektu ref), z testem e2e, że przyciski mieszczą się w panelu.
