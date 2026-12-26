---
date: 2026-12-26T01:05:00+01:00
researcher: Claude (Opus 5.6)
git_commit: 8362788febced0edd5699ef65a9a31554cbbb690
branch: claude/musing-robinson-52464b
repository: drpc1/printo-kids
topic: "S-74 spanish-version: co różni hiszpański europejski od niemieckiego na mechanizmie F-04 i wzorcu S-72"
tags: [research, i18n, spanish, print, speech, clock, plural, S-74]
status: complete
last_updated: 2026-12-26
last_updated_by: Claude (Opus 5.6)
---

# Research: wersja hiszpańska (S-74, GitHub 702)

**Git Commit**: 8362788f (merge PR 738) · **Branch**: claude/musing-robinson-52464b · **Repository**: drpc1/printo-kids

Ten dokument opisuje tylko to, czym hiszpański różni się od niemieckiego. Wspólne ustalenia (rejestr, adresy, przełącznik, słownik, limity druku, miniatury, testy, smoke, arkusz przeglądu) są w researchu niemieckim: `git show claude/german-version-plan:context/changes/german-version/research.md`. Numery linii i liczby dotyczą commita 8362788f, czyli stanu przed zamknięciem S-72. Research zrobiony bez subagentów i bez rozmowy z użytkowniczką.

**Wszystkie hiszpańskie teksty w tym dokumencie to szkic agenta. Nie sprawdziła ich osoba znająca hiszpański.**

## Research Question

Czego hiszpański z Hiszpanii wymaga inaczej niż niemiecki: tag i `hreflang`, głos i jego region, waluta, liczba mnoga, „¿” i „¡”, pory dnia, zwrot do rodzica, limity poleceń, nazwy kart?

## Summary

1. **Druk: krótkie wersje się mieszczą, dosłowne nie.** Dosłowne tłumaczenia sześciu poleceń przekraczają limit: krzyżówka, nonogram, sudoku, Kodowanie w obu trybach i labirynt liczbowy (Poziom 6). Każde ma krótszą wersję, która przechodzi istniejące testy układu.
2. **Napis startu nie mieści się w kółku Kodowania.** Kółko mieści z szacunku 5 liter. „Inicio” i „Salida” mają po 6. Żaden test tego nie pilnuje. Angielski i niemiecki „Start” tego problemu nie mają.
3. **Cztery słowa pory dnia nie wystarczają.** RAE dzieli noc na „noche” (do północy) i „madrugada” (od północy do świtu), a kod ma jedno słowo dla 23:xx i 1:xx–3:xx.
4. **Liczba mnoga ma trzy formy**: `one`, `many`, `other`. Niemiecki ma dwie. Bez `many` test kompletności jest czerwony, choć aplikacja tej formy nigdy nie pokaże.
5. **Głos działa bez zmiany reguły.** Głos z Hiszpanii wygrywa z latynoskim w tej samej puli. Gdy urządzenie ma tylko głos z Ameryki, głośnik czyta nim.
6. **Znaki „¿” i „¡” nie psują podziału zdań.** Liczą się jako zwykłe znaki szerokości. Mają jeden skutek uboczny: tytuł karty zaczynający się od „¿” staje na początku katalogu.
7. **Euro, zwrot „tú” i brak odmiany przez przypadki są łatwiejsze niż po niemiecku.**

## Detailed Findings

### 1. Tag i `hreflang`

