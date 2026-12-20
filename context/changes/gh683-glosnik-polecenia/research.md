---
date: 2026-12-20T01:03:13+01:00
researcher: Claude (Opus 5.5) dla drpc1
git_commit: 55876810db165ef95c0d14e4b100a75ec1ae6a0a
branch: main
repository: printo-kids
topic: "Głośnik w widoku gry czyta polecenie karty na głos, na 10 kartach na ekranie (GitHub 683)"
tags: [research, karty-na-ekranie, PlayShell, speechSynthesis, polecenie, prywatnosc]
status: complete
last_updated: 2026-12-20
last_updated_by: Claude (Opus 5.5)
---

# Research: głośnik czyta polecenie karty (GitHub 683)

**Date**: 2026-12-20T01:03:13+01:00
**Researcher**: Claude (Opus 5.5) dla drpc1
**Git Commit**: 55876810db165ef95c0d14e4b100a75ec1ae6a0a
**Branch**: main
**Repository**: printo-kids

## Research Question

Co trzeba wiedzieć przed planem, żeby w widoku gry wszystkich 10 kart na ekranie (sudoku, Kto ma więcej, Który nie pasuje, Od najmniejszego, Sekwencje, Cienie, Zegar Połącz, Krzyżówka matematyczna, Kodowanie, Labirynt liczbowy) dodać przycisk z ikoną głośnika, który czyta polecenie karty (to samo zdanie co w dymku na kartce) przez `speechSynthesis` po polsku. Pytania: skąd brać tekst, gdzie postawić przycisk, jak go zatrzymywać, co mówią PRD i wcześniejsze decyzje, jak testować i jak synteza mowy zachowuje się w docelowych przeglądarkach.

## Summary

1. **Prywatność to warunek blokujący, nie szczegół.** PRD Open Questions 26 (`context/foundation/prd.md:1751`) każe przed planem sprawdzić, czy synteza mowy nie wysyła tekstu poza urządzenie, a NFR mówi, że widok gry „nie wysyła niczego poza urządzenie” (`prd.md:1133`). Według źródeł zewnętrznych (sekcja „Synteza mowy w przeglądarkach”) polskie głosy domyślnie oferowane przez Chrome („Google polski”) i Edge („Microsoft Zofia/Marek Online (Natural)”) mają `localService: false`, czyli są głosami sieciowymi. Lokalne polskie głosy to m.in. Apple „Zosia” (`localService: true`) i głosy Windows (Paulina, Adam), które trzeba zwykle doinstalować. Wniosek: przycisk pokazuje się tylko przy polskim głosie z `localService === true`; bez niego jest ukryty. Skutek: w Chrome i Edge bez lokalnego polskiego głosu systemu przycisku nie będzie.
2. **Tekst polecenia nie ma jednej funkcji.** Każda karta składa zdanie sama w swoim `*Sheet.tsx` / `*Generator.tsx`. Najbliższy katalog to `allPlainInstructions()` (`src/lib/sheet/card-instructions.ts:146-164`), ale zwraca wejście układu (`text`/`lines`, rozmiar, strona), a nie zdanie. Tekst zależy od ustawień tylko w trzech kartach z dziesięciu: Kodowanie (poziom i tryb, `src/lib/coding/levels.ts:158-160`), Labirynt liczbowy (poziom, `src/lib/number-maze/levels.ts:28,96,109`) i Zegar (tryb, na ekranie tylko `polacz`, `src/lib/clock/levels.ts:128`). Każdy widok gry dostaje `card`, z którego te wejścia wynikają.
3. **Dwie karty mają zdanie, które źle się czyta na głos:** „Wskaż <, > lub =.” (`src/lib/money/sheet.ts:48`) i liczby z wielokropkiem w Labiryncie liczbowym („1, 2, 3…”, „co 2: 2, 4, 6…”, „co 5: 5, 10, 15…”). Kilka zdań opisuje pracę ołówkiem („Zakreśl go”, „Ponumeruj … Cyfrą albo kropkami”), a na ekranie dziecko stuka albo przeciąga. To decyzja produktowa: czytać zdanie z kartki dosłownie czy mieć wersję mówioną.
4. **Miejsce na przycisk jest w prawym górnym rogu `PlayShell`.** W pionie pierwszy rząd siatki ma tylko strzałkę wyjścia 44 px (`src/components/PlayShell.tsx:196-203`), więc przycisk 44 px po prawej nie zmienia wysokości rzędu. W poziomie strzałka jest `absolute` (`PlayShell.tsx:198-199`), więc przycisk `absolute` w prawym górnym rogu nie zmienia siatki. Ryzyko w poziomie: kolumna sterowania jest wyśrodkowana pionowo (`PlayShell.tsx:220`), a paleta Sekwencji sięga do `calc(100dvh - 104px)` (`src/components/SequencePlay.tsx:189`), więc na niskim ekranie może nachodzić na róg. Przycisku nie wolno wkładać do kolumny `controls`, bo `useWideBoardAspect` mierzy tę kolumnę w Kodowaniu (`PlayShell.tsx:216-217`, `src/hooks/useWideBoardAspect.ts:112-130`).
5. **Zatrzymanie czytania ma jedno pewne miejsce: odmontowanie powłoki.** Wyjście (strzałka, Wstecz, `closed`) kończy się odmontowaniem `PlayShell` przez rodzica, więc sprzątanie w efekcie komponentu przycisku osadzonego w powłoce obejmuje te drogi. Nowa karta nie odmontowuje powłoki: zmienia klucz karty, który widzi tylko każdy `*Play.tsx` (wzór `shownKey`, np. `src/components/SudokuPlay.tsx:51-55`). Jeśli powłoka dostanie tekst polecenia jako prop, zmiana tekstu albo karty da sygnał do przerwania.
6. **Testy:** w `tests/e2e` nikt jeszcze nie podmienia `speechSynthesis`. `page.addInitScript` jest już używane, głównie do localStorage (np. `tests/e2e/coding-reprint.spec.ts:11`). Headless Chromium w CI zwykle nie ma głosów, więc atrapa w `addInitScript` jest konieczna, a nie opcjonalna. Testy jednostkowe trzeba ręcznie dopisać do skryptu `test` w `package.json:12` (lista plików, bez globu).

