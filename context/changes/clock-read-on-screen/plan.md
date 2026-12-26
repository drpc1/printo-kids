# Zegar w trybie Odczytaj na ekranie: plan wdrożenia

## Overview

Karta „Zegar” w trybie Odczytaj dostaje widok gry. Dziecko widzi tarczę ze wskazówkami, wpisuje godzinę i minuty klawiaturą cyfr w dwa pola pod tarczą i sprawdza kartę przyciskiem ✓ (S-78, GitHub 697, MS-05).

**Układ zatwierdzony: wariant A z makiety** (`makieta.html`, decyzja 2026-12-26). Tego samego dnia użytkowniczka przyjęła rekomendacje 2–5 z „Otwartych pytań” i zgodziła się na start.

## Założenia

Plan powstał w nocy, bez rozmowy. Tam, gdzie skill zadałby pytanie, przyjęta jest rekomendacja. Te punkty nie wymagają decyzji, chyba że użytkowniczka chce inaczej:

- **Głośnik czyta zdanie z kartki**: „Która godzina? Wpisz pod zegarem.” Dziecko robi na ekranie to samo co na papierze, a pola stoją pod tarczą także w poziomie. PRD ma na to zasadę, więc nowego zdania nie ma w żadnym języku.
- **Tag „Interaktywna” zostaje bez zmian.** Dziś rodzic wchodzi z tagu na tryb Odczytaj i nie widzi przycisku gry. Po S-78 przycisk jest tam od razu, a nie ma go tylko w Dorysuj. Opis na „Jak to działa” wymienia oba tryby.
- **Wszystkie poziomy i „24 h” mają grę na każdym urządzeniu**, jak w krzyżówce.
- **Bordowa ramka obejmuje całą odpowiedź tarczy** (godzinę i minuty razem), a nie samo złe pole. Tak mówi roadmapa („złe tarcze”) i mniej podpowiada.
- **Każda faza to osobny PR do `main`**, z `/10x-impl-review` przed PR.
- US-53 i FR-066 to następne wolne numery w dniu pisania planu. Przed fazą 1 trzeba sprawdzić, czy inna zmiana ich nie zajęła.
- Status S-78 w roadmapie zostaje `ready`, bo zlecenie nie pozwalało jej zmieniać. Na `in-progress` przestawia go start fazy 1.
- Numery linii dotyczą commita 8362788f.

## Otwarte pytania

Zamknięte 2026-12-26: użytkowniczka wybrała układ A i przyjęła rekomendacje 2–5.

1. **Układ: A czy B?** **Zdecydowane 2026-12-26: A**, jedna duża tarcza, a nad nią (w poziomie obok) sześć małych. Na telefonie 360×800 tarcza ma 334–348 px. W B stoi sześć tarcz jak na kartce, po 101–121 px, a stuknięcie je przybliża. B wygląda jak kartka, ale dziecko musi rozumieć przybliżenie i lupę.
2. **Czy „gotowe” (↵) prowadzi dalej?** Rekomendacja: **tak**, z godziny do minut, potem do następnej tarczy. W krzyżówce 14 grudnia wybrałaś inaczej: ↵ tylko kończy wpis, żeby dziecko nie traciło z oczu działania. Tutaj następna tarcza to nowe zadanie, a bez tego dochodzi stuknięcie przy każdej z sześciu tarcz.
3. **Czy klawisz cyfry, z której nie powstanie żadna godzina, ma być nieaktywny?** Rekomendacja: **tak**. Bez „24 h” po „1” działają tylko 0, 1 i 2, więc nie da się wpisać 19:30 ani 75 minut. Zakres jest ten sam dla każdej tarczy i nie zależy od odpowiedzi, więc niczego nie zdradza. Druga możliwość: dowolne dwie cyfry, a 19:30 na karcie bez „24 h” jest złą odpowiedzią dopiero po ✓.
4. **Czy aplikacja dopisuje zero do jednej cyfry minut?** Rekomendacja: **tak**, przy zakończeniu wpisu „5” staje się „05”, a „0” staje się „00”. Dziecko, które na Poziomie 1 wpisze „7:0”, nie utknie i widzi poprawny zapis. Druga możliwość: ✓ czeka na dwie cyfry.
5. **Czy przy „24 h” pora dnia zostaje słowem?** Rekomendacja: **tak**, pod tarczą, jak w trybie Połącz. Bez niej 7:30 i 19:30 wyglądają tak samo i karta nie ma jednej odpowiedzi. „24 h” jest dla dzieci, które czytają, a ikonę odrzuciłaś 15 listopada jako dwuznaczną.

## Current State Analysis

Szczegóły i źródła: `research.md`.

