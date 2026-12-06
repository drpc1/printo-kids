# Frame: kategoria „Wiosna” (GitHub 562)

## Problem

Od 1.03 do 31.05 pasek kategorii nie ma nic sezonowego (Zima kończy się 29.02), a postacie pór roku (GitHub 512) już wiosnę mają. Rodzic oczekuje wiosennych obiektów na kartach z szablonów i wiosennych rysunków w „Cieniach”.

## Założenia sprawdzone

| Założenie                                                                   | Wynik                                                                                                                                                                                       |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mechanizm okna dat jest ogólny (`OBJECT_CATEGORIES` z `window`, jak „Zima”) | Tak: dochodzi wpis `wiosna` z oknem 1.03–31.05, etykieta „Wiosna”. Okno nie przechodzi przez Nowy Rok.                                                                                      |
| Okno nie nakłada się na inne kategorie sezonowe                             | Zima kończy się 29.02, Boże Narodzenie 6.01, więc od 1.03 wiosna jest jedyną; kreska pod ostatnią kategorią z oknem już działa (GitHub 454).                                                |
| Wielkanoc (postacie 8.03–30.04) nie potrzebuje osobnej kategorii            | Zgoda z zapisem w zgłoszeniu: pisanka, baranek i kalosze mieszczą się w oknie Wiosny; osobna „Wielkanoc” dałaby kategorię na 8 tygodni z 3 obiektami. Do potwierdzenia przez użytkowniczkę. |
| Co najmniej 4 obiekty w każdym rozmiarze                                    | Z istniejących: tulipan w doniczce, biedronka (dochodzi kategoria). Nowe: pisanka, krokus, stokrotka, ul, konwalia (opcjonalna). Bez konwalii 6 obiektów.                                   |
| „Wszystkie” losuje z pełnego katalogu                                       | Bez zmian; poza oknem zapamiętana „Wiosna” czyta się jako „Wszystkie”.                                                                                                                      |
| Kształty dyktanda i „Skopiuj obrazek”                                       | Bocian, kalosze, konewka, baranek jako `DictationShape` z `onCopyDrawing`, z kolorowym rysunkiem (S-55). Poziomy bez rysunku kształt pomija.                                                |
| „Cienie” nie mają okien dat                                                 | Rodziny wchodzą na stałe, poziom z `familyDifficulty` i `familyLook`, bez wyjątków. To osobny kawałek (cięcie `scripts/shadows-cutout.mjs`, pomiar).                                        |

## Ryzyka do makiety

- Pisanka to owal: w czerni jest jedną plamą jak bombki (GitHub 369). Warianty części muszą zmieniać obrys (czubek, dół), nie tylko kolor pasków.
- Konwalia, krokus i stokrotka w połowie 4×12 mogą być nieczytelne; odpadają, jeśli makieta tego nie uniesie (jak narty w S-54).
- Bocian: obrys z nogą i dziobem to cienkie części; kandydat tylko na średni i trudny poziom dyktanda.
- Pasek na telefonie: w marcu–maju jest „Wszystkie” + „Wiosna” + 6 stałych, czyli o jedną mniej niż w grudniu; ucięcia nie ma.

## Arkusze Gemini dostarczone 2026-12-05 (poza repo, w Pobranych)

| Arkusz              | Plik                                                      | Uwagi                                                                                                                                                                                                                                                               |
| ------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| W1 kwiaty wiosenne  | `Gemini_Generated_Image_11bdam11bdam11bd.jpg` (2816×1536) | 8 kwiatów, tło białe; tulipan duplikuje obiekt z szablonów, ale to rysunek do „Cieni”, nie kolizja.                                                                                                                                                                 |
| W2 wiosna w Polsce  | `Gemini_Generated_Image_pv75t7pv75t7pv75.jpg` (2912×1440) | Bocian jest na gnieździe; wianek cienki (kolizja z W3 w cieniu).                                                                                                                                                                                                    |
| W3 wianki           | `Gemini_Generated_Image_z2cwccz2cwccz2cw.jpg`             | 8 wianków; cienie to pierścienie, więc różnią się obrysem tylko przy wstążkach, sercu, słoneczniku. Prawdopodobnie Poziom 3–4.                                                                                                                                      |
| W4 bociany w pozach | `Gemini_Generated_Image_e8efdne8efdne8ef.jpg`             | Mają białą obwódkę „naklejki” i drugi brązowy kontur dookoła: skrypt wybieli wnętrze obwódki, więc cień wyjdzie z zewnętrznego konturu, nie z bociana. Do sprawdzenia w pomiarze; ewentualnie `cuts`/obrót nie pomogą, trzeba by regenerować bez naklejkowej ramki. |

## Zakres tej zmiany po zatwierdzeniu makiety

1. Kategoria `wiosna` i okno dat, testy z datą (28.02/1.03, 31.05/1.06).
2. Obiekty szablonów w trzech rozmiarach i kształty dyktanda.
3. Rodziny do „Cieni” z czterech arkuszy (osobna faza, po pomiarze).
4. PRD (US-19, US-20, katalog szablonów, liczby), glosariusz, strona „Jak to działa”.

## Poza zakresem

Lato i jesień (GitHub 563, 564), osobna kategoria „Wielkanoc”, okno ruchome.