## Detailed Findings

### Tekst polecenia na każdej karcie

Widoki gry nie pokazują dziś żadnego polecenia. Każdy dostaje `card`, `characterSrc`, `onNewCard`/`onNewBoard` i `onClose` (np. `src/components/SudokuPlay.tsx:30-44`, `MoneyPlay.tsx:29-43`).

| Karta (id)                           | Źródło tekstu                                                                                                                                                                                                                                            | Zależy od                                                               | Gdzie rysowane na kartce                                              | Uwagi do czytania na głos                                                                                           |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Sudoku (`sudoku`)                    | `SUDOKU_SHEET.instructionLines` (`src/lib/sudoku/sheet.ts:12`): „Uzupełnij puste pola.” + „Nic się nie powtarza w rzędzie, kolumnie i bloku.”                                                                                                            | nic (rozmiar, poziom, „Kształty / Cyfry” nie zmieniają tekstu)          | `SudokuGenerator.tsx:254-263` (dymek łączy linie `join(" ")`, `:260`) | proza                                                                                                               |
| Kto ma więcej (`pieniadze`)          | `MONEY_SHEET.instructionLines` (`src/lib/money/sheet.ts:48`): „Gdzie jest więcej pieniędzy?” + „Wskaż <, > lub =.”; `INSTRUCTION_TEXT` w `MoneyGenerator.tsx:33`                                                                                         | nic (waluta i poziom nie zmieniają tekstu)                              | `MoneyGenerator.tsx:238-247`                                          | **symbole `<`, `>`, `=`** czytają się źle                                                                           |
| Który nie pasuje (`niepasuje`)       | `ODD_ONE_OUT_SHEET.instructionLines` (`src/lib/odd-one-out/sheet.ts:37`): „Który nie pasuje?” + „Zakreśl go.”; `INSTRUCTION_TEXT` w `OddOneOutGenerator.tsx:30`                                                                                          | nic                                                                     | `OddOneOutGenerator.tsx:190-199`                                      | „Zakreśl” to ołówek; na ekranie dziecko stuka                                                                       |
| Od najmniejszego (`odnajmniejszego`) | `SIZE_ORDER_SHEET.instruction` (`src/lib/size-order/sheet.ts:23`): „Ponumeruj od najmniejszego. Cyfrą albo kropkami.”                                                                                                                                    | nic                                                                     | `SizeOrderSheet.tsx:48-57`                                            | na ekranie dziecko przestawia obrazki, nie numeruje                                                                 |
| Sekwencje (`sekwencje`)              | `SEQUENCE_SHEET.instructionText` (`src/lib/sequence/sheet.ts:11`): „Co pasuje w puste pole? Uzupełnij.”                                                                                                                                                  | nic                                                                     | `SequenceGenerator.tsx:200-209`                                       | proza                                                                                                               |
| Cienie (`cienie`)                    | `SHADOWS_SHEET.instruction` (`src/lib/shadows/sheet.ts:18`): „Połącz każdy obrazek z jego cieniem.”                                                                                                                                                      | nic                                                                     | `ShadowsSheet.tsx:47-56`                                              | proza                                                                                                               |
| Zegar (`zegar`)                      | `CLOCK_MODES[].instruction`; na ekranie tylko `polacz` (`src/lib/clock/levels.ts:128`): „Połącz zegar z tą samą godziną.”                                                                                                                                | tryb (`card.mode`); `ClockPlay` zawęża do `polacz` (`ClockPlay.tsx:43`) | `ClockSheet.tsx:66-93`                                                | proza                                                                                                               |
| Krzyżówka matematyczna (`krzyzowka`) | `MATH_CROSSWORD_SHEET.instruction` (`src/lib/math-crossword/sheet.ts:19`): „Uzupełnij krzyżówkę. Działania czytaj w prawo i w dół.”                                                                                                                      | nic                                                                     | `MathCrosswordSheet.tsx:73-82`                                        | proza                                                                                                               |
| Kodowanie (`kodowanie`)              | `codingInstruction(level, mode)` (`src/lib/coding/levels.ts:158-160`), teksty w `CODING_MODES` (`:135-143`)                                                                                                                                              | poziom (`grouped` tylko na Poziomie 4) i tryb                           | `CodingSheet.tsx:35-66`                                               | proza; trzy różne zdania: Zapisz (`:135`), Zapisz Poziom 4 (`:136`), Wykonaj (`:142-143`, to samo w obu wariantach) |
| Labirynt liczbowy (`liczby`)         | `NUMBER_MAZE_LEVELS[].instruction` (`src/lib/number-maze/levels.ts`): `BY_ONE` „Idź po liczbach 1, 2, 3… od startu do mety.” (`:28`, Poziomy 1–4), „Licz co 2: 2, 4, 6… od startu do mety.” (`:96`), „Licz co 5: 5, 10, 15… od startu do mety.” (`:109`) | poziom (`card.levelId`)                                                 | `NumberMazeSheet.tsx:32-58`                                           | **cyfry, dwukropek i „…”** (U+2026)                                                                                 |