- Gra jest tylko w trybie Połącz (`src/lib/clock/play.ts:22-27`, `src/components/ClockGenerator.tsx:141-147`).
- Gotowe są: `PlayShell`, `DigitKeypad`, `RoundButton`, `ClockDialFace`, głośnik, pochwała i `useWideBoardAspect`.
- Wspólne reguły wpisu zamieniają „0”, „5” na „5” i pozwalają na trzy cyfry (`src/lib/play/digit-entry.ts:9,18-27`). Minut „05” nie da się więc wpisać.
- `DigitKeypad` wyłącza tylko wszystkie cyfry naraz.

## Desired End State

Na `/clock` przycisk „Rozwiąż na ekranie” jest w trybach Odczytaj i Połącz, a w Dorysuj go nie ma. W trybie Odczytaj:

- Widok pokazuje jedną dużą tarczę, pod nią (przy „24 h” pod słowem pory dnia) pola godziny i minut, a nad tarczą pasek sześciu małych tarcz z wpisanymi godzinami.
- Od otwarcia zaznaczone jest pole godziny pierwszej tarczy.
- ✓ działa, gdy każde pole ma cyfrę. Złe tarcze dostają bordową ramkę, a dobra godzina nie jest pokazana. Po dobrej karcie jest pochwała i „Nowa karta” z tym samym poziomem i „24 h”.
- Gra niczego nie zapisuje i się nie drukuje. Tryb Połącz i krzyżówka działają jak przed zmianą.

Sprawdzają to testy jednostkowe reguł, e2e przepływu i układu na czterech projektach CI oraz próba na telefonie.

### Key Discoveries:

- Zapis bez „24 h” to 1:00–12:59 („12:30, nie 0:30”, US-33), więc porównanie jest ścisłe.
- Zaznaczenie, które idzie samo i po złym sprawdzeniu prowadzi przez błędy, ma już Kodowanie (US-50, `src/lib/coding/play.ts:253-276`).
- `screen-instructions.test.ts:170-172` liczy zdania głośnika. Nowy tryb wymaga poprawki liczby i wzorca nazwy.

## What We're NOT Doing

- Trybu Dorysuj na ekranie (ćwiczy rysowanie wskazówek).
- Zmian w druku, generatorze, poziomach i zapisie profilu.
- Nowego zdania głośnika ani czytania pory dnia na głos.
- Wskazywania, czy zła jest godzina, czy minuty.
- Podpowiedzi w trakcie gry i podsumowania dla rodzica (S-58).
- Zmian zachowania krzyżówki i trybu Połącz.
- Niemieckich tekstów z góry. Dochodzą tylko wtedy, gdy `de` będzie już w rejestrze.

## Implementation Approach

Najpierw słowa i reguły, potem widok, na końcu mutacje i sprawdzenie. Odczytaj dostaje własny plik reguł `src/lib/clock/read-play.ts`, bo `play.ts` to reguły kreski, a stany obu gier nie mają wspólnych pól (GitHub 697 wskazywał `play.ts`; to świadoma różnica). Widok jest osobną parą komponentów obok `ClockPlay`. Plansza to HTML z tarczą w SVG, jak w makiecie, bo pionowy i poziomy układ różnią się kolejnością części, a nie skalą.

### Reguły gry

| Sytuacja                              | Zachowanie                                                                                                                                                                                                                           |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Pole godziny                          | 1–2 cyfry, najwyżej 12, a z „24 h” najwyżej 23. Zero na początku zastępuje następna cyfra („0”, „7” → „7”)                                                                                                                           |
| Pole minut                            | 1–2 cyfry, najwyżej 59. Zero na początku zostaje („0”, „5” → „05”)                                                                                                                                                                   |
| Koniec wpisu                          | Jedna cyfra minut dostaje zero z przodu. Puste pole zostaje puste                                                                                                                                                                    |
| „Gotowe” w godzinie                   | Zaznacza minuty tej samej tarczy, także gdy godzina jest pusta                                                                                                                                                                       |
| „Gotowe” w minutach                   | Zaznacza następną tarczę po kolei, z zawinięciem: złą (pole godziny) albo z pustym polem (pierwsze puste). Na końcu szukania sprawdza też tę samą tarczę. Gdy żadnej nie ma, zdejmuje zaznaczenie                                    |
| Stuknięcie zaznaczonego pola albo tła | Kończy wpis i zdejmuje zaznaczenie                                                                                                                                                                                                   |
| Stuknięcie małej tarczy               | Pokazuje tarczę i zaznacza jej godzinę. Stuknięcie bieżącej, która ma zaznaczone pole, nic nie zmienia                                                                                                                               |
| Pole z cyframi zaznaczone na nowo     | Pierwsza cyfra zastępuje całość, cofnięcie usuwa ostatnią                                                                                                                                                                            |
| Ta sama cyfra wpisana na nowo         | Nie jest zmianą: ✓ i ramka zostają, jak były                                                                                                                                                                                         |
| ✓                                     | Aktywny, gdy 12 pól ma cyfry i coś się zmieniło od sprawdzenia. Najpierw kończy wpis, potem porównuje liczby z `card.times`                                                                                                          |
| Złe sprawdzenie                       | `wrong` to numery złych tarcz. Pokazuje pierwszą z nich z zaznaczoną godziną                                                                                                                                                         |
| Zmiana pola złej tarczy               | Zdejmuje ramkę z tej tarczy, inne zostają                                                                                                                                                                                            |
| Komputer                              | Cyfry, Backspace, Delete. Enter to „gotowe”, bez zaznaczenia ✓, po pochwale nowa karta. ← → poprzednie i następne pole, ↑ ↓ to samo pole sąsiedniej tarczy, bez zawijania; bez zaznaczenia strzałka zaznacza godzinę bieżącej tarczy |

