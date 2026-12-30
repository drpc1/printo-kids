---
title: Słownik domeny PrintoKids dla agentów
created: 2026-11-03
type: glossary
---

# Słownik domeny (dla agentów)

Słownik jest podzielony na części (katalog `glossary/`), żeby agent nie ładował całości. Wybierz część z tabeli albo znajdź termin przez Grep w `context/domain/glossary/`.

Krótko: termin, znaczenie, nazwa w kodzie, jak tego NIE nazywać. Uzasadnienia i dowody są w `01-domain-distillation.md`.

## Części

| Część                                                | Co jest w środku                                                                                                                                                                                                                    | Czytaj, gdy                                                 |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [Karty](glossary/karty.md)                           | Rodzaje kart i ich pojęcia: labirynt, symetria, szlaczki, krzyżówka, zegar, kodowanie, „Od najmniejszego”, labirynt liczbowy, „Cienie”, „Policz”, „Sklepik”, „Który nie pasuje”, ikony; „jedna sprawdzalna odpowiedź”, dwuznaczność | piszesz lub zmieniasz kartę albo jej polecenie              |
| [Poziomy](glossary/poziomy.md)                       | Poziom, id `latN`, rozmiar sudoku i nonogramu, typowy wiek                                                                                                                                                                          | dotykasz poziomów, ich nazw lub numeracji                   |
| [Obiekty i symbole](glossary/obiekty-i-symbole.md)   | Szablon obiektu, kategorie i okna kategorii, kształty sekwencji i sudoku, kształt dyktanda, kredki, „Kto ma więcej”                                                                                                                 | dotykasz katalogu obiektów, kształtów, kolorów, kategorii   |
| [Postać i profil](glossary/postac-i-profil.md)       | Postać, okna dat postaci, własny obrazek, dymek, profil dziecka, ostatnie parametry, ustawienia karty, katalog                                                                                                                      | dotykasz postaci, profilu, zapamiętanych ustawień, katalogu |
| [Kontrakt karty (gh283)](glossary/kontrakt-karty.md) | `VerifiedCard`, `CardSpec`, `CardEngine`, stan arkusza, I-9, ponowny druk, tabela ustawienie → skutek                                                                                                                               | dotykasz generowania, weryfikacji karty, stanu arkusza      |
| [Karty na ekranie](glossary/karty-na-ekranie.md)     | Widok gry, plansza, paleta, stempel, głośnik, sprawdzenie, złe pole i wszystkie pojęcia gier na ekranie każdej karty                                                                                                                | dotykasz widoku gry (`*Play*`, `src/lib/**/play.ts`)        |
| [Wersje językowe](glossary/wersje-jezykowe.md)       | Język strony, rejestr języków, słowniki, prefiks, polski alias, przełącznik, język polecenia                                                                                                                                        | dotykasz i18n, adresów, przełącznika języka, głośnika       |

## Czego jeszcze nie ma w kodzie

| Termin                                                      | Stan                                      |
| ----------------------------------------------------------- | ----------------------------------------- |
| „Zacznij od nowa" (FR-032)                                  | brak, priorytet nice-to-have              |
| „Jak poszło” po grze na ekranie, zapis trwającej gry (S-58) | brak; gra na ekranie niczego nie zapisuje |