- `CodingPlay` już liczy `codingLevelById(playCard.level)` (`CodingPlay.tsx:114`), a `NumberMazePlay` importuje `numberMazeLevelById` (`NumberMazePlay.tsx:7`). Obie karty mają więc pod ręką to, czego potrzeba do zdania.
- Dymek na kartce dzieli tekst na zdania tylko po `.?!` i białym znaku (`src/lib/sheet/speech.ts:57-59`), a `PlainInstruction` może łamać inaczej (`src/lib/sheet/plain-instruction.ts:43-62`). Łamanie linii różni się między wariantami, słowa nie.
- `src/lib/plain-instruction-cards.test.ts` sprawdza, że każda karta poza labiryntem jest w `allPlainInstructions()` i mieści się między marginesami. Nie sprawdza mowy.
- Trzy karty (sudoku, Kto ma więcej, Który nie pasuje) trzymają stałą łączoną `join(" ")` w komponencie generatora (`MoneyGenerator.tsx:33`, `OddOneOutGenerator.tsx:30`, `SudokuGenerator.tsx:260`), a nie w `src/lib`. Wspólna funkcja polecenia dla widoku gry musiałaby przenieść łączenie do `src/lib/<karta>/sheet.ts` albo do nowego modułu.

### Powłoka widoku gry i miejsce na przycisk

- `PlayShell` to pełnoekranowe okno radix (`src/components/PlayShell.tsx:165-240`). Treść to siatka `fixed inset-0` z marginesem `max(6px, safe-area)` (`:186-188`).
  - Pion: `grid-rows-[auto_minmax(0,1fr)_auto]` (`:189`): rząd 1 strzałka, rząd 2 plansza, rząd 3 sterowanie i ✓.
  - Poziom (`play-wide` = `(orientation: landscape) and (min-aspect-ratio: 5/4)`, `src/styles/global.css:6`): trzy kolumny albo dwie przy `controlsBeside` (`PlayShell.tsx:190-192`).