## Critical Implementation Details

- **Który widok zamontować.** `ClockGenerator` wybiera komponent po `modeId`, a nie po karcie. Gdy „Nowa karta” się nie uda, karty nie ma, a widok musi zostać zamontowany z `closed`, żeby `PlayShell` zdjął wpis historii.
- **Skupienie.** Pola i małe tarcze to przyciski HTML. Muszą zatrzymywać `pointerdown`, jak `DigitKeypad`, inaczej Enter po stuknięciu naciśnie pole zamiast „gotowe”.
- **Szybkie stuknięcia.** Zmiany stanu przez `setState((current) => …)`, jak w `CodingPlay`. Dwie cyfry przed renderem muszą się obie liczyć.
- **Układ poziomy.** `useWideBoardAspect` mierzy rodzica elementu `controls`, więc klawiaturę trzeba owinąć w element z `ref`, przekazany wprost jako `controls`.
- **Niski ekran w poziomie.** Klawiatura z ✓ 80 px potrzebuje 330 px wysokości, a telefon z paskami przeglądarki bywa niższy. W tym widoku ✓ w poziomie zmniejsza się z wysokością ekranu do 56 px, co wystarcza od ok. 306 px. Krzyżówka zostaje bez zmian.
- **Inne gałęzie.** Przed fazą 2 zmerguj `main` i sprawdź rejestr języków oraz stan S-72 i S-73. Nowy klucz jest potrzebny w każdym języku rejestru.

## Phase 1: Słowa i reguły gry

### Overview

PRD, indeks i glosariusz dostają nowe zasady, a kod czyste reguły gry z testami. Rodzic nie widzi jeszcze zmiany.

### Changes Required:

#### 1. PRD

**File**: `context/foundation/prd.md`

**Intent**: Zapisać zasadę w obowiązującym brzmieniu, według szkicu niżej i odpowiedzi na „Otwarte pytania”. Bez pomiarów, historii i odrzuconych wariantów.

**Contract**: Nowa US-53 po US-52 i FR-066 po ostatnim FR kart na ekranie. Zmiany w miejscach, które mówią, że Odczytaj nie ma gry: US-49 (pierwszy i ostatni punkt), „Karty na ekranie” (akapit „Kierunek”, tabela odpowiedzi, tabela zdań głośnika, akapit o złym sprawdzeniu, zdanie o polu stuknięcia 56 px z wyjątkiem 52 px dla klawisza klawiatury cyfr i małej tarczy), Non-Goals przy M-8 i „Po MVP”.

Szkic treści:

> ### US-53: Rodzic daje dziecku kartę „Zegar” w trybie Odczytaj do rozwiązania na ekranie
>
> - **Given** rodzic wygenerował kartę „Zegar” w trybie Odczytaj
> - **When** stuknie „Rozwiąż na ekranie” i poda urządzenie dziecku
> - **Then** dziecko wpisuje klawiaturą cyfr godzinę i minuty każdej z sześciu tarcz, sprawdza ✓, a za dobre rozwiązanie chwali je postać
>
> #### Acceptance Criteria
>
> - Widok pokazuje jedną dużą tarczę, a pod nią pola godziny i minut z dwukropkiem. Pasek sześciu małych tarcz z wpisanymi godzinami stoi nad tarczą, a w poziomie obok niej; stuknięcie małej tarczy ją pokazuje. Przy „24 h” między tarczą a polami stoi słowo pory dnia, jedyny tekst widoku.
> - Od otwarcia zaznaczone jest pole godziny pierwszej tarczy. „Gotowe” prowadzi z godziny do minut, a z minut do następnej tarczy z pustym polem albo oznaczonej jako zła; gdy takiej nie ma, zdejmuje zaznaczenie.
> - Pole przyjmuje najwyżej dwie cyfry. Klawisz cyfry, z której nie powstanie godzina ani minuta, jest nieaktywny: godzina do 12, przy „24 h” do 23, minuty do 59. Zakres nie zależy od odpowiedzi ani od poziomu. Jedna cyfra minut dostaje na koniec wpisu zero z przodu („5” → „05”).
> - Po zaznaczeniu pola, które ma już cyfry, pierwsza cyfra zastępuje całość, a cofnięcie usuwa ostatnią.
> - ✓ jest aktywny, gdy każde pole ma cyfrę. Sprawdzenie porównuje godziny z odpowiedzią karty (US-33, US-34): bez „24 h” 1:00–12:59, z „24 h” godzina 24-godzinna zgodna z porą dnia.
> - Zła tarcza ma bordową ramkę wokół obu pól i na małej tarczy, bez wskazania, czy zła jest godzina, czy minuty, i bez dobrej odpowiedzi. Widok pokazuje pierwszą złą tarczę. Zmiana jej pola zdejmuje ramkę.
> - Klawiatura nie zasłania tarczy ani pól. Mała tarcza i klawisz mają co najmniej 52 px.
> - W trybie Dorysuj „Rozwiąż na ekranie” jest ukryte.
> - Wiersz karty na stronie „Jak to działa” wspomina o grze w obu trybach.

