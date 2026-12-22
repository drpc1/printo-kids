---
date: 2026-12-21T20:00:00+01:00
researcher: Claude (Opus 5.5)
git_commit: 6b0457be8f0b6d3a9ed62d8ebb880fee006b22d8
branch: claude/english-version
repository: drpc1/printo-kids
topic: "S-72 english-version: co trzeba przenieść i zmienić, żeby cała aplikacja, każda karta w druku A4 i głośnik działały po angielsku (en-GB) na mechanizmie F-04"
tags: [research, i18n, english, print, speech, money, clock, S-72]
status: complete
last_updated: 2026-12-21
last_updated_by: Claude (Opus 5.5)
---

# Research: wersja angielska (S-72, GitHub 700)

**Git Commit**: 6b0457be (merge PR #726, F-04) · **Branch**: claude/english-version · **Repository**: drpc1/printo-kids

## Research Question

Co po F-04 jeszcze jest po polsku i jak to jest zbudowane, żeby zaplanować S-72: cały interfejs po angielsku, każdy z 16 rodzajów kart drukowany po angielsku na jednej stronie A4 z marginesem 10 mm, widok gry i głośnik po angielsku, angielski włączony na produkcji. Polski bez zmian.

## Summary

- **Mechanizm F-04 jest gotowy, ale prawie pusty.** Słownik ma 6 kluczy (`src/i18n/messages/pl.ts:5-12`). Używają go stopka, „Wszystkie karty”, nazwa dostępna głośnika i przełącznik (`GeneratorShell.astro:4,12`, `SiteFooter.astro:3`, `PlaySpeakButton.tsx:3`, `LanguageSwitch.tsx:3`). `t()` ma parametry `{name}` i formy mnogie z `Intl.PluralRules` (`src/i18n/message.ts:16-60`). Test kompletności porównuje każdy słownik z polskim (`src/i18n/messages-check.ts:19-33`). Język znają strony Astro (`Astro.locals.language`) i wyspy (`useLanguage()`, `src/hooks/useLanguage.ts:8-11`; wszystkie wyspy są `client:only`).
- **Skala tekstów.** 144 z 323 plików `src` (bez testów) mają literał z polskim znakiem; 45 z nich jest w `src/components`, 14 w `src/pages` (grep z tej sesji). Inwentarz po obszarach daje ok. 400 różnych napisów na ekranie w ok. 105 plikach oraz kilkadziesiąt napisów drukowanych (szczegóły niżej; liczby są przybliżone, z grepa).
- **W przejrzanych modułach `src/lib` z tekstem żaden nie dostaje języka.** Polecenia, poziomy, kategorie, waluty, postacie i `failureReason` to stałe albo funkcje bez parametru języka. Jedyny moduł z językiem, `card-summary.ts`, używa go tylko do adresów (`src/lib/card-summary.ts:46,51`). `catalogBadges` woła go z `DEFAULT_LANGUAGE` (`src/lib/catalog-badges.ts:35`).
- **Druk: szerokość tekstu tylko z szacunku.** Dymek liczy `liczba znaków × rozmiar × 0,52` (`src/lib/sheet/speech.ts:24,67-68`), polecenie bez postaci `× 0,5` (`src/lib/sheet/plain-instruction.ts:20,24-26`). Tekst dymka ma czcionkę `ui-sans-serif, system-ui, sans-serif` (`src/components/SpeechBand.tsx:56`), więc prawdziwa szerokość zależy od systemu. Polecenie bez postaci rzuca błąd, gdy linia jest za szeroka (`plain-instruction.ts:59-66`). Dymek niczego nie sprawdza w trakcie działania. Test dopasowania dymka obejmuje 5 kart (`src/lib/sheet/speech.test.ts:22-28,76-96`), a `size-order/layout.test.ts:119-142` szóstą.
- **Dwa polskie zdania już dziś przekraczają dymek według tego szacunku** (policzone w tej sesji przez `layoutSpeechBand`): szlaczki Poziom 3 „Poprowadź po kropkach, potem rysuj dalej sam.” (`pattern-lines/sheet.ts:22`) ma 175,5 mm, a labirynt liczbowy Poziom 1 „Idź po liczbach 1, 2, 3… od startu do mety.” (`number-maze/levels.ts:33`) 167,7 mm, przy miejscu 158,9 mm dla postaci o najwęższym marginesie i 152,0 mm dla własnego obrazka. Żaden test nie obejmuje tych dwóch kart w dymku.
- **Miniatury katalogu mają polskie polecenia w pliku.** `public/thumbnails/*.svg` (16 plików) buduje `scripts/build-thumbnails.mjs` z prawdziwych silników i stałych poleceń (np. `zegar.svg` zawiera „Która godzina? Wpisz pod zegarem.”). Angielski katalog potrzebuje drugiego zestawu albo miniatur bez tekstu.
- **GBP to nowe dane i nowe obrazki.** Waluta ma id w unii `MoneyCurrencyId` (`money/currencies.ts:2`), nominały w `PIECES` (`:42-69`), poziomy w `SPECS` (`money/levels.ts:38-54`), przyrostek pliku w `money/colors.ts:4` i obrazki `public/money/<wartość><przyrostek>.png` (dziś `zl`, `eur`, `usd`, bez `gbp`). `colors.test.ts:18-42` wymaga pliku dla każdego nominału. Domyślna waluta to stała `"pln"` bez języka (`currencies.ts:16`, `card-settings.ts:192`).
- **Twarde `currency: "pln"` w silniku to dane testu, nie domyślna waluta.** `money/engine.ts:31,49` są w `knownBad()`, czyli kartach wadliwych do testu żywotności. Domyślna waluta przychodzi z `DEFAULTS` przez `cardSettingsOf` (`card-settings.ts:192,204-211`) i `useCardSettings`. Decyzja F-04 („twarde `currency: "pln"` w silniku przechodzi na tę regułę”, `i18n-foundation/decisions.md:16`) wskazuje więc złe miejsce zmiany: zmienia się domyślna wartość w ustawieniach, a nie silnik.
- **Głośnik.** 10 widoków gry podaje `language: "pl"` obok polskiej stałej (np. `SudokuPlay.tsx:187`, `CodingPlay.tsx:287`). Sześć czyta pole z kartki (sudoku, sekwencje, cienie, zegar, krzyżówka, kodowanie Zapisz), pięć ma osobne zdanie ekranowe (`money/sheet.ts:57`, `odd-one-out/sheet.ts:43`, `size-order/sheet.ts:25`, `number-maze/levels.ts:34,107,121`, `coding/levels.ts:150,171`). Zdania labiryntu liczbowego mają liczby słowami po polsku („jeden, dwa, trzy”).
- **Włączenie na produkcji to jedna flaga.** `inProduction: false` dla `en` (`src/i18n/languages.ts:16`) steruje `availableLanguages` (`:29-32`): 404 w middleware, `hreflang` i skrypt przeniesienia w `Layout.astro`, widoczność przełącznika. Testy pinują stan „w przygotowaniu” w czterech plikach (niżej).
- **Testy.** E2E (77 specyfikacji) działa po polsku na adresach bez prefiksu. `language.spec.ts:115` sprawdza, że „Generuj” zostaje po polsku na `/en/maze`, a `play-speaker.spec.ts:212-230`, że `/en/sudoku` czyta polskim głosem. Oba trzeba odwrócić. Żaden test nie liczy wydrukowanych stron (`context/foundation/test-plan.md:146`).

## Detailed Findings

### Mechanizm F-04 i jak język dociera do tekstu

- Rejestr: `pl` (`tag: "pl"`) i `en` (`tag: "en-GB"`, `hreflang: "en"`, `inProduction: false`) (`src/i18n/languages.ts:14-17`). `languageOfTag` zamienia `<html lang>` na id (`:36-39`).
- `t(language, key, ...args)` (`src/i18n/t.ts:16-19`): parametry wynikają z typu polskiego tekstu, brak parametru to błąd typu (`message.ts:21-29`). Forma mnoga wymaga `count` (`message.ts:56-60`).
- Test kompletności: brak, nadmiar, pusty tekst, inny kształt, inne parametry, brak albo nadmiar formy mnogiej dla tagu (`messages-check.ts:3-63`). Uruchamia go `src/i18n/messages.test.ts:19-25`.
- Serwer: `GeneratorShell.astro:11` czyta `Astro.locals.language`. Strony kart podają `GeneratorShell` opis jako prop wpisany w stronę (np. `src/pages/money.astro:11`).
- Wyspy: `useLanguage()` czyta `document.documentElement.lang` raz, przy pierwszym renderze (`useLanguage.ts:8-11`). `ProfileCorner.tsx:590` już z niego korzysta.
- Skrypty klienta w Astro (katalog) nie mają języka; mogą go wziąć z `<html lang>` przez `languageOfTag`.

### Teksty na ekranie (nie drukowane)

Przybliżony inwentarz z grepa polskich znaków i nazw (`label=`, `aria-label`, `title`):

| Obszar            | Gdzie                                                                                                                                                                                                                                                                                     | Ok. napisów                | Render         | Pułapki                                                                                                                                                                                                                                                                                                                                |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Strony            | 16 stron kart: `description` w stronie (np. `maze.astro:9`); `index.astro:15`; `how-it-works.astro:13-77,114`                                                                                                                                                                             | ok. 50 (w tym 14 akapitów) | Astro          | `how-it-works.astro:20` składa zdanie z `ON_SCREEN_TAG`, `ON_SCREEN_SWITCH` i `titles.join(", ")`; `:49-50` ma odmienione nazwy postaci i świąt przepisane ręcznie z `character.ts`; `:19` „Jeśli przeglądarka ma polski głos…”; `:75` „Wszystkie karty” poza `t()`                                                                    |
| Katalog           | `src/lib/cards.ts:7-11` (5 umiejętności), `:37-187` (16 tytułów i opisów), `:216-217`; `CardCatalog.astro:19,21`; skrypt `:118-197`                                                                                                                                                       | ok. 45                     | Astro + skrypt | `cardsInCatalogOrder` sortuje po polskim tytule (`cards.ts:194-195`); `cardPageTitle` bez języka (`:206`); plakietki z `catalogBadges` po polsku (`catalog-badges.ts:35`)                                                                                                                                                              |
| Strona generatora | `CardPage.tsx:15,206,217`, `GenerateButton.tsx:30`, `ReprintDialog.tsx:31-41`, `useCardSettings.ts:28,65`, „Pokaż rozwiązanie” ×3, `ui/dialog.tsx:113,148` „Zamknij”, 17 `aria-label` arkuszy (zwykle tytuł karty)                                                                        | ok. 35                     | React          | `failureReason` (`src/lib/sheet-state.ts:101-111`) składa zdanie z etykiet poziomu i kategorii w „”; wołają go generatory, np. `SudokuGenerator.tsx:158-161`. Teksty `CardExhausted`/`CardInvariantError` są po angielsku i nie są pokazywane (`card-contract.ts:36,49`)                                                               |
| Pasek             | `LevelChoice.tsx:31-32,54,57`, `SudokuChoice.tsx:40,43`, `CategoryChoice.tsx:32-33`, `ClockModeChoice.tsx:23-24`, `CodingModeChoice.tsx:23-24`, „Kolory” ×7, „Linie”, „24 h”, `SudokuSymbolsChoice.tsx:6-7`, `CharacterChoiceControl.tsx:58-100`, „Waluta” (`MoneyGenerator.tsx:111-112`) | ok. 60                     | React          | szablony `${label}: ${barLabel}`; `Ustaw jako ulubioną ${name}` (`CharacterChoiceControl.tsx:100`) ma inny szyk po angielsku                                                                                                                                                                                                           |
| Poziomy i tryby   | `src/lib/*/levels.ts` (16 kart), `nonogram/sizes.ts:35-61`, `card-levels.ts:57,71-75`, waluty `money/currencies.ts:19-21`                                                                                                                                                                 | ok. 120                    | dane w `lib`   | „Poziom N” ok. 49 razy; 17 napisów `typicalAge` z polską odmianą (`maze/levels.ts:35-100`, `sequence/levels.ts:37-84`, `symmetry/levels.ts:28-61`, `dictation/levels.ts:36-69`); opisy składane w kodzie: `money/levels.ts:64-89` (moneta/monety, lista z „ i ”, `${value} ${symbol}`), `sudoku/levels.ts:43-48` (ręczna liczba mnoga) |
| Kategorie         | `symmetry/template-format.ts:20-45` (10 etykiet), „Wszystkie” w `symmetry/templates.ts:75`                                                                                                                                                                                                | ok. 11                     | dane w `lib`   | `OBJECT_CATEGORY_CHOICES` sortuje się raz przy ładowaniu modułu po polsku (`templates.ts:71-82`); kolejność per język wymaga funkcji                                                                                                                                                                                                   |
| Profil            | `ProfileCorner.tsx:43-720`, `card-summary.ts:41,123,176,247,253`, `src/lib/sheet/character.ts:29-304,369`                                                                                                                                                                                 | ok. 75 (40 postaci)        | React + `lib`  | szablony z imieniem (`Usunąć profil ${name}?`, `Edytuj ${name}`); `ProfileCorner.tsx:52` wymienia „JPEG, PNG albo WebP”, a „Jak to działa” także HEIC                                                                                                                                                                                  |
| Widok gry         | `PlayLeaveDialog.tsx:25-33`, `PlayExitButton.tsx:13`, `DigitKeypad.tsx:59,101`, 10 `*Play.tsx` (tytuł „X na ekranie”, „Nowa karta”/„Nowa plansza”, „Sprawdź”, „Gumka”), nazwy kształtów (`SequencePlayBoard.tsx:33-42`, `sudoku/shapes.ts:24-34`), szablony pozycji w 10 planszach        | ok. 70                     | React          | widoczne napisy na planszy: „Start”/„Meta” (`NumberMazePlayBoard.tsx:100,103`, kopia `number-maze/layout.ts:75-76`), „Start” (`CodingDrawings.tsx:212`), pora dnia (`ClockPlayBoard.tsx:104`)                                                                                                                                          |

Opisy poziomów, `typicalAge` i nazwy kategorii trafiają na ekran (pasek, „Jak to działa”, podsumowanie profilu, plakietki, `failureReason`). W plikach `sheet.ts`, `layout.ts` i `*Sheet.tsx` przeszukanie nie znalazło ich na kartce. W tych samych obiektach co etykiety paska leżą jednak pola drukowane i mówione (`instruction`, `instructionGrouped`, `screenInstruction`: `clock/levels.ts:108-128`, `coding/levels.ts:140-150`, `number-maze/levels.ts:33-34,106-107,120-121`).

### Teksty drukowane, karta po karcie

Limity dymka: jedno zdanie 7,5 mm, kilka zdań 6,2 mm (`speech.ts:19-20,79`), linia = jedno zdanie (podział tylko po `.` `?` `!`, `speech.ts:57-58`), najwyżej 3 linie w 22 mm (`:77`; czwarta wyjdzie poza dymek bez sprawdzenia). Miejsce na tekst = szerokość dymka − 8 mm (`:103`); szerokość dymka zależy od marginesu rysunku postaci (`character.ts`, własny obrazek ma marginesy 0, `:308-320`). Przy 0,52 daje to ok. 40 / 38 znaków w linii 7,5 mm i ok. 49 / 47 w linii 6,2 mm (postać o najwęższym marginesie / własny obrazek). Polecenie bez postaci: ok. 54 znaki przy 7 mm i 58 przy 6,5 mm na 190 mm.

| Karta             | Tekst drukowany (źródło)                                                                                             | Najdłuższy wariant                   | Ryzyko po angielsku                                                                                                                                                               |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Labirynt          | „Start”, „Meta” (`sheet/layout.ts:78,101`, 7 mm, bez pomiaru)                                                        | 5                                    | „Finish” dłuższe od „Meta”; test `sheet/layout.test.ts:187-197` liczy 4 litery i sprawdza brzeg strony, nie margines                                                              |
| Symetria          | `symmetry/sheet.ts:11`                                                                                               | 40 zn., 1 zdanie                     | na granicy przy własnym obrazku                                                                                                                                                   |
| Sekwencje         | `sequence/sheet.ts:11`                                                                                               | 34 zn., 2 zdania                     | niskie                                                                                                                                                                            |
| Sudoku            | `sudoku/sheet.ts:1` (2 stałe linie), „Użyj:” (`sudoku/shape-list.ts:18,24`, 5 mm w 14 mm)                            | 49 zn. w linii                       | linia przy własnym obrazku już dziś ok. 158 mm; pinują `sudoku/layout.test.ts:113-125`, `shape-list.test.ts:79`                                                                   |
| Nonogram          | `nonogram/sheet.ts:11,27`                                                                                            | 43 / 37 zn.                          | niskie                                                                                                                                                                            |
| Dyktando          | `dictation/sheet.ts:14`                                                                                              | 59 zn., 2 zdania                     | `plain-instruction-cards.test.ts:53-56` wymaga 2 linii; angielskie pierwsze zdanie łatwo przekroczy 47 zn.                                                                        |
| Kto ma więcej     | `INSTRUCTION_LINES` (`money/sheet.ts:1,52`), znak waluty (`MoneyPile.tsx:23`)                                        | 46 zn.                               | jedna linia bez postaci (≤54); znak £ przed liczbą                                                                                                                                |
| Który nie pasuje  | `INSTRUCTION_LINES` (`odd-one-out/sheet.ts:1`)                                                                       | 29 zn.                               | niskie                                                                                                                                                                            |
| Skopiuj obrazek   | `copy-drawing/sheet.ts:27`                                                                                           | 34 zn., 1 zdanie                     | na granicy 38/40                                                                                                                                                                  |
| Szlaczki          | `pattern-lines/sheet.ts:20-24` (3 teksty wg trybu)                                                                   | 45 zn., 1 zdanie                     | **już dziś ponad limit**; brak testu dymka                                                                                                                                        |
| Krzyżówka         | `math-crossword/sheet.ts:19`                                                                                         | 54 zn.                               | `plain-instruction-cards.test.ts:58-70` pinuje 1 linię przy 7 mm (limit 54)                                                                                                       |
| Zegar             | `clock/levels.ts:114,121,128`; pora dnia `clock/levels.ts:143-154` przez `card.ts:55-62` (5 mm, `clock/sheet.ts:73`) | 34 zn.; słowo 11 zn.                 | „in the afternoon” 16 zn.; słowo sprawdzane względem marginesu i obszaru (`clock/layout.ts:297-307`, rzuca), nie sąsiedniej tarczy; w trybie Połącz limit szacowany na ok. 17 zn. |
| Kodowanie         | `coding/levels.ts:140-149` wg trybu i Poziomu 4; „Start” (`CodingDrawings.tsx:212`)                                  | Zapisz 73 zn. (2 zdania, dłuższe 43) | `plain-instruction-cards.test.ts:35-51` pinuje Zapisz = 2 linie, Wykonaj = 1                                                                                                      |
| Od najmniejszego  | `size-order/sheet.ts:23`                                                                                             | 48 zn., 2 zdania                     | `size-order/layout.test.ts:119-142` wymaga ≥2 zdań i dopasowania                                                                                                                  |
| Labirynt liczbowy | `number-maze/levels.ts:33,106,120`; „Start”/„Meta” (`number-maze/layout.ts:75-76`, 5,5 mm)                           | 43 zn., 1 zdanie                     | **Poziom 1 już dziś ponad limit**; angielskie „Count in 2s…” podobnie długie                                                                                                      |
| Cienie            | `shadows/sheet.ts:18`                                                                                                | 36 zn.                               | niskie                                                                                                                                                                            |

Długości angielskie w raporcie przeszukania to robocze propozycje, nie tekst docelowy. Wniosek: przy dzisiejszym szacunku dymek nie zmieści jednego angielskiego zdania dłuższego niż ok. 38 znaków. Decyzja o długich tekstach jest odłożona do S-72 (`i18n-foundation/decisions.md:30-35`).

Drogi tekstu do druku: stałe w `src/lib/<karta>/sheet.ts` albo `levels.ts` → `src/lib/sheet/card-instructions.ts:36-148` (opakowanie do układu, bez języka; używa go też `plain-instruction-cards.test.ts` przez `allPlainInstructions()`) → komponent `<CharacterInstruction text=…>` (np. `ClockSheet.tsx:90`, `MoneyGenerator.tsx:242`). Tę samą stałą czytają `scripts/build-thumbnails.mjs` (np. `:183,306,531,846`) i skrypty makiet.

Niepewne, nie sprawdzone w tej sesji: przeszukanie oszacowało, że na Poziomie 6 labiryntu (29 kolumn) „Meta” i „Start” wychodzą poza margines 10 mm już po polsku. Wymaga to sprawdzenia przed planem druku.

### Reguły zależne od języka

- **Waluta.**
  - Domyślna: stała `DEFAULT_MONEY_CURRENCY_ID = "pln"` (`money/currencies.ts:16`) → `DEFAULTS.pieniadze.currency` (`card-settings.ts:192`). `defaultCardSettings` i `cardSettingsOf` nie mają języka (`:204-211`). `parseCard` uzupełnia brakujące pole domyślną wartością (`:273-281,290-291`).
  - Przepływ: `useCardSettings` (`src/hooks/useCardSettings.ts:99-101,128,135`) → `MoneyGenerator.tsx:50-51` → `moneyEngine.generate` → `moneyLevelById(level, currency)` (`engine.ts:80`).
  - `remember()` zapisuje cały rekord z walutą (`useCardSettings.ts:127-131`). Pierwsza zmiana paska na `/pl/` zapisze więc „pln”, które potem wygra na `/en/` (zgodne z decyzją F-04).
  - GBP wymaga: id w unii, `PIECES.gbp`, `SPECS.gbp`, przyrostka w `colors.ts:4`, obrazków PNG w `public/money/` (test proporcji: moneta kwadratowa, banknot ok. 2:1, `colors.test.ts:18-42`). `MoneyPile.tsx:23` pokazuje znak dla każdej waluty poza PLN, a `:57` dorysowuje plakietkę z wartością tylko dolarom.
  - Opis poziomu pisze `${value} ${symbol}` (`money/levels.ts:76,85`); po angielsku znak stoi przed liczbą („£5”).
  - `card-summary.ts:119` ukrywa znak, gdy waluta to „pln”; przy domyślnej walucie zależnej od języka trzeba ustalić, co ukrywać.
  - Test `card-settings.test.ts:174` oczekuje, że nieznane `"gbp"` zamieni się na „pln”, i przestanie przechodzić po dodaniu GBP. `:177` pinuje „pln” dla starego profilu bez waluty.
- **Zegar.** `PartOfDay` to polskie słowo będące zarazem id i tekstem (`clock/levels.ts:143`); `partOfDay(hour)` zwraca słowo (`clock/card.ts:55-62`); układ wstawia `text: partOfDay(time.h)` (`clock/layout.ts:192,230-235`). Klucz karty nie zawiera słowa (`card.ts:84`). Format cyfrowy `${h}:${mm}` (`card.ts:50-51`) jest wspólny.
- **Odmiana i składanie zdań.** Liczba mnoga ręcznie w `sudoku/levels.ts:43-48` i `money/levels.ts:83-84`; lista z „ i ” w `money/levels.ts:64-70` (kandydat na `Intl.ListFormat` albo tekst w słowniku). Poza `src/i18n/message.ts` nie ma `Intl.PluralRules`, `Intl.NumberFormat`, `Intl.ListFormat` ani `Intl.Collator`.
- **Kolejność alfabetyczna.** `cards.ts:195` (katalog, „Jak to działa”, podsumowanie profilu), `symmetry/templates.ts:79` (kategorie), `child-profiles.ts:251` (imiona profili) i `child-profiles.ts:54-55` (`toLocaleLowerCase("pl")` przy porównaniu imion). E2E pinują polską kolejność: `catalog.spec.ts:21,545`, `how-it-works.spec.ts:127`, `profile-summary.spec.ts:127`.
- **Okna dat postaci.** `character.ts:10-27` ma polskie daty świąt (Dzień Babci 21–22.01, Dzień Matki 26.05, Dzień Dziecka 1.06, Dzień Ojca 23.06, Dzień Pluszowego Misia 25.11, początek szkoły 1.09). W UK Mothering Sunday jest w marcu, Father's Day w trzecią niedzielę czerwca, a Dnia Dziecka się nie obchodzi. Okna nie zależą od języka; to pytanie produktowe.
- **Treść kart bez liter.** Sekwencje rysują kształty, krzyżówka, dyktando i kodowanie używają cyfr i strzałek (`sequence/rules.ts:10` to id wewnętrzne).

### Głośnik

| Widok             | Linia `language: "pl"`      | Zdanie                                                                                          |
| ----------------- | --------------------------- | ----------------------------------------------------------------------------------------------- |
| Zegar             | `ClockPlay.tsx:145`         | pole trybu z kartki (`clock/levels.ts:114,121,128`)                                             |
| Kodowanie         | `CodingPlay.tsx:285-289`    | `codingScreenInstruction` = `screenInstruction ?? printed` (`coding/levels.ts:142,150,165-172`) |
| Krzyżówka         | `MathCrosswordPlay.tsx:155` | z kartki                                                                                        |
| Kto ma więcej     | `MoneyPlay.tsx:164`         | `MONEY_SHEET.screenInstruction` (`money/sheet.ts:57`)                                           |
| Labirynt liczbowy | `NumberMazePlay.tsx:129`    | `level.screenInstruction` (`number-maze/levels.ts:34-35,107,121`)                               |
| Który nie pasuje  | `OddOneOutPlay.tsx:125`     | `screenInstruction` (`odd-one-out/sheet.ts:43`)                                                 |
| Sekwencje         | `SequencePlay.tsx:269`      | z kartki                                                                                        |
| Cienie            | `ShadowsPlay.tsx:142`       | z kartki                                                                                        |
| Od najmniejszego  | `SizeOrderPlay.tsx:138`     | `screenInstruction` (`size-order/sheet.ts:25`)                                                  |
| Sudoku            | `SudokuPlay.tsx:187`        | z kartki                                                                                        |

- `PlayShell.tsx:99,107` przekazuje `speech.language` do `useInstructionSpeech`; przycisk jest tylko przy dostępnym głosie (`:230-238`). `utterance.lang = voice.lang` (`useInstructionSpeech.ts:100`).
- `pickVoice` (`src/lib/play/speech-voice.ts`): `?? language` w `:58` nigdy nie działa i powtarza `tagOf` z `t.ts:9-11`; region bierze `subtags(...).at(1)` (`:60,65`), więc tag „en-Latn-GB” przegra z „en-GB”. Lista kobiecych imion angielskich jest minimalna (`:28-31`).
- `tests/e2e/speech-mock.ts:42,45`: głośnik rozpoznawany po polskiej nazwie „Przeczytaj polecenie”; na `/en/` liczyłby się jako narzędzie palety. Mock ma już głosy `LOCAL_BRITISH` i `LOCAL_ENGLISH` (`:34-39`).
- `screen-instructions.test.ts:36-120` pinuje polskie zdania i to, że głośnik czyta pole z kartki.

### Bramka produkcji

Zmiana `inProduction` na `true` (`languages.ts:16`) sprawia, że `availableLanguages` zwraca oba języki także na hoście produkcji (`:29-32`). Skutki: koniec 404 dla `/en/…` (`src/middleware.ts:13`), `hreflang` i skrypt przeniesienia z „en” w `Layout.astro:18-23`, przełącznik na produkcji (`LanguageSwitch.tsx:16-24`). Analityka się nie zmienia (`src/lib/production-host.ts:4`). Stan „w przygotowaniu” pinują `src/i18n/languages.test.ts:20-23,45-51`, `src/lib/language-route.test.ts:44-46`, `src/lib/language-switch.test.ts:8,45` i `src/lib/language-head.test.ts:35-41`. Lista wydania: `.github/PULL_REQUEST_TEMPLATE/release.md:21` (głośnik na `/en/sudoku` czyta po polsku) i `:30` (produkcja `/en/maze` daje 404) trzeba odwrócić.

### Testy i dowód druku

- E2E: 77 specyfikacji, prawie wszystkie na polskich adresach bez prefiksu (`goto("/")` 46 razy, `/maze` 40). Polskie selektory: „Generuj” w 71 plikach, „Drukuj” w 34, „Poziom” w 47. Angielskie e2e to dziś `language.spec.ts` (9 testów, `:1-264`) i jeden przypadek w `play-speaker.spec.ts`.
- Do odwrócenia: `language.spec.ts:115` („Generuj” po polsku na `/en/maze`), `play-speaker.spec.ts:212-230` (polski głos na `/en/sudoku`, bez głośnika przy samych angielskich głosach).
- Smoke: polskie zdania w `scripts/smoke.mjs:5-11,73,148`; `/en/maze` sprawdza tylko `lang="en-GB"` (`:89-95`).
- Testy jednostkowe: 61 ze 147 plików testów ma polskie znaki; najwięcej `card-summary.test.ts`, `sheet/character.test.ts`, `play/screen-instructions.test.ts`. Każdy nowy plik testu trzeba dopisać do `package.json` (`src/lib/test-script.test.ts:28-37`).
- Druk: kontrakt druku sprawdza tekst źródła (`src/lib/sheet/print-contract.test.ts`: `@page`, wymiary SVG, ukrycie kontrolek), `print-margins.spec.ts` mierzy arkusz tylko na `/maze`. Nie liczy stron żaden test (`test-plan.md:146`). Dopasowanie tekstu sprawdzają `speech.test.ts` (5 kart), `plain-instruction-cards.test.ts` (wszystkie karty poza labiryntem, bez postaci) i `size-order/layout.test.ts`; wszystkie na polskich stałych.
- `test-plan.md` nie ma ryzyka dla kompletności tłumaczeń, adresów językowych ani dopasowania angielskiego druku; ryzyko 25 (`:63,95`) opisuje dzisiejszy stan polskiego zdania na `/en/`.

### Dokumenty do przepisania przy włączeniu angielskiego

- `AGENTS.md:8` („until S-72 every instruction is Polish, also on `/en/…`”) i `:9` (język w przygotowaniu, dziś angielski, 404 na produkcji).
- `context/foundation/prd-index.md:21`, `context/domain/glossary.md:204,213`.
- `context/foundation/prd.md`: `:1649`, `:1697-1704` (bullety „od S-72”); do dopisania waluty `:454` (złote, euro, dolary, domyślnie złote) i `:66`.
- `context/foundation/test-plan.md:63,95,166`.

## Code References

- `src/i18n/t.ts:16-19` — `t()`; `src/i18n/messages/pl.ts:5-12` — źródło kluczy (6)
- `src/i18n/languages.ts:14-17,29-32` — rejestr i bramka produkcji
- `src/hooks/useLanguage.ts:8-11` — język wyspy z `<html lang>`
- `src/lib/cards.ts:7-11,37-187,194-206,216-217` — katalog, sortowanie, tytuły
- `src/lib/catalog-badges.ts:35` — plakietki z `DEFAULT_LANGUAGE`
- `src/lib/sheet-state.ts:101-111` — `failureReason`
- `src/lib/sheet/speech.ts:19-24,57-58,67-79,103` — dymek
- `src/lib/sheet/plain-instruction.ts:20-26,59-66` — polecenie bez postaci (rzuca)
- `src/lib/sheet/card-instructions.ts:36-148` — wszystkie polecenia do układu
- `src/components/SpeechBand.tsx:56` — czcionka dymka `system-ui`
- `src/lib/money/currencies.ts:2,16,42-69`, `src/lib/money/colors.ts:4`, `src/components/MoneyPile.tsx:23,57` — waluty
- `src/lib/money/engine.ts:30-49` — `knownBad()` z `currency: "pln"`
- `src/lib/card-settings.ts:192,204-211,273-291` — domyślne ustawienia
- `src/lib/clock/levels.ts:108-154`, `src/lib/clock/card.ts:50-62`, `src/lib/clock/layout.ts:182-235,297-307` — zegar
- `src/lib/play/speech-voice.ts:28-31,58-65` — `pickVoice`
- `scripts/build-thumbnails.mjs` — miniatury z polskimi poleceniami
- `tests/e2e/language.spec.ts:115`, `tests/e2e/play-speaker.spec.ts:212-230`, `tests/e2e/speech-mock.ts:42,45` — testy do odwrócenia

## Architecture Insights

- Tekst siedzi w danych domeny (`src/lib/<karta>/levels.ts`, `sheet.ts`) obok liczb i reguł, a nie w komponentach. Są dwie drogi: (a) dane trzymają klucz albo id, a tekst daje `t()` w miejscu renderu; (b) funkcje `lib` dostają `language`. Pierwsza zostawia silniki i `contentKey` bez zmian; druga zmienia sygnatury wielu modułów i testów. Plan musi wybrać jedną i stosować ją wszędzie.
- Pola drukowane, mówione i paskowe tej samej karty leżą w jednym obiekcie trybu albo poziomu (`clock/levels.ts:108-128`, `coding/levels.ts:140-150`, `number-maze/levels.ts`). Przy kluczach słownika warto je rozdzielić nazwą klucza (np. `clock.mode.dorysuj.label` i `clock.mode.dorysuj.instruction`).
- Dopasowanie druku jest szacunkiem z liczby znaków, więc test per język (te same testy dla `t("en", …)`) jest tani i deterministyczny. Nie zastępuje próbnego wydruku, bo czcionka dymka to `system-ui`.
- Id (karty, poziomu, kategorii, postaci, waluty) są polskie i zostają: siedzą w profilach i ostatnich parametrach (`card-settings.ts`, `child-profiles.ts`), a decyzja F-04 mówi, że id postaci się nie zmienia (`decisions.md:15`).

## Historical Context (from prior changes)

- `context/changes/i18n-foundation/decisions.md` — decyzje o języku dla S-72. Ocena poszczególnych zdań:
  - en-GB, `hreflang="en"`, głos najpierw en-GB (`:14`) — potwierdzone w `languages.ts:16`.
  - nazwy postaci tłumaczone, id bez zmian (`:15`) — zgodne z kodem (id w `character.ts`).
  - domyślna waluta wg języka, GBP z własnymi monetami i banknotami (`:16`) — zgodne co do reguły; **sprzeczne** co do miejsca: `money/engine.ts:31,49` to `knownBad()`, a domyślna waluta jest w `card-settings.ts:192`.
  - zegar bez am/pm, przetłumaczone słowa (`:17`) — zgodne; format `card.ts:50-51` wspólny.
  - odmiana przez `Intl.PluralRules` (`:19`) — mechanizm jest w `message.ts`; reguła `sudoku/levels.ts:43-48` dalej ręczna.
  - długie teksty odłożone do S-72 z listą miejsc (`:30-35`) — lista potwierdzona; dochodzą dwa przekroczenia już dziś (szlaczki Poziom 3, labirynt liczbowy Poziom 1) i miniatury katalogu.
- `context/changes/i18n-foundation/follow-ups/review-fixes.md:6,23,24` — dla S-72: test `t()` z liczbą mnogą (`pl` i `en`), `data-speaker` w `PlaySpeakButton` przed specami na `/en/`, jedno źródło `{ text, language }` zamiast `language: "pl"` w 10 widokach, poprawka `?? language` i tagu „en-Latn-GB” w `pickVoice`.
- `context/changes/i18n-foundation/plan.md:13,38,52-56,91,281,334,341,345` — co F-04 zostawił S-72: wszystkie teksty, GBP, pora dnia, odmiana, sortowanie, zmiana flagi, tabela kobiecych głosów angielskich (Libby, Sonia, Hazel, Serena, „Google UK English Female”), `speech.language`.
- `context/archive/2026-10-27-english-card-urls/change.md` — adresy kart są angielskie i neutralne; napisy zostały po polsku.
- GitHub 700 (0 komentarzy): wszystko przetłumaczone, druk każdej karty, głośnik po angielsku, tłumaczenie sprawdzone przez osobę znającą język, test kompletności zielony, staging na telefonie i komputerze. GitHub 699, komentarz właścicielki: tylko francuski.
- Roadmapa nie ma slice'u dla angielskiego US ani papieru Letter; wzmianka „później” jest tylko w `decisions.md:14`.

## Related Research

- `context/changes/i18n-foundation/research.md` — stan przed F-04 (adresy, `<head>`, zapis, głośnik)
- `context/archive/2026-12-20-gh683-glosnik-polecenia/research.md` — głos wybiera się jawnie, samo `lang` nie wystarcza

## Open Questions

Decyzje dla planu (właścicielka):

1. **Zakres jednego PR-a i kolejność.** Ok. 400 napisów na ekranie i kilkadziesiąt drukowanych w ok. 105 plikach. Do rozstrzygnięcia: fazy po obszarach (np. ekran wspólny → poziomy i pasek → druk i głośnik → waluta → włączenie na produkcji), każda z flagą `inProduction: false` do ostatniej.
2. **Jak tekst z `lib` dostaje język:** klucze w danych i `t()` przy renderze albo parametr `language` w funkcjach `lib` (Architecture Insights).
3. **Długie teksty na A4:** skracać angielski tekst do limitu, dzielić na zdania, czy zmienić regułę dymka (np. zmniejszanie czcionki, łamanie w zdaniu). Do tego dwa dzisiejsze polskie przekroczenia: poprawić w S-72 czy osobno.
4. **Miniatury katalogu:** drugi zestaw `public/thumbnails/en/*.svg` z `build-thumbnails.mjs` czy miniatury bez tekstu.
5. **GBP:** skąd obrazki monet i banknotów (£1, £2 monety; £5, £10, £20, £50 banknoty; £100 nie ma w obiegu, więc Poziom „trudny” kończy się na 50), czy rysunek dostaje plakietkę wartości jak dolary, co ukrywa podsumowanie profilu przy walucie domyślnej.
6. **Tłumaczenie sprawdza osoba znająca język** (blokada w roadmapie i GitHub 700): kto i w jakiej formie (plik słownika, wydruki, staging).
7. **Okna świąt w UK** (Mothering Sunday, Father's Day, Dzień Dziecka): zostają polskie daty, czy okna zależą od języka (osobny slice?).
8. **Imiona profili:** sortowanie i porównanie po języku strony czy dalej po polsku.
9. **Zakres e2e po angielsku:** cienka warstwa per obszar zamiast kopii 77 specyfikacji (propozycja przeszukania) oraz nowe ryzyka w `test-plan.md`.

Do sprawdzenia przed planem druku: czy „Start”/„Meta” na Poziomie 6 labiryntu mieszczą się w marginesie 10 mm po polsku (szacunek przeszukania mówi, że nie).