- Rząd 1 ma tylko owijkę strzałki `self-start justify-self-start` (`:196-203`) z `PlayExitButton` `size-11` (`src/components/PlayExitButton.tsx:21`). W żadnym z 10 widoków nic innego tam nie stoi, bo `PlayShell` nie ma takiego slotu.
- Kolumna `controls` + `action` jest jedna (`PlayShell.tsx:218-232`). Komentarz `:216-217` zabrania wstawiania owijek, bo `useWideBoardAspect` (Kodowanie) mierzy rodzica `controls` i rodzica kolumny (`src/hooks/useWideBoardAspect.ts:112-113`), szerokość kolumny (`:125-130`) i obserwuje jej zmiany (`:144-148`). Przycisk w tej kolumnie zmieniłby proporcje planszy Kodowania.
- Wzór przycisku drugiego rzędu: „Cała plansza” w krzyżówce, `size-12`, `bg-card border-border text-foreground rounded-full border-2 shadow-md`, z `onPointerDown` (stopPropagation i preventDefault), żeby fokus został w widoku i Enter dalej działał (`src/components/MathCrosswordPlayBoard.tsx:279-302`). `PlayExitButton` zatrzymuje Enter i spację w `onKeyDown` (`PlayExitButton.tsx:15-19`). Przycisk głośnika potrzebuje tego samego, bo Enter w widoku gry to ✓ albo „Nowa …” (np. `SudokuPlay.tsx:111-113`).
- Ryzyko nachodzenia w poziomie (wniosek z klas CSS, nie z pomiaru): kolumna sterowania jest `self-center` (`PlayShell.tsx:220`). Paleta Sekwencji ma `play-wide:max-h-[calc(100dvh_-_104px)]` (`SequencePlay.tsx:189`), czyli przy wyśrodkowaniu zostaje ok. 52 px nad nią, a róg zajmuje 6 + 44 = 50 px. Pionowa paleta Kodowania na Poziomie 4 też jest wysoka. Plan powinien to zmierzyć w `*-on-screen-layout.spec.ts` na `phone-360` w poziomie.
- Krzyżówka: `useBoardZoom` resetuje przybliżenie przy każdej zmianie rozmiaru kontenera planszy (`src/hooks/useBoardZoom.ts:73-81`). Przycisk poza kontenerem planszy go nie dotyka.
- Ikony: `lucide-react` (`package.json:66`), w widokach gry m.in. `ArrowLeft`, `ArrowRight`, `Check`, `Eraser`, `ZoomOut`. W `src` i `tests` nie ma żadnej ikony głośnika ani kodu `speechSynthesis`; przeszukane wzorce: `speechSynthesis|Volume|speaker|głośnik|SpeechSynthesisUtterance|lektor`.
- Kolory przycisków gry: `bg-primary text-primary-foreground` (`RoundButton`, `src/components/PlayControls.tsx:76`), `bg-card border-border` (palety i „Cała plansza”), `text-muted-foreground hover:text-foreground` (strzałka).

### Cykl życia: kiedy przerwać czytanie

- Wyjście: strzałka (`handleExit`, `PlayShell.tsx:145-151`), Wstecz (`popstate`, `:108-116`), prop `closed` (`:132-136`). Wszystkie kończą się `onClose` rodzica, który odmontowuje widok (np. `SudokuGenerator.tsx:189-197`). Okienko „Gra trwa. Wyjść?” otwiera się bez odmontowania, więc czytanie trwałoby nad okienkiem, jeśli plan tego nie obsłuży.
- Pochwała: prop `praise`; powłoka ma już efekt na `[praise]` (`PlayShell.tsx:139-143`).
- Nowa karta: `onNext` (`PlayShell.tsx:226`) albo Enter po rozwiązaniu w karcie. Rodzic podmienia kartę, karta wykrywa nowy klucz w trakcie renderu (`shownKey`, np. `SudokuPlay.tsx:51-55`). Powłoka zostaje zamontowana z tym samym wpisem w historii.
- Wniosek: przycisk jako komponent wewnątrz `PlayShell` z sprzątaniem przy odmontowaniu obejmuje wyjście. Przerwanie przy nowej karcie wymaga sygnału, np. zmiany propu z tekstem polecenia albo klucza karty przekazanego do powłoki.