> - FR-066: Rodzic może dać dziecku kartę „Zegar” w trybie Odczytaj do rozwiązania na ekranie: dziecko wpisuje klawiaturą cyfr godzinę i minuty wskazane na tarczy, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Priority: must-have
>   > Socrates: Counter-argument considered: wpisanie godziny ćwiczy pisanie cyfr, więc ekran zabiera ćwiczenie. Resolution: kept; karta ćwiczy odczyt zegara, a zapis cyfr jest kosztem, jak w krzyżówce matematycznej.

Wiersze tabel „Karty na ekranie”:

> | Zegar (Odczytaj) | godzina i minuty z klawiatury cyfr w dwóch polach pod tarczą | każde pole ma cyfrę | nie (cyfry powtarzają się) |
>
> | Zegar (Odczytaj) | z kartki: „Która godzina? Wpisz pod zegarem.” |

#### 2. Indeks PRD

**File**: `context/foundation/prd-index.md`

**Intent**: Orientacja bez otwierania PRD.

**Contract**: W wierszu „Karty na ekranie” „Zegar Połącz” zmienia się na „Zegar Połącz i Odczytaj”, a zakres US na US-43–53.

#### 3. Glosariusz

**File**: `context/domain/glossary/karty-na-ekranie.md`

**Intent**: Nazwać części widoku, zanim powstanie kod.

**Contract**: Nowe pojęcia: „Pole godziny, pole minut” (`ClockReadPart`: `"hours"`, `"minutes"`) i „Pasek tarcz” z „małą tarczą” (`ClockDialStrip`; nie „miniatura”, bo to obrazek w katalogu). „Klawiatura cyfr”: limity pola podaje karta (krzyżówka trzy cyfry, zegar dwie i zakres), a „gotowe” w zegarze prowadzi dalej.

#### 4. Limity pola w regułach wpisu

**File**: `src/lib/play/digit-entry.ts`, `src/lib/play/digit-entry.test.ts`

**Intent**: Klawiatura ma dalej nie znać kart, ale przyjmować limity pola.

**Contract**: Typ `DigitLimits` z polami `maxDigits`, `max` (opcjonalne) i `leadingZero: "replaced" | "kept"`. `typeDigit` i `canType` dostają opcjonalny ostatni argument z limitami, a bez niego działają jak dziś. Nowa `acceptsDigit(text, digit, replace, limits)` mówi o jednej cyfrze: wynik mieści się w limitach i zmienia pole; z `replace` wystarczy, że się mieści. Dotychczasowe testy przechodzą bez zmian.

#### 5. Reguły gry Odczytaj

**File**: `src/lib/clock/read-play.ts` (nowy), `src/lib/clock/read-play.test.ts` (nowy), `package.json` (skrypt `test`)

**Intent**: Czyste funkcje na niezmiennym stanie według tabeli „Reguły gry”.

**Contract**: `ClockReadPlayState` ma `entries` (dla każdej tarczy `hours` i `minutes` jako cyfry, `""` gdy puste), `dial` (pokazana tarcza), `part` (`"hours" | "minutes" | null`), `replace`, `dirty`, `solved`, `wrong` i `h24`. Eksporty: `startPlay(card)` (błąd dla trybu innego niż `odczytaj`), `tapField`, `tapDial`, `tapOutside`, `typeDigit`, `acceptsDigit`, `eraseDigit`, `finishEntry`, `pressKey(state, card, key)`, `canCheck`, `checkPlay(state, card)`, `playInProgress`.

#### 6. Klawisze wyłączane osobno

**File**: `src/components/DigitKeypad.tsx`, `src/components/MathCrosswordPlay.tsx`

**Intent**: Klawiatura ma umieć wyłączyć pojedynczą cyfrę.

**Contract**: `digitsDisabled: boolean` zastępuje `digitDisabled: (digit: string) => boolean`. Krzyżówka podaje funkcję, która dla każdej cyfry zwraca to samo co dziś.

### Success Criteria:

#### Automated Verification:

- Testy reguł wpisu i gry są zielone: `npm test`
- Lint, typy i zależności są zielone: `npm run lint`, `npx astro check`, `npm run depcruise`
- E2E krzyżówki przechodzą bez zmian w testach: `npx playwright test math-crossword-on-screen`

#### Manual Verification:

- Reguły w `read-play.ts` zgadzają się z US-53 punkt po punkcie
- `/10x-impl-review` fazy 1 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR

**Implementation Note**: Po fazie zatrzymaj się na potwierdzenie użytkowniczki.

---

## Phase 2: Widok gry

### Overview

Przycisk, plansza, głośnik, teksty i e2e. Po tej fazie dziecko może grać na stagingu.

### Changes Required:

#### 1. Plansza

**File**: `src/components/ClockReadPlayBoard.tsx` (nowy)

**Intent**: Wariant A z makiety: pasek tarcz, duża tarcza, słowo pory dnia przy „24 h” i pola z dwukropkiem.

**Contract**: Dostaje kartę, stan i funkcje dla pola, małej tarczy i tła. Tarczę rysuje `ClockDialFace` z kreskami minut według poziomu, liczoną raz na tarczę. Mała tarcza to osobny prosty rysunek bez liczb, z tymi samymi kątami `hourAngle` i `minuteAngle`. Kolory z tokenów, klasy przez `cn()`. Zła tarcza: ciągła zaokrąglona ramka `border-destructive` wokół pól i małej tarczy. Bordowa ramka i ramka zaznaczenia są widoczne naraz. Duża tarcza jest największa, jaka się mieści, do 460 px.

Atrybuty dla e2e: `data-card-key`, `data-dial-thumb`, `data-answer`, `data-field`, `data-entry`, `data-selected`, `data-wrong`, `data-part-of-day`.

#### 2. Widok gry

**File**: `src/components/ClockReadPlay.tsx` (nowy)

**Intent**: Spiąć reguły, planszę, klawiaturę, ✓ i głośnik w `PlayShell`, wzorem `ClockPlay` i `CodingPlay`.

**Contract**: Te same właściwości co `ClockPlay`, `contentProps` z `data-clock-read-play`, `nextLabel` „Nowa karta”, `boardAspect` z `useWideBoardAspect`, `speech` z `clockModeById("odczytaj").instructionKey`.

#### 3. Wpięcie na stronie

**File**: `src/components/ClockGenerator.tsx`

**Intent**: Przycisk w Odczytaj i Połącz, właściwy widok dla trybu.

**Contract**: `onPlay` jest `undefined` tylko dla `dorysuj`. Komponent gry wynika z `modeId`.

Odczytaj jest trybem domyślnym, więc przycisk zobaczy teraz każdy, kto wejdzie na stronę zegara. Na telefonie zajmuje osobny rząd pod Generuj i Drukuj, jak na innych kartach z grą. Test strony zegara w `tests/e2e/phone-layout.spec.ts` ma sprawdzać też ten przycisk.

#### 4. Teksty

**File**: `src/i18n/messages/{pl,en}/play.ts`, `src/i18n/messages/{pl,en}/pages.ts` i te same pliki każdego innego języka z rejestru

**Intent**: Nazwy dostępne pól i zdanie o grze w trybie odczytywania.

**Contract**: Dwa nowe klucze (propozycja, angielski do sprawdzenia z resztą tłumaczenia S-72):

| Klucz               | pl                                  | en                                      |
| ------------------- | ----------------------------------- | --------------------------------------- |
| `play.clockHours`   | „Tarcza {number}, godzina: {value}” | „Clock face {number}, hour: {value}”    |
| `play.clockMinutes` | „Tarcza {number}, minuty: {value}”  | „Clock face {number}, minutes: {value}” |

Puste pole używa `play.empty`, mała tarcza `play.dial`. `card.zegar.description` mówi o grze w trybach odczytywania i łączenia.

`scripts/translation-review.mjs:32` wymienia polecenia z kartki, które czyta głośnik. Dopisz tam polecenie trybu `odczytaj`, żeby arkusz tłumaczeń oznaczał je jako czytane na głos.

#### 5. Testy zdania głośnika

**File**: `src/lib/play/screen-instructions.test.ts`, `tests/e2e/play-speaker.spec.ts`, `tests/e2e/english-play.spec.ts`

**Intent**: Pilnować, że Odczytaj czyta zdanie z kartki, a nie zdanie trybu Połącz.

**Contract**: Wiersz „Zegar Odczytaj” z `screen: false` i zdaniem w każdym języku. Liczba zdań i wzorzec nazwy karty uwzględniają drugi tryb zegara. W e2e osobne wiersze dla obu trybów, po polsku i po angielsku.

#### 6. E2E przepływu

**File**: `tests/e2e/clock-read-on-screen.spec.ts` (nowy), `tests/e2e/clock-on-screen.spec.ts`

**Intent**: Sprawdzić grę od przycisku do nowej karty.