- Wpis: `id: "es"`, `tag: "es-ES"`, `hreflang: "es"`, `nativeName: "Español"`, `inProduction: false`. Typ wpisu: `src/i18n/languages.ts:3-12`.
- Tag `es-ES` steruje regionem głosu (`speech-voice.ts:71-76`), `Intl` i `<html lang>`. `hreflang` jest osobnym polem.
- `hreflang="es"` obejmuje też rodziców spoza Hiszpanii. Google pozwala podać sam kod języka i zaleca wersję ogólną, gdy są warianty regionalne ([Google Search Central](https://developers.google.com/search/docs/specialty/international/localized-versions)). Drugiej wersji hiszpańskiej nie ma, więc `es-ES` w `hreflang` tylko zawęziłoby zasięg. Angielski robi tak samo: tag `en-GB`, `hreflang="en"`.
- `ListFormat` dla `es-ES` daje „1 €, 2 € y 5 €” i sam zamienia „y” na „e” przed „i” („Sudoku e Imágenes”). Sortowanie stawia „ñ” po „n”, a „á” przy „a” (sprawdzone w Node 24).

### 2. Głos

Reguła `pickVoice` (`src/lib/play/speech-voice.ts:68-85`): najpierw głos z urządzenia, w tej puli region taga, potem płeć. Wynik uruchomienia tej funkcji z tagiem `es-ES`:

| Głosy na urządzeniu                                        | Wybór          |
| ---------------------------------------------------------- | -------------- |
| iPhone: Paulina (es-MX) i Mónica (es-ES)                   | Mónica         |
| Chrome: „Google español” (es-ES) i „…de Estados Unidos”    | Google español |
| tylko Paulina (es-MX)                                      | Paulina        |
| tylko „Google español de Estados Unidos” (es-US), sieciowy | ten głos       |
| Sabina (es-MX) z urządzenia i „Google español” sieciowy    | Sabina         |
| głos `es-419` i Mónica                                     | Mónica         |

- **Tylko głos z Ameryki**: głośnik jest i czyta europejskie zdanie z wymową latynoską. To ta sama reguła co po angielsku („any en-\* voice serves English when there is no British one”, `speech-voice.test.ts`).
- **Głos z urządzenia wygrywa z sieciowym**, nawet gdy jest z Meksyku. Zmiana tej kolejności wysyłałaby zdanie do usługi głosu, choć urządzenie umie je przeczytać. To pogorszyłoby prywatność opisaną w `AGENTS.md`.
- **Nazwy głosów** z listy Readium ([es.json](https://raw.githubusercontent.com/readium/speech/main/json/es.json), odczyt 2026-12-26), niesprawdzone na urządzeniach:
  - kobiece, Hiszpania: Elvira (Edge), Helena i Laura (Windows), Mónica i Marisol (Apple);
  - męskie, Hiszpania: Alvaro (Edge), Pablo (Windows), Jorge (Apple), „Google español” (Chrome na komputerze);
  - kobiece spoza Hiszpanii: Dalia, Sabina, Paulina, Angelica (MX), Paloma i „Google español de Estados Unidos” (US);
  - męskie spoza Hiszpanii: Jorge, Raul, Juan (MX), Alonso (US).
- **Trzy pułapki wyrażeń regularnych:**
  - „Google español” (męski) jest początkiem „Google español de Estados Unidos” (żeński). Kod sprawdza najpierw listę kobiecą (`speech-voice.ts:46-52`), więc pełna nazwa musi być na niej.
  - `\b` nie widzi granicy przy literze z akcentem na początku lub końcu nazwy: `/\b(álvaro)\b/i` nie pasuje do „Álvaro”. Dla „Mónica” działa, bo akcent jest w środku.
  - „Mónica” zapisana z osobnym znakiem akcentu (NFD) nie pasuje do wzorca w NFC. Nie wiadomo, której formy używa Apple.

### 3. Waluta

- PRD ustala euro jako domyślne dla hiszpańskiego („Wersje językowe”, `context/foundation/prd.md:1701`). Obrazki i nominały euro są (`PIECES.eur`, `src/lib/money/currencies.ts`). Trzeba dopisać `DEFAULT_CURRENCY.es` (linia 21).
- Znak stoi po liczbie, więc `money.list.eur` ma układ polski: „1, 2 y 5 €”.
- Pytanie do osoby sprawdzającej: znaki działań. Karta drukuje mnożenie jako „·” i dzielenie jako „:” (`src/lib/math-crossword/levels.ts:6`). Hiszpańskie dzieci mogą znać „×” i „÷”.

### 4. Liczba mnoga

- `Intl.PluralRules("es-ES")` ma `one`, `many`, `other` (Node 24, ICU 78, CLDR 48). `one` to 1, `many` to 1 000 000 i jego wielokrotności, a 0, 2 i 21 to `other`.
- Klucz z formami jest jeden: `levels.sudoku.blanks`, a sudoku ma najwyżej 81 pól. Forma `many` nigdy się więc nie pokaże.
- `dictionaryProblems` wymaga każdej kategorii taga i zgłasza `plural-form-missing` bez `many` (`src/i18n/messages-check.ts:48-51`). Szkic: `one` „{count} casilla vacía de {total}”, `other` „{count} casillas vacías de {total}”, `many` „{count} de casillas vacías de {total}”.
- Zbiór kategorii zależy od wersji ICU. Node 22.14.0 z `.nvmrc` nie był dostępny, więc wynik trzeba potwierdzić w CI.

### 5. „¿” i „¡”

- `instructionLines` tnie tekst po `.`, `?` albo `!` ze spacją (`src/lib/sheet/speech.ts:67-69`). „¿Qué hora es? Escríbela debajo del reloj.” daje dwa zdania. Znak otwierający zostaje na początku swojego zdania.
- Szerokość liczy się z długości tekstu, więc „¿” kosztuje jeden znak. Dotyczy to pięciu poleceń szkicu: sekwencje, nonogram, „Kto ma więcej”, „Który nie pasuje” i zegar Odczytaj. W żadnym nie decyduje o zmieszczeniu się.
- Pytanie musi zaczynać się tam, gdzie zdanie. „Colorea. ¿Qué se esconde?” jest w porządku, a „Colorea y ¿qué se esconde?” zostałoby jednym zdaniem.
- Test zdań głośnika zabrania `< > = … →` i cyfr oraz wymaga kropki albo pytajnika na końcu (`src/lib/play/screen-instructions.test.ts`). „¿” przechodzi, a zdanie zakończone „!” nie.
- Katalog sortuje tytuły przez `localeCompare` (`src/lib/cards.ts:172-177`). W próbie „¿Cuál no encaja?” i „¿Dónde hay más?” stanęły przed „Copia el dibujo”. Tytuły kart lepiej pisać bez „¿”.

### 6. Pory dnia

- Karta z 24 h losuje godziny 1–3, 6–10, 13–16, 19–20 i 23 (`src/lib/clock/levels.ts:141-173`). Słowa są cztery: rano, po południu, wieczorem, w nocy.
- RAE dzieli dobę według słońca: „madrugada” od północy do świtu, „mañana” do południa, „tarde” do zachodu, „noche” do północy ([RAE, La expresión de la hora](https://www.rae.es/buen-uso-espa%C3%B1ol/la-expresi%C3%B3n-de-la-hora-i-formas-de-manifestarla), odczyt z wyników wyszukiwania; hasła DPD nie dało się otworzyć).

| Godziny na karcie | Klucz dziś  | Szkic           | Uwaga                                               |
| ----------------- | ----------- | --------------- | --------------------------------------------------- |
| 6–10              | `morning`   | de la mañana    | bez wątpliwości                                     |
| 13–16             | `afternoon` | de la tarde     | przy 13 mówi się też „del mediodía”                 |
| 19–20             | `evening`   | de la tarde     | zależy od zachodu słońca; po 20 także „de la noche” |
| 23                | `night`     | de la noche     | bez wątpliwości                                     |
| 1–3               | `night`     | de la madrugada | ten sam klucz co 23, a inne słowo                   |

- Hiszpański nie ma osobnego słowa na wieczór. To samo słowo przy 13–16 i 19–20 nie psuje zadania, bo tarcza pokazuje inną godzinę. Dziecko musi tylko odróżnić godzinę od tej samej o 12 później, np. 7 od 19 i 1 od 13. To zapewnia każdy wiersz tabeli.
- Rozdzielenie 23 i 1–3 wymaga piątego klucza. Zakresy `PARTS_OF_DAY` muszą zostać, bo z nich wynikają `BORDER_HOURS`, czyli godziny, których generator nie losuje.
- Klucza używają trzy miejsca: `src/lib/clock/layout.ts:200`, `:243` i `src/components/ClockPlayBoard.tsx:107`. Równoległa zmiana S-78 może dodać czwarte.
- Szerokość: „de la madrugada” ma 15 znaków (39,0 mm), mniej niż angielskie „in the afternoon” (16 znaków, 41,6 mm). Test układu zegara przechodzi z tym słowem.

### 7. Zwrot do rodzica i dziecka

- „Tú” pasuje do obu: polecenia dla dziecka i teksty dla rodzica w jednym tonie. „Usted” byłby bardziej formalny i dłuższy w poleceniach. To wniosek agenta, nie ze źródła.
- Tekst „the child” (decyzja 2026-12-24) nie ma neutralnego odpowiednika. „El niño” to rodzaj męski ogólny, a „el niño o la niña” wydłuża opisy. Niemieckie „das Kind” tego problemu nie ma. To decyzja użytkowniczki.
- Polskie „rysuj dalej sam” ma w hiszpańskim rodzaj („solo” albo „sola”). „Sin ayuda” omija to.
- Hiszpański nie odmienia przez przypadki. Szablony z `{name}`, `{title}`, `{level}` i `{category}` składają się prosto: „el perfil de {name}”, „nivel {level}”. Nazwa poziomu zgadza się z „nivel”: „fácil”, „medio”, „difícil”.

### 8. Najciaśniejsze polecenia: szkic i pomiar

**Metoda.** Skrypt tymczasowy, niezacommitowany, podstawił szkic w pamięci pod słownik `en` i wywołał `allInstructions`, `layoutPlainInstruction` i `layoutSpeechBand` z własnym obrazkiem, czyli najwęższym dymkiem. Potem ze szkicem uruchomiono sześć istniejących plików testów: `speech`, `plain-instruction-cards`, `shape-list`, układ zegara, labiryntu liczbowego i labiryntu. Komplet 31 kluczy `sheet.*` w wersjach zalecanych przechodzi: 227 testów, 0 błędów. To szacunek z liczby liter, a nie wydruk.

| Polecenie                   | Limit           | Wersja dosłowna                                                          | Znaki  | Szkic, który się mieści                            | Znaki | Zapas |
| --------------------------- | --------------- | ------------------------------------------------------------------------ | ------ | -------------------------------------------------- | ----- | ----- |
| Krzyżówka                   | 54, jedna linia | Completa el crucigrama. Lee las operaciones en horizontal y en vertical. | **72** | Completa las cuentas en horizontal y en vertical.  | 49    | 5     |
| Nonogram, średni i trudny   | 54, jedna linia | Colorea las casillas según los números. ¿Qué se esconde?                 | **56** | Colorea según los números. ¿Qué se esconde?        | 43    | 11    |
| Kodowanie Zapisz, 1. zdanie | 52, linia dymka | Escribe con flechas el camino más corto hasta la meta.                   | **54** | Dibuja con flechas el camino más corto a la meta.  | 49    | 3     |
| Kodowanie Wykonaj           | 54, jedna linia | Sigue las flechas. Rodea la casilla a la que has llegado.                | **57** | Sigue las flechas. Rodea el dibujo al que llegas.  | 49    | 5     |
| Sudoku, 2. zdanie           | 52, linia dymka | No se repite nada en ninguna fila, columna ni bloque.                    | **53** | Nada se repite en una fila, columna o bloque.      | 45    | 7     |
| Labirynt liczbowy, Poziom 6 | 58, jedna linia | Cuenta de 5 en 5: 5, 10, 15… desde el inicio hasta la meta.              | **59** | Cuenta de 5 en 5: 5, 10, 15… del inicio a la meta. | 50    | 8     |
| Dyktando, 2. zdanie         | 52, linia dymka | Sigue las flechas por las líneas de la cuadrícula.                       | 50     | to samo                                            | 50    | **2** |
| Od najmniejszego            | 58, jedna linia | Numera los dibujos de menor a mayor. Usa cifras o puntos.                | 57     | Numera de menor a mayor. Usa cifras o puntos.      | 45    | 13    |
| Szlaczki, Poziom 4          | 54, jedna linia | Continúa la cenefa hasta el final de la línea.                           | 46     | to samo                                            | 46    | 8     |

- Drugi wariant krzyżówki, bliższy polskiemu: „Completa el crucigrama. Lee hacia la derecha y abajo.” (53 znaki, zapas 1).
- Najciaśniejsze w szkicu jest dyktando (2 znaki), a nie krzyżówka. W dymku z własnym obrazkiem jego drugie zdanie schodzi do 5,7 mm, przy minimum 5,5 mm. Kodowanie Zapisz schodzi do 5,8 mm.
- Dyktando i Kodowanie Zapisz **muszą** być dłuższe niż 54 znaki razem, bo test wymaga na nich dwóch linii (`src/lib/plain-instruction-cards.test.ts`). Za krótka wersja też daje czerwony test.
- `sheet.sudoku.use`: „Usa:” ma 4 znaki i 11 mm przy 14 mm miejsca. Mieści się.

### 9. Napis startu w kółku

- Słowo `sheet.label.start` stoi w labiryncie, labiryncie liczbowym i w kółku Kodowania bez postaci (`src/components/CodingSheet.tsx:99-108`, `src/components/CodingPlayBoard.tsx:397-407`, `scripts/build-thumbnails.mjs:1063-1068`). Rozmiar czcionki to stałe 0,22 pola (`src/lib/coding/sheet.ts:44`), bez względu na słowo.

| Poziom | Miejsce w kółku | 5 liter („Start”) | 6 liter („Inicio”) | Czcionka, przy której 6 liter się mieści |
| ------ | --------------- | ----------------- | ------------------ | ---------------------------------------- |
| 1      | 22,9 mm         | 19,4 mm           | 23,3 mm            | 98%                                      |
| 2      | 19,3 mm         | 16,6 mm           | 19,9 mm            | 97%                                      |
| 3      | 14,4 mm         | 12,6 mm           | 15,1 mm            | 96%                                      |
| 4      | 11,6 mm         | 10,3 mm           | 12,4 mm            | 94%                                      |

- Prawdziwa szerokość pogrubionego napisu na Poziomie 4 (Arial i Segoe UI w Windows): „Inicio” 10,3 i 10,2 mm, „Salida” 11,7 i 11,2 mm. „Inicio” się zmieści, „Salida” w Arialu dotyka obwódki.
- **„Salida” znaczy i start wyścigu, i wyjście.** W labiryncie można je przeczytać jako „wyjście”, czyli odwrotnie. „Inicio” i „Meta” tego nie mają.
- W labiryncie „Inicio” przechodzi test układu dzięki wyrównaniu do ściany.

### 10. Nazwy kart do wyboru

Propozycje bez „¿” na początku. Pierwsza jest zalecana. Niesprawdzone.

| Karta                  | Propozycje                                                      |
| ---------------------- | --------------------------------------------------------------- |
| Dyktando graficzne     | Dictado gráfico · Dibujo con flechas                            |
| Szlaczki               | Grafomotricidad · Trazos y cenefas · Cenefas                    |
| Kto ma więcej          | Dónde hay más dinero · Quién tiene más                          |
| Który nie pasuje       | El intruso · Busca el intruso                                   |
| Od najmniejszego       | De menor a mayor · Ordena por tamaño                            |
| Labirynt liczbowy      | Laberinto de números · Laberinto numérico                       |
| Kodowanie              | Sigue las flechas · Programación con flechas · Primeros códigos |
| Krzyżówka matematyczna | Crucigrama matemático · Crucigrama de cuentas                   |

Najdłuższe słowo to „Grafomotricidad” (15 liter). Kolumna katalogu na 360 px mieści ok. 18 liter bez spacji (szacunek z researchu niemieckiego).

### 11. Treści zależne od kraju

- **Święta.** W Hiszpanii Dzień Matki to pierwsza niedziela maja, Dzień Ojca 19 marca, a Dzień Dziadków 26 lipca ([Trendencias](https://www.trendencias.com/familia-maternidad-y-ninos/que-dia-madre-se-celebra-espana-primer-domingo-mayo), [Wikipedia](https://es.wikipedia.org/wiki/D%C3%ADa_del_Abuelo)). Okna postaci to 12–27 maja, 9–24 czerwca i 7–23 stycznia (`src/lib/sheet/character.ts:22-28`). **Trzy okna nie obejmują hiszpańskich dat wcale.** W Niemczech Dzień Matki częściowo się w oknie mieści.
- **Aviso legal.** Hiszpańska ustawa LSSI wymaga danych właściciela od stron związanych z działalnością gospodarczą. Poradniki piszą, że strona prywatna bez zarobku ich nie potrzebuje ([Cumpleo](https://cumpleo.com/aviso-legal-web/)). Tekstu ustawy nie sprawdzono, a stosowania do strony prowadzonej z Polski też nie. **Pytanie do prawnika.**
- **Formularz opinii**: hiszpańskiego nie ma.

### 12. Testy, które mylą ten język z polskim

- `tests/e2e/english-cards.spec.ts:10-13` szuka polskich resztek po literach `ąćęłńóśźż` i słowach, wśród nich „meta”. Po hiszpańsku „ó” i „Meta” są poprawne, więc lista potrzebuje wersji dla języka. Niemiecki miał ten kłopot tylko ze słowem „Profil”.
- `src/lib/cards.test.ts:33-36` rozpoznaje miniaturę labiryntu po słowie mety. „Meta” jest taka sama jak po polsku, więc skopiowana polska miniatura przeszłaby test. Miniatura drukuje też słowo startu, które się różni.
- Ta sama słabość jest w `expectEnglishSheet` (`english-cards.spec.ts`), gdzie labirynt sprawdza samą metę.

## Code References

- `src/i18n/languages.ts:14-17` — rejestr języków
- `src/i18n/messages-check.ts:47-58` — wymagane formy liczby mnogiej
- `src/lib/sheet/speech.ts:67-122` — podział na zdania i rozmiar linii w dymku
- `src/lib/sheet/plain-instruction.ts:50-72` — linia bez postaci i błąd za szerokiego zdania
- `src/lib/coding/layout.ts:160-165`, `src/lib/coding/sheet.ts:43-44` — kółko startu
- `src/lib/clock/levels.ts:135-173` — pory dnia i losowane godziny
- `src/lib/play/speech-voice.ts:33-85` — nazwy głosów i wybór
- `src/lib/money/currencies.ts:21` — domyślna waluta
- `src/lib/cards.ts:172-177` — kolejność katalogu

## Architecture Insights

- **Reguła „jedna pora dnia, jedno słowo” jest polska.** Zakresy godzin mogą zostać wspólne, ale słowo powinno zależeć od godziny. Ten sam brak dotyczy portugalskiego, więc jedna zmiana obsłuży oba.
- **Kółko startu to jedyny napis `sheet.*` bez testu szerokości** wśród miejsc sprawdzonych w tym researchu. Test trzeba dopisać razem ze zmianą rozmiaru.
- **Zapas trzeba liczyć od nowa dla każdego języka.** Najciaśniejsza po polsku krzyżówka po hiszpańsku ma 5 znaków zapasu, a najciaśniejsze jest dyktando.

## Historical Context

- `context/archive/2026-12-21-i18n-foundation/decisions.md` — adresy, waluta per język, jedna reguła zegara. Piąte słowo pory dnia uzupełnia tę regułę, a nie zmienia zakresów ani zapisu godzin.
- `context/changes/english-version/decisions.md` — przypadek 14 (kółko startu bez zmian, zapas 1,3 mm) i zasady dymka 1–4.
- `context/foundation/lessons.md` — wydruk mierzyć osobno w Safari, Chrome iOS i Brave iOS.

## Related Research

- `context/changes/german-version/research.md` (na gałęzi `claude/german-version-plan`)
- `context/changes/portuguese-version/research.md`
- `context/changes/english-version/research.md`

## Open Questions

Decyzje użytkowniczki są w `plan.md`, sekcja „Otwarte pytania”. Czego ten research nie ustalił:

- poprawności językowej szkicu;
- nazw głosów na prawdziwym iPhonie i Androidzie oraz formy zapisu „Mónica”;
- słowa przy 19–20 i 13 w użyciu szkolnym;
- znaków mnożenia i dzielenia w hiszpańskich szkołach;
- obowiązku podania danych właściciela;
- stanu kodu po S-72, S-73 i S-78.