### Wzorce kodu i miejsce modułów

- Logika gier jest bez DOM w `src/lib/<karta>/play.ts`, hooki w `src/hooks/` (`AGENTS.md`, „Structure and conventions”). W `src/lib` nie ma importów React.
- Jedyny wzór opakowania API przeglądarki to `useSyncExternalStore` z `matchMedia` w `src/hooks/useWalkReplay.ts:7-39` (subskrypcja, migawka, migawka serwera `() => false`). W aplikacji nie ma osłon `typeof window` ani `"x" in window`; wyspy React są tylko po stronie klienta. Wykrywanie `speechSynthesis` będzie pierwszym takim przypadkiem, a lista głosów zmienia się w czasie (`voiceschanged`), więc wzór `useSyncExternalStore` pasuje.
- `.dependency-cruiser.cjs`: `cards-only-through-engines` (`:130-143`) zabrania importu `src/lib/<karta>/generate.ts` z `components|hooks|pages` poza typami; `no-orphans` (`:16-34`) ostrzega przed nieużywanym modułem. Moduł tekstu polecenia w `src/lib` i hook w `src/hooks` nie łamią żadnej z tych reguł, o ile nie importują `generate.ts`.

### Testy

- E2E: `playwright.config.ts`, `testDir ./tests/e2e`, projekty `chromium`, `phone-360`, `pixel-7`, `tablet-768`; `iphone-13` (WebKit) tylko poza Windows albo z `E2E_WEBKIT=1`. Pliki per karta: `<karta>-on-screen.spec.ts` (przebieg, `chromium`) i `<karta>-on-screen-layout.spec.ts` (układ na telefonie i tablecie, z pomocnikami `overlaps`/`inside`, np. `tests/e2e/sudoku-on-screen-layout.spec.ts:1-8`). Pliki zaczynają się od `// Provenance: <change-id>`.
- `page.addInitScript` jest używane m.in. w `catalog.spec.ts:45`, `coding.spec.ts:101`, `coding-reprint.spec.ts:11`, `favorite-character.spec.ts:19`, głównie do localStorage. Żaden test nie podmienia `speechSynthesis` ani `matchMedia` przez `Object.defineProperty`.
- `tests/e2e/character-speaks.spec.ts` sprawdza zdania w dymku per karta; nie otwierano go w tym badaniu, może posłużyć za wzór oczekiwanych zdań.
- Testy jednostkowe: skrypt `test` w `package.json:12` wymienia pliki jawnie; `context/foundation/test-plan.md:125` wspomina test pilnujący tej listy (`src/lib/test-script.test.ts`, nie otwierany).
- `test-plan.md`: ryzyko 22 (cel dotyku, brak przewijania, przyciski nie zasłaniają planszy, `:60`, `:91`) i ryzyko 23 (wyjście z gry nie zmienia kluczy pamięci przeglądarki, `:61`, `:92`) dotyczą głośnika wprost. Ustawienie głośnika zapisane w localStorage złamałoby test kluczy z ryzyka 23 i zasadę „gra niczego nie zapisuje”. Prawdziwy dźwięk na iOS zostaje sprawdzeniem ręcznym (`test-plan.md:281`).

### Synteza mowy w przeglądarkach (źródła zewnętrzne)

Zebrane z wyszukiwarki i stron osób trzecich. Pełnych stron MDN, WHATWG i trackerów nie otwierano, więc daty i szczegóły są częściowo niezweryfikowane.