**Contract**: Nowy plik w projekcie `chromium`:

- wpis klawiszami i klawiaturą komputera, w tym Enter zaraz po stuknięciu pola
- „0”, „5” → „05” i dopełnienie zera
- nieaktywne cyfry bez „24 h” i z „24 h”
- złe sprawdzenie i poprawka przez kolejne złe tarcze, bez dobrej odpowiedzi w widoku
- pochwała i nowa karta z tym samym poziomem i „24 h”
- pora dnia tylko przy „24 h”, poza nią żadnego słowa w widoku
- wyjście z pytaniem „Gra trwa. Wyjść?” i bez, brak zapisu w `localStorage`, brak widoku gry w druku

W `clock-on-screen.spec.ts` test przycisku: jest w Odczytaj i Połącz, a w Dorysuj go nie ma.

#### 7. E2E układu

**File**: `tests/e2e/clock-read-on-screen-layout.spec.ts` (nowy)

**Intent**: Klawiatura nie zasłania tarczy, a minuty dają się odczytać.

**Contract**: Poziomy 1 i 5, z „24 h” i bez, na czterech projektach CI, a na `phone-360` także 780×360, 740×310 i 360×640. Wszystkie części mieszczą się w oknie i nie nachodzą na siebie. Klawisz i mała tarcza mają co najmniej 52 px, pole i ✓ co najmniej 56 px. Duża tarcza ma co najmniej 300 px na 360×780, 220 px na 780×360 i 170 px na 740×310 i 360×640. Głośnik sprawdza `expectSpeakerClear`. Pory dnia w każdym języku mieszczą się w szerokości planszy.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe, w tym kompletność słowników, są zielone: `npm test`
- Lint, typy, zależności i build są zielone: `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build`
- E2E nowej gry są zielone na projektach CI z wolnym `E2E_PORT`: `npx playwright test clock-read-on-screen`
- Regresja jest zielona: `npx playwright test clock math-crossword-on-screen play-speaker english how-it-works catalog phone card-settings`

#### Manual Verification:

- Strona „Zegar” na telefonie: „Rozwiąż na ekranie” stoi w osobnym rzędzie pod Generuj i Drukuj, a karta jest widoczna
- Widok na telefonie w pionie i w poziomie wygląda jak zatwierdzona makieta
- Na Poziomie 5 minuty da się odczytać z tarczy na telefonie
- Głośnik czyta „Która godzina? Wpisz pod zegarem.” na telefonie
- `/10x-impl-review` fazy 2 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR

**Implementation Note**: Po fazie zatrzymaj się na potwierdzenie użytkowniczki.

---

## Phase 3: Mutacje i próba z dzieckiem

### Overview

Sprawdzić, czy testy łapią błędy reguł, i czy dziecko rozumie widok.

### Changes Required:

#### 1. Zakres mutacji

**File**: `stryker/on-screen-clock.config.json`, w razie potrzeby `src/lib/clock/read-play.test.ts` i `src/lib/play/digit-entry.test.ts`

**Intent**: Ocenić testy reguł, które decydują o dobrej i złej odpowiedzi.

**Contract**: Zakres `on-screen-clock` obejmuje też `read-play.ts` z jego testem. `digit-entry.ts` jest już w zakresie `on-screen-math-crossword`, więc go nie dubluj. Uruchom oba zakresy po kolei, każdy zawężony do jednego pliku. Każdego ocalałego mutanta obejrzyj osobno i dopisz asercję tylko wtedy, gdy oznacza błąd widoczny dla dziecka. Wynik trafia do `reviews/stryker-results.md`.

#### 2. Plan testów

**File**: `context/foundation/test-plan.md`

**Intent**: Ryzyka i wyniki mają znać nowy tryb.

**Contract**: Ryzyko 24 mówi o limitach pola zamiast „więcej niż trzy cyfry” i o zgubionym zerze w minutach. Opis kart na ekranie i tabela mutacji mają tryb Odczytaj.

#### 3. Próba z dzieckiem

**File**: `context/changes/clock-read-on-screen/change.md`

**Intent**: Zapisać, co trzeba zmienić, zanim zmiana trafi do archiwum.

**Contract**: Notatka z próby na stagingu: czy dziecko rozumie „gotowe” (↵), pasek tarcz, nieaktywne cyfry i bordową ramkę. Zmiana zasady wraca do PRD.

### Success Criteria:

#### Automated Verification:

- Mutacje reguł gry się kończą, a wynik jest w `reviews/stryker-results.md`: `npm run mutate:on-screen-clock -- --mutate "src/lib/clock/read-play.ts"`
- Mutacje reguł wpisu się kończą, a wynik jest w tym samym pliku: `npm run mutate:on-screen-math-crossword -- --mutate "src/lib/play/digit-entry.ts"`
- Testy i lint są zielone: `npm test`, `npm run lint`

#### Manual Verification:

- Dziecko rozwiązało na stagingu kartę na swoim poziomie, a wnioski są w `change.md`
- Safari na iPhonie i Chrome na Androidzie: gra działa w pionie i w poziomie bez przewijania
- `/10x-impl-review` fazy 3 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR

---

## Phase 4: Poprawki po próbie na telefonie

### Overview

Uwagi użytkowniczki z 2026-12-26 (`change.md`), zatwierdzone na `makieta-2.html`. Ta faza zastępuje część zasad z „Reguł gry” i układ z fazy 2. Reguła w mocy jest w PRD, US-53.

### Changes Required:

#### 1. Reguły gry

**File**: `src/lib/clock/read-play.ts` i test

**Intent**: Pełna godzina sama prowadzi do minut, a dziecko może wrócić i przejść do sąsiedniej tarczy.

**Contract**: `typeDigit` zaznacza minuty, gdy po godzinie nie zmieści się żadna cyfra; zakres jest ten sam dla każdej tarczy, więc niczego nie zdradza. `eraseDigit` w pustych minutach wraca do godziny. `canErase`, `canFinish` (wyłączone w pustych minutach), `canTurn` i `turnDial` (bez zawijania).

#### 2. Klawiatura cyfr

**File**: `src/components/DigitKeypad.tsx`

**Intent**: W „Zegarze” ostatni klawisz to →, bo prowadzi dalej, a w poziomie klawisze stoją w dwóch rzędach. Krzyżówka zostaje bez zmian.

**Contract**: Opcjonalne propsy z domyślnym zachowaniem krzyżówki.

#### 3. Jeden głos widoku

**File**: `src/hooks/usePlaySpeech.ts`, `src/components/PlayShell.tsx`

**Intent**: Głośnik polecenia i głośnik pory dnia nie czytają naraz, a każdy pokazuje tylko swoje czytanie.

**Contract**: Kontekst `usePlaySpeech` z jednym `useInstructionSpeech` powłoki. Przerywanie (okienko, wyjście, nowa karta) zostaje w powłoce i obejmuje oba.

#### 4. Układ

**File**: `src/components/PlayShell.tsx`, `ClockReadPlay.tsx`, `ClockReadPlayBoard.tsx`, `src/styles/global.css`

**Intent**: W poziomie i na komputerze jeden zwarty blok na środku; strzałki przy tarczy, w pionie przy brzegach ekranu.

**Contract**: Powłoka przyjmuje opcjonalne klasy swoich części, inne karty wyglądają jak dotąd. Wariant `play-roomy` dla dużych ekranów.

#### 5. Strona „Jak to działa” i zasady prywatności

**File**: `src/i18n/messages/{pl,en}/how-it-works.ts`, `AGENTS.md`, PRD, słownik domeny

**Intent**: Rodzic wie, że do usługi głosu może trafić też słowo pory dnia.

**Contract**: Zdania w obu językach i odświeżony arkusz `translation-review.md`.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe są zielone: `npm test`
- Lint, typy, zależności i build są zielone: `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build`
- E2E gry są zielone na projektach CI z wolnym `E2E_PORT`: `npx playwright test clock-read-on-screen`
- Regresja jest zielona: `npx playwright test clock math-crossword-on-screen coding play-speaker english how-it-works catalog phone card-settings`

#### Manual Verification:

- Widok na telefonie w poziomie i na komputerze wygląda jak zatwierdzona makieta 2
- Głośnik przy porze dnia czyta słowo na telefonie
- `/10x-impl-review` fazy 4 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR

---

## Testing Strategy

### Unit Tests:

- Limity pola: „05”, „00”, „60”, „7” + „0” w godzinie, „1” + „2” i „1” + „3” bez „24 h”, „2” + „3” i „2” + „4” z „24 h”. Limity domyślne dają wyniki krzyżówki.
- Droga „gotowe” przez całą kartę, przez puste pola po pominięciu tarczy i przez złe tarcze po ✓, z zawinięciem.
- Na kartach z generatora, na każdym poziomie, z „24 h” i bez: wpisanie cyfr z `formatClockTime` rozwiązuje kartę, a zmiana jednej tarczy daje dokładnie jej numer w `wrong`. Godziny o 12 większe przy „24 h” są złe.
- ✓ przy pustym polu, po sprawdzeniu bez zmian i po wpisaniu tej samej cyfry jest nieaktywny.
- Rozwiązana karta nie przyjmuje zmian.

### Integration Tests:

- E2E przepływu i układu z fazy 2 oraz regresja trybu Połącz i krzyżówki.

### Manual Testing Steps:

1. Na telefonie otwórz „Zegar”, Poziom 1, Odczytaj, stuknij „Rozwiąż na ekranie”.
2. Wpisz sześć godzin samą klawiaturą widoku, jedną źle. Stuknij ✓.
3. Popraw złą tarczę, stuknij ✓, obejrzyj pochwałę i stuknij „Nowa karta”.
4. Powtórz na Poziomie 5 z „24 h”, w poziomie.
5. Wpisz jedną cyfrę i stuknij strzałkę wyjścia. Okienko ma zapytać.