- **Ładowanie listy głosów.** W Chrome, Edge i Chrome na Androidzie pierwsze `getVoices()` może zwrócić `[]`, a `voiceschanged` przychodzi później (Chromium issue 41087493). Co do Safari i Firefoksa źródła się różnią. Bezpieczny wzór: odczyt od razu, nasłuch `voiceschanged` i krótkie ponowne odczyty przez kilka sekund.
- **Głosy sieciowe.** „Google polski” w Chrome ma `localService: false` (zrzuty list głosów, np. forum.readlang.com). „Microsoft Zofia Online (Natural)” i „Marek Online (Natural)” w Edge mają `localService: false` (gist PingNote). Apple „Zosia” ma `localService: true` (WebKit bug 237584). Windows ma polskie głosy Paulina i Adam (support.microsoft.com, „Appendix A: supported languages and voices”), zwykle do doinstalowania; nie potwierdzono, czy każda przeglądarka je widzi.
- **`localService` to deklaracja przeglądarki, nie gwarancja.** Według zgłoszenia na GitHubie (alessandro-p/dictio issue 23) Firefox na Linuksie oznacza jako nielokalne wszystkie głosy speech-dispatchera poza domyślnym. Dodatkowe zabezpieczenie: odrzucać nazwy z „Google”, „Online”, „Natural”.
- **Brave.** Ochrona przed fingerprintingiem (brave-browser issue 18062): w trybie standardowym do listy dochodzi jeden fałszywy alias pierwszego głosu, w trybie ścisłym `getVoices()` zwraca pustą listę, czyli przycisk się nie pokaże. Brave iOS nie jest opisany.
- **iOS / WebKit.** `speak()` musi zostać wywołane synchronicznie w obsłudze stuknięcia, inaczej iOS je po cichu pomija. Przełącznik wyciszenia w Safari wycisza mowę; doniesienia o Chrome iOS są sprzeczne. `cancel()` i od razu `speak()` może dać ciszę na iOS. Wszystkie przeglądarki na iOS używają WebKit.
- **Błędy.** Chrome ucina długie wypowiedzi po ok. 15 s, głównie przy głosach sieciowych (Chromium issue 41346274); zdania kart są krótkie. `onend` nie zawsze przychodzi, a `speaking` nie jest pewne, więc stan przycisku potrzebuje `onend`, `onerror` i limitu czasu.
- **`lang = "pl-PL"` bez wybranego głosu.** Specyfikacja mówi tylko, że domyślny głos „should” pasować do języka (WebAudio/web-speech-api issue 95). Safari i Chrome na Androidzie mogą przeczytać polski tekst głosem angielskim. Głos trzeba wybrać jawnie.
- **CI.** Headless Chromium na Linuksie zwykle nie ma głosów (Chromium issue 40885239), więc test e2e musi podmienić `speechSynthesis` w `addInitScript`. Przepis na tę atrapę nie pochodzi ze źródeł, to propozycja.

## Code References

- `src/components/PlayShell.tsx:186-232` — siatka widoku gry, strzałka, plansza, kolumna sterowania
- `src/components/PlayShell.tsx:100-151` — historia, `popstate`, `leave()`, `handleExit`, `closed`, efekt `praise`
- `src/components/PlayExitButton.tsx:9-26` — wzór przycisku 44 px z `aria-label` i zatrzymaniem Enter/spacji
- `src/components/MathCrosswordPlayBoard.tsx:279-302` — wzór przycisku drugiego rzędu („Cała plansza”)
- `src/components/PlayControls.tsx:56-84` — `RoundButton`
- `src/hooks/useWideBoardAspect.ts:108-157` — pomiar kolumny sterowania w Kodowaniu
- `src/hooks/useWalkReplay.ts:7-39` — wzór `useSyncExternalStore` dla API przeglądarki
- `src/lib/sheet/card-instructions.ts:146-164` — `allPlainInstructions()`
- `src/lib/coding/levels.ts:130-160` — `CODING_MODES`, `codingInstruction`
- `src/lib/number-maze/levels.ts:28,96,109` — polecenia Labiryntu liczbowego
- `src/lib/money/sheet.ts:48` — „Wskaż <, > lub =.”
- `context/foundation/prd.md:775`, `:1644` — zasada „brak tekstu do czytania” i jej uzasadnienie
- `context/foundation/prd.md:1132-1133` — dane nie opuszczają urządzenia, widok gry niczego nie wysyła
- `context/foundation/prd.md:1751` — Open Questions 26 (głos postaci)

## Architecture Insights

- Każda karta na ekranie używa `PlayShell` i nie ma slotu w górnym rzędzie. Przycisk w powłoce trafia do wszystkich 10 kart naraz, a karta przekazuje tylko zdanie. To zgodne z zasadą „karta dostarcza planszę, panel, ✓ i klawisze” ze słownika („Powłoka widoku gry”).
- Naturalny podział: czysty moduł w `src/lib` (zdanie do przeczytania dla karty i ustawień, wybór polskiego lokalnego głosu z listy) z testem jednostkowym; hook w `src/hooks` opakowujący `window.speechSynthesis` (lista głosów, mów, przerwij); komponent przycisku w `src/components` osadzony w `PlayShell`.
- Jedno źródło zdania: wspólna funkcja polecenia powinna być używana i przez kartkę, i przez głośnik, żeby nie powstała druga kopia tekstu. Dziś trzy generatory trzymają łączenie linii u siebie.