## Performance Considerations

Tarcza na Poziomie 5 ma 60 kresek i 12 liczb. Rysuj ją raz na tarczę (`useMemo`), żeby wpisanie cyfry jej nie rysowało.

## Migration Notes

Brak danych do migracji: gra niczego nie zapisuje, a ustawienia karty się nie zmieniają.

## References

- Makieta: `context/changes/clock-read-on-screen/makieta.html`, zrzuty w `zrzuty/`
- Research: `context/changes/clock-read-on-screen/research.md`
- Wzorce: `src/components/ClockPlay.tsx`, `src/components/CodingPlay.tsx`, `src/lib/math-crossword/play.ts`
- Decyzje krzyżówki: `context/archive/2026-12-14-math-crossword-on-screen/mockup-decisions.md`
- GitHub 697, roadmapa S-78

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Słowa i reguły gry

#### Automated

- [x] 1.1 Testy reguł wpisu i gry są zielone: `npm test` — d69bdb77
- [x] 1.2 Lint, typy i zależności są zielone: `npm run lint`, `npx astro check`, `npm run depcruise` — d69bdb77
- [x] 1.3 E2E krzyżówki przechodzą bez zmian w testach: `npx playwright test math-crossword-on-screen` — d69bdb77

#### Manual

- [x] 1.4 Reguły w `read-play.ts` zgadzają się z US-53 punkt po punkcie — d69bdb77
- [x] 1.5 `/10x-impl-review` fazy 1 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR — d69bdb77

### Phase 2: Widok gry

#### Automated

- [x] 2.1 Testy jednostkowe, w tym kompletność słowników, są zielone: `npm test` — 4e883a8c
- [x] 2.2 Lint, typy, zależności i build są zielone: `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build` — 4e883a8c
- [x] 2.3 E2E nowej gry są zielone na projektach CI z wolnym `E2E_PORT`: `npx playwright test clock-read-on-screen` — 4e883a8c
- [x] 2.4 Regresja jest zielona: `npx playwright test clock math-crossword-on-screen play-speaker english how-it-works catalog phone card-settings` — 4e883a8c

#### Manual

- [x] 2.5 Strona „Zegar” na telefonie: „Rozwiąż na ekranie” stoi w osobnym rzędzie pod Generuj i Drukuj, a karta jest widoczna
- [ ] 2.6 Widok na telefonie w pionie i w poziomie wygląda jak zatwierdzona makieta
- [x] 2.7 Na Poziomie 5 minuty da się odczytać z tarczy na telefonie
- [x] 2.8 Głośnik czyta „Która godzina? Wpisz pod zegarem.” na telefonie
- [x] 2.9 `/10x-impl-review` fazy 2 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR — 4e883a8c

### Phase 3: Mutacje i próba z dzieckiem

#### Automated

- [x] 3.1 Mutacje reguł gry się kończą, a wynik jest w `reviews/stryker-results.md`: `npm run mutate:on-screen-clock -- --mutate "src/lib/clock/read-play.ts"` — 181e80eb
- [x] 3.2 Mutacje reguł wpisu się kończą, a wynik jest w tym samym pliku: `npm run mutate:on-screen-math-crossword -- --mutate "src/lib/play/digit-entry.ts"` — 181e80eb
- [x] 3.3 Testy i lint są zielone: `npm test`, `npm run lint` — 181e80eb

#### Manual

- [ ] 3.4 Dziecko rozwiązało na stagingu kartę na swoim poziomie, a wnioski są w `change.md`
- [ ] 3.5 Safari na iPhonie i Chrome na Androidzie: gra działa w pionie i w poziomie bez przewijania
- [x] 3.6 `/10x-impl-review` fazy 3 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR — 181e80eb

### Phase 4: Poprawki po próbie na telefonie

#### Automated

- [x] 4.1 Testy jednostkowe są zielone: `npm test` — c7b9cae6
- [x] 4.2 Lint, typy, zależności i build są zielone: `npm run lint`, `npx astro check`, `npm run depcruise`, `npm run build` — c7b9cae6
- [x] 4.3 E2E gry są zielone na projektach CI z wolnym `E2E_PORT`: `npx playwright test clock-read-on-screen` — c7b9cae6
- [x] 4.4 Regresja jest zielona: `npx playwright test clock math-crossword-on-screen coding play-speaker english how-it-works catalog phone card-settings` — c7b9cae6

#### Manual

- [ ] 4.5 Widok na telefonie w poziomie i na komputerze wygląda jak zatwierdzona makieta 2
- [ ] 4.6 Głośnik przy porze dnia czyta słowo na telefonie
- [x] 4.7 `/10x-impl-review` fazy 4 jest zapisany w `reviews/`, a trafne uwagi poprawione przed PR — c7b9cae6