## Historical Context (from prior changes)

- `context/foundation/prd.md:1751` (Open Questions 26) — głos postaci czytający polecenie: kierunek uznany za ciekawy (2026-11-29), poza M-8, z warunkiem sprawdzenia prywatności syntezy mowy. Pytanie jest nadal otwarte. To badanie daje odpowiedź częściową: głosy sieciowe istnieją i da się je odróżnić przez `localService`, z zastrzeżeniem, że to deklaracja przeglądarki.
- `context/foundation/roadmap.md:323` — „Głos postaci czytający polecenie”, poza M-8 (zgodne z PRD OQ 26).
- `context/changes/interactive-cards-sudoku/frame.md:40,85` — w sudoku głos odłożono, bo dziecko zna sudoku; prywatność syntezy niezweryfikowana. Zgodne z dzisiejszym stanem: kodu mowy nie ma.
- `context/changes/gh657-kodowanie-wykonaj-droga/change.md:14`, `plan.md:33` — głośnik jako osobny, późniejszy krok (źródło issue 683). Folder 657 nie zapisuje wyników testu z dzieckiem dotyczących zrozumienia polecenia; to stwierdzenie pochodzi z treści issue 683.
- `context/archive/2026-12-18-gh658-od-najmniejszego-kierunek-i-sprawdzenie/frame.md:7,13,33` — dziecko nie wiedziało, co robić na planszy bez tekstu („Od najmniejszego”). Wspiera potrzebę mówionego polecenia na innej karcie niż Kodowanie.
- `context/foundation/prd.md:1644` — uzasadnienie „polecenie nie jest potrzebne, bo dziecko zna kartę z papieru albo rodzic pokazuje ją raz” przestaje być prawdą po tej zmianie i trzeba je przepisać (zasada PRD, nie dopisek z datą).

## Related Research

- `context/archive/2026-10-27-character-speaks-instruction/` — dymek z poleceniem (US-21), tekst na kartce, nie dźwięk.
- `context/changes/interactive-cards-sudoku/frame.md` — pierwotne odłożenie głosu.

## Open Questions

Decyzje produktowe (do `/10x-plan`):

1. **Tylko głosy lokalne?** Rekomendacja z badania: tak, `localService === true` i odrzucenie nazw „Google/Online/Natural”, bo inaczej tekst polecenia trafia do Google albo Microsoft wbrew `prd.md:1133`. Koszt: na Chrome i Edge bez lokalnego polskiego głosu systemu przycisku nie będzie. Czy taki zasięg wystarcza?
2. **Zdanie z kartki dosłownie czy wersja mówiona?** Kto ma więcej („<, > lub =”), Labirynt liczbowy (cyfry, „…”) oraz zdania o ołówku („Zakreśl go”, „Ponumeruj … Cyfrą albo kropkami”) czytane dosłownie mogą brzmieć źle albo opisywać inną czynność niż na ekranie. Issue mówi „to samo zdanie, które postać mówi w dymku”.
3. **Zachowanie przy wyjściu i okienku „Gra trwa. Wyjść?”** — przerwać przy otwarciu okienka czy dopiero przy odmontowaniu? Przerwać przy nowej karcie i przy pochwale?
4. **Miejsce w poziomie** — prawy górny róg nachodzi prawdopodobnie na paletę Sekwencji i pionową paletę Kodowania na niskim ekranie. Do zmierzenia w testach układu; ewentualnie lewy górny róg pod strzałką.
5. **Kolejność wdrożenia** — issue zaczyna od Kodowania, a zakres zmiany obejmuje wszystkie 10 kart. Ponieważ przycisk siedzi w `PlayShell`, wszystkie karty dostaną go w jednej fazie, chyba że zdanie jest opcjonalnym propem i karty dołączają po kolei.

Luki do sprawdzenia ręcznie (poza CI): czy polskie głosy Windows (Paulina, Adam) są widoczne w Chrome, Edge i Firefoksie; czy „Zosia” jest domyślnie zainstalowana na iOS i macOS; zachowanie Brave iOS; wpływ przełącznika wyciszenia na Chrome iOS.
