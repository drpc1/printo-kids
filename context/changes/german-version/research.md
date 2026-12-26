---
date: 2026-12-26T01:00:00+01:00
researcher: Claude (Opus 5.6)
git_commit: 8362788febced0edd5699ef65a9a31554cbbb690
branch: claude/german-version-plan
repository: drpc1/printo-kids
topic: "S-73 german-version: co trzeba dodać i zmienić, żeby cała aplikacja, każda karta w druku A4 i głośnik działały po niemiecku na mechanizmie F-04 i wzorcu S-72"
tags: [research, i18n, german, print, speech, money, clock, S-73]
status: complete
last_updated: 2026-12-26
last_updated_by: Claude (Opus 5.6)
---

# Research: wersja niemiecka (S-73, GitHub 701)

**Git Commit**: 8362788f (merge PR 738) · **Branch**: claude/german-version-plan · **Repository**: drpc1/printo-kids

Research zrobiony bez rozmowy z użytkowniczką i bez subagentów. Numery linii i liczby dotyczą commita 8362788f, czyli stanu **przed** zamknięciem S-72. Po jego zamknięciu część trzeba sprawdzić ponownie (lista w `plan.md`).

## Research Question

Co trzeba dodać i zmienić, żeby rodzic używał aplikacji po niemiecku, drukował każdy z 16 rodzajów kart po niemiecku na jednej stronie A4, a głośnik czytał po niemiecku? W szczególności: które polecenia są najciaśniejsze w dymku i w linii bez postaci, jaka waluta, zegar i pory dnia, odmiana, głos, adres `/de/`, miniatury, testy i smoke.

## Summary

1. **Mechanizm F-04 przyjmie trzeci język prawie bez zmian, z jednym wyjątkiem: przełącznik języka.** `languageSwitchTarget` wybiera pierwszy inny język z rejestru (`src/lib/language-switch.ts:22`). Przy kolejności `pl`, `en`, `de` ze strony polskiej prowadzi do angielskiej, a z angielskiej do polskiej. Do niemieckiej nie prowadzi z żadnej. Adresy, `lang`, `hreflang`, canonical i przeniesienie z polskiego aliasu biorą listę języków z rejestru.
2. **Język wchodzi do rejestru tylko w całości.** Wpis `de` od razu wymaga pełnego słownika (typ `Record<LanguageId, …>` i test kompletności), domyślnej waluty, nazw głosów, miniatur 16 kart i poleceń, które mieszczą się w druku. Etapy S-72, w których polskie teksty przechodziły do słownika po kawałku, tu się nie powtórzą.
3. **Druk ma twarde limity w znakach.** Najciaśniejsze są cztery polecenia: krzyżówka (0 znaków zapasu do 54), pierwsze zdanie Kodowania w Zapisz (2 do 52), drugie zdanie sudoku (3 do 52) i nonogram średni i trudny (5 do 54). Podpis przed kształtami w sudoku mieści najwyżej 5 znaków.
4. **Jedno długie zdanie to większe ryzyko niż dwa krótsze.** W dymku jedno zdanie złamie się na dwie linie, ale bez postaci zdanie szersze niż strona rzuca błąd, bo linia dzieli się tylko między zdaniami.
5. **Waluta i zegar nie wymagają nowego mechanizmu.** Euro ma już obrazki i poziomy. Trzeba dopisać domyślną walutę dla `de`. Pory dnia to cztery słowa w słowniku; zakresy godzin są wspólne.
6. **Odmiana jest prosta w liczbie mnogiej, a trudna w parametrach.** Jest jeden klucz z formami `Intl.PluralRules` i niemiecki potrzebuje dwóch form. Kłopotem są szablony z `{level}`, `{category}`, `{name}` i `{title}`, bo niemiecki odmienia przymiotnik i rodzajnik.
7. **Testy same obejmą niemiecki tam, gdzie chodzą po `LANGUAGES`.** Osobno trzeba poprawić testy, które mają wpisaną parę pl i en albo używają `de` jako przykładu nieznanego języka.
8. **Przegląd przez osobę znającą niemiecki blokuje produkcję** (GitHub 701). Dzisiejszy arkusz przeglądu ma kolumny polską i angielską i jest na stałe zbudowany dla angielskiego.

## Detailed Findings

### 1. Rejestr, adresy i strona pod `/de/`

- Rejestr ma dwa języki: `pl` i `en` (`en-GB`, `inProduction: false`), `src/i18n/languages.ts:14-17`. Wpis niemiecki potrzebuje `id`, `tag`, `hreflang`, `nativeName` i `inProduction`.
- F-04 zdecydowało: prefiks języka i wspólna część karty, z przykładem `/de/maze` wprost (`context/archive/2026-12-21-i18n-foundation/decisions.md`, wiersz „Adresy”). Przetłumaczonych ścieżek nie ma.
- `availableLanguages(hostname)` na hoście produkcji zwraca tylko języki z `inProduction: true`, a na pozostałych hostach wszystkie (`src/i18n/languages.ts:34-37`). Niemiecki w przygotowaniu będzie więc na stagingu, lokalnie i w e2e, a na produkcji da 404.
- `Layout.astro` buduje listę `moveTo` z `availableLanguages`, a `languageHead` dostaje tę samą listę (`src/layouts/Layout.astro:20-25`). Trzeci język nie wymaga tam zmiany.
- Kolejność alfabetyczna idzie po tagu języka (`src/lib/cards.ts:175`, `src/lib/cards.ts:204`, `src/lib/sheet/character.ts:372`, `src/lib/symmetry/templates.ts:96`, `src/lib/child-profiles.ts:254`). W Node 22 z tagiem `de-DE` próba dała kolejność „Affe, Ähre, Ofen, Öl, Strasse, Straße, Übung, Uhr, Zebra”, czyli umlauty stoją przy swoich literach.

### 2. Przełącznik języka

- Dziś to jeden link 44 px z kodem drugiego języka (`src/components/LanguageSwitch.tsx`). Stoi w rogu profilu (`src/components/ProfileCorner.tsx:332`) i na „Jak to działa” (`src/pages/how-it-works.astro:69`).
- Komentarz w kodzie zapowiada zmianę: „With a third language (S-73) the switch becomes a list” (`src/lib/language-switch.ts:13-14`). Tak samo decyzja F-04: przy trzecim języku mała lista. Powód jednego przycisku: rodzime nazwy nie mieszczą się obok rogu na 360 px.
- W katalogu `src/components/ui` jest `dialog`, a nie ma menu ani popovera (pliki: button, dialog, input, separator, switch, tooltip). Listy wyboru aplikacji, np. postaci, otwierają się w oknie z wierszami `DIALOG_ROW_CLASS` (`src/components/CharacterChoiceControl.tsx:100`).
- `tests/e2e/language.spec.ts` klika przełącznik przez pomocnika `englishSwitch` (linia 35) i pilnuje 44 px, braku nakładania na róg profilu z najdłuższym imieniem i ukrycia w druku. Zmiana na listę zmienia ten plik.

### 3. Słownik i co wymusza typ

- Trzy miejsca nie skompilują się bez `de`: `MESSAGES` (`src/i18n/t.ts:7`), `PAGE_MESSAGES` (`src/i18n/page-text.ts:7`) i `DEFAULT_CURRENCY` (`src/lib/money/currencies.ts:21`). Czwarte to `GENDER_NAMES` w głosie (`src/lib/play/speech-voice.ts:33`), a piąte tabela `expected` w teście zdań (`src/lib/play/screen-instructions.test.ts:31`).
- Zakres: 411 tekstów, z tego 352 w słowniku aplikacji (policzone z `MESSAGES.pl`) i 59 w słowniku stron (`context/changes/english-version/translation-review.md`). Moduły językowe: `common`, `catalog`, `card-page`, `levels`, `characters`, `profile`, `play`, `sheet` oraz `pages` i `how-it-works`.
- Reguła depcruise o słowniku stron obejmie `de` bez zmian, bo wzorzec to `messages/[a-z]+-pages` i `messages/[a-z]+/(pages|how-it-works)` (`.dependency-cruiser.cjs:156`).
- Moduł słownika dodany bez rejestracji byłby sierotą; reguła `no-orphans` jest ostrzeżeniem, nie błędem (`.dependency-cruiser.cjs:16-23`).
- Rozmiar: przeniesienie tekstów strony karty w fazie 2 S-72 powiększyło wspólny fragment `paths.*.js` z 3 750 do 24 033 B (gzip z 1 560 do 7 335 B) dla dwóch języków, a `/maze` o 3,4% gzip (`context/changes/english-version/reviews/impl-review-phase-2.md:151-156`). Fazy 4 i 6 S-72 dołożyły teksty druku i gry, więc punkt odniesienia trzeba zmierzyć od nowa. Każda wyspa ładuje dziś wszystkie języki.

### 4. Druk: limity w znakach

Zmierzone 2026-12-26 skryptem jednorazowym, który woła `allInstructions`, `bubbleLines` i `plainInstructionLines`. Tabela jest przeliczona na c25e1939, po poprawkach angielskiego; limity się nie zmieniły. To szacunek z liczby liter, ten sam, którym posługują się układ i testy. Nie zastępuje próbnego wydruku.

**Skąd limity:**

- **Dymek**: tekst 6,2 mm, 0,52 wielkości czcionki na literę (`src/lib/sheet/speech.ts`, `SPEECH_BAND`). Najwęższy dymek ma własny obrazek rodzica: 152 mm (`src/lib/sheet/speech.test.ts:31`), czyli **47 znaków** w linii.
- **Jedno zdanie dłuższe niż 47 znaków** łamie się na dwie linie (`breakSentence`, `speech.ts:93`). Test dopuszcza najwyżej dwie linie (`speech.test.ts:90`).
- **Dwa zdania**: za szeroka linia dostaje mniejszą czcionkę, z zapasem 3 mm i nie mniej niż 5,5 mm (`speech.test.ts:97`). Pomiar: 52 znaki dają 5,5 mm i przechodzą, 53 znaki dają 5,4 mm i test jest czerwony. Limit zdania to **52 znaki**.
- **Bez postaci**: 0,5 wielkości czcionki na literę i 190 mm (`src/lib/sheet/plain-instruction.ts:20`). Daje to **54 znaki** przy 7 mm i **58** przy 6,5 mm. Linia dzieli się tylko między zdaniami, a za szerokie zdanie rzuca błąd.
- **Dwie linie też są przypięte**: dyktando i Kodowanie w Zapisz muszą być szersze niż strona. Polecenie do 54 znaków da tam jedną linię i czerwony test.
- **Jedna linia bez postaci jest przypięta testem** dla każdej karty poza sudoku, dyktandem i Kodowaniem w Zapisz (`src/lib/plain-instruction-cards.test.ts:19`). Druga linia na innej karcie zmienia wysokość polecenia, czyli układ kartki.

**Polecenia od najciaśniejszego.** „Zapas” to limit minus dłuższa z wersji pl i en. Zdania liczone osobno tam, gdzie karta i tak ma dwie linie.

| Klucz                                                           | Co ogranicza                      | Limit  | pl     | en     | Zapas |
| --------------------------------------------------------------- | --------------------------------- | ------ | ------ | ------ | ----- |
| `sheet.krzyzowka.instruction`                                   | całość w jednej linii bez postaci | 54     | 54     | 53     | **0** |
| `sheet.kodowanie.zapisz.instruction`, 1. zdanie                 | linia dymka                       | 52     | 43     | 50     | **2** |
| `sheet.sudoku.instruction`, 2. zdanie                           | linia dymka                       | 52     | 49     | 37     | **3** |
| `sheet.nonogram.instruction`                                    | jedna linia bez postaci           | 54     | 43     | 49     | **5** |
| `sheet.pieniadze.instruction`                                   | jedna linia bez postaci           | 54     | 46     | 43     | 8     |
| `sheet.odnajmniejszego.instruction`                             | jedna linia bez postaci           | 58     | 48     | 51     | 7     |
| `sheet.liczby.byOne.instruction`                                | jedna linia, jedno zdanie         | 58     | 43     | 49     | 9     |
| `sheet.szlaczki.dotsThenFree.instruction`                       | jedna linia, jedno zdanie         | 54     | 45     | 42     | 9     |
| `sheet.kodowanie.wykonaj.instruction`                           | jedna linia bez postaci           | 54     | 44     | 43     | 10    |
| `sheet.szlaczki.line.instruction`                               | jedna linia, jedno zdanie         | 54     | 32     | 44     | 10    |
| `sheet.dyktando.instruction`, dłuższe zdanie                    | linia dymka                       | 52     | 40     | 39     | 12    |
| `sheet.zegar.odczytaj.instruction`                              | jedna linia bez postaci           | 54     | 33     | 42     | 12    |
| `sheet.liczby.byFive.instruction`                               | jedna linia, jedno zdanie         | 58     | 40     | 45     | 13    |
| `sheet.symetria.instruction`                                    | jedna linia, jedno zdanie         | 54     | 40     | 36     | 14    |
| `sheet.kodowanie.zapisz.instructionGrouped`, dłuższe zdanie     | linia dymka                       | 52     | 32     | 42     | 10    |
| `sheet.liczby.byTwo.instruction`, `sheet.sekwencje.instruction` | jedna linia bez postaci           | 58, 54 | 38, 34 | 43, 39 | 15    |

Pozostałe polecenia (zegar `dorysuj` i `polacz`, `kopiuj`, `niepasuje`, `cienie`, nonogram łatwy, szlaczki `dots`) mają co najmniej 16 znaków zapasu.

**Wniosek roboczy, nie pomiar:** gdyby niemiecki był o 20% dłuższy od angielskiego, limit przekroczy pięć poleceń: krzyżówka (ok. 64 z 54), nonogram (59 z 54), pierwsze zdanie Kodowania (60 z 52), „Od najmniejszego” (61 z 58) i `liczby.byOne` (59 z 58). Przyrost 20% jest założeniem; prawdziwe długości da dopiero szkic tekstów w fazie 2 planu.

**Krótkie napisy na kartce:**

- `sheet.sudoku.use`: 14 mm miejsca i czcionka 5 mm (`src/lib/sudoku/shape-list.ts:18-21`), test liczy 0,55 na literę (`shape-list.test.ts:13,87`). Mieści się **5 znaków**, z dwukropkiem. Dłuższe słowo wymaga szerszego pola, a to zmienia rozkład kształtów w ramce.
- `sheet.label.start` i `sheet.label.finish`: angielskie „Finish” ma 6 znaków i mieści się dzięki wyrównaniu do ściany labiryntu (`src/lib/sheet/layout.ts:7,56-65`). Krótkie słowo niemieckie nie powinno być gorsze. „Start” stoi też w kółku Kodowania (`src/lib/coding/sheet.ts:43-44`), gdzie zapas na Poziomie 4 to 1,3 mm (`context/changes/english-version/decisions.md`, przypadek 14).

**Pułapki kropki:** `instructionLines` tnie tekst po `.`, `?` i `!` ze spacją (`speech.ts:67`). Skrót typu „z. B.” albo liczebnik porządkowy z kropką („1. Feld”) rozciąłby zdanie na trzy linie. W poleceniach nie może ich być.

### 5. Waluta na „Kto ma więcej”

- Decyzja F-04 i PRD: domyślna waluta niemieckiego to euro (`context/foundation/prd.md`, „Wersje językowe”). Waluta zapisana w profilu albo w ostatnich parametrach wygrywa.
- Euro ma nominały (`src/lib/money/currencies.ts`, `PIECES.eur`) i 7 plików z `eur` w `public/money`. Faza walutowa, jak funty w S-72, nie jest potrzebna.
- `moneyCurrenciesOf` stawia domyślną walutę języka pierwszą na liście, a podsumowanie profilu ukrywa ją dla każdego języka osobno. Oba biorą `DEFAULT_CURRENCY`.
- Zapis kwoty jest w słowniku: polski ma znak po liście wartości (`money.list.eur`: „{values} €”), angielski przed każdą („€{value}”). Niemiecki pisze znak po liczbie, więc używa układu polskiego.
- Zmienna część testu: `src/lib/card-settings.test.ts:203` i `src/lib/card-summary.test.ts:75` mają wpisane tylko pl i en.

### 6. Zegar i pory dnia

- Decyzja F-04: jedna reguła we wszystkich językach, przełącznik 24 h i słowo pod tarczą, zegar cyfrowy „7:30” i „19:05”. `formatClockTime` nie zależy od języka (`src/lib/clock/card.ts:50`).
- Zakresy: rano 5–11, po południu 12–17, wieczorem 18–21, w nocy 22–4 (`src/lib/clock/levels.ts:141-146`). Godzin granicznych i 0:xx generator nie losuje (linia 152). Na kartce słowo stoi więc tylko przy 6–10, 13–16, 19–20 oraz 23 i 1–3.
- Dla niemieckiego otwarte jest jedno słowo: poranek 6–10 to „morgens” albo „vormittags”. Słownik ma jedno słowo na porę, a po 10:00 „morgens” brzmi inaczej niż o 6:00. 13:xx bywa też nazywane „mittags”. To pytanie do osoby znającej niemiecki.
- Miejsce: angielskie „in the afternoon” (16 znaków) ma 2,2 mm zapasu w trybie Połącz z postacią (`context/changes/english-version/print-fit/report.md:61`). Jednowyrazowe słowa niemieckie do 11 znaków („nachmittags”) są krótsze.
- Polecenia karty zegara nie zapisują godziny słowami, więc różnica „halb acht” (7:30) nie trafia na kartkę ani do głośnika.

### 7. Odmiana i liczba mnoga

- `Intl.PluralRules("de-DE")` ma dwie kategorie, `one` i `other`; 0, 2 i 21 dają `other` (sprawdzone w Node 22).
- Klucz z formami mnogimi jest jeden: `levels.sudoku.blanks` (`src/i18n/messages/en/levels.ts:38-39`). Test wymaga `{count}` w każdej formie, więc „1 …”, a nie słowo.
- Monety i banknoty mają własne klucze `money.coin.one|many` i `money.note.one|many`, wybierane według liczby nominałów, a nie przez reguły języka.
- **Parametry w środku zdania** są w `failure.exhaustedLevel`, `failure.exhaustedCategory`, `remember.saved`, `bar.setFavorite`, `profile.editName`, `profile.deleteName`, `profile.deleteQuestion`, `play.title`, `howItWorks.openCard` i `summary.numberedBadge`. Nazwa poziomu to przymiotnik („łatwy”), który w niemieckim zmienia końcówkę zależnie od miejsca. Bezpieczny układ: parametr w cudzysłowie albo po dwukropku, bez rodzajnika. Angielski robi to samo w `failure.*` (‘{level}’). Dopełniacz imienia („{name}s Profil”) psuje się przy imionach na -s, -x i -z.
- Akapity `howItWorks.seasons.windows` i `.events` pisze się w każdym języku osobno, z odmienionymi nazwami. Nie składa się ich z etykiet.
- Kształty Sekwencji dostają wielką literę w kodzie z tagiem języka (`src/components/SequencePlayBoard.tsx:51`). Niemieckie rzeczowniki i tak zaczynają się wielką.
- Listy w opisach poziomów składa `Intl.ListFormat` z tagiem języka (`src/lib/money/levels.ts:70`); dla `de-DE` wychodzi „a, b und c”.

### 8. Głos głośnika

- `pickVoice` bierze tag języka polecenia: najpierw głos z urządzenia, w puli najpierw region, potem kobiecy (`src/lib/play/speech-voice.ts`). Tag `de-DE` stawia głosy z Niemiec przed austriackimi i szwajcarskimi, a gdy innych nie ma, bierze je.
- `GENDER_NAMES` potrzebuje wpisu `de`. Kandydaci z listy głosów projektu Readium ([de.json](https://raw.githubusercontent.com/readium/speech/main/json/de.json), odczyt 2026-12-26):
  - kobiece: Katja, Hedda (Windows), Seraphina, Amala (Edge), Anna, Petra, Helena (Apple), „Google Deutsch” (Chrome), a poza de-DE Ingrid (AT) i Leni (CH);
  - męskie: Stefan (Windows), Conrad, Killian, Florian (Edge), Markus, Viktor, Yannick, Martin (Apple), a poza de-DE Michael i Jonas (AT), Karsten i Jan (CH).
- Lista pochodzi z zewnętrznego źródła. Nie sprawdzono jej na urządzeniach. Głos nieznany z nazwy nadal zadziała, tylko z niższym miejscem w kolejności.
- Zdania tylko do głośnika mają 7 kluczy `speech.*`. Test zabrania w nich cyfr, znaków i wielokropka, więc liczby pisze się słowami. Pozostałe karty na ekranie czytają polecenie z kartki.
- Przycisk pojawia się tylko, gdy urządzenie ma głos języka polecenia. Mock e2e potrzebuje niemieckiego głosu (`tests/e2e/speech-mock.ts:29-36`).

### 9. Miniatury i ekran 360 px

- `scripts/build-thumbnails.mjs:1257` chodzi po `LANGUAGES` i pisze do `public/thumbnails/<język>/`. Angielski zestaw to 16 plików i ok. 721 KB, niemiecki będzie podobny. `src/lib/cards.test.ts:28-42` jest czerwony bez plików i tekstu w danym języku, więc miniatury wchodzą **w tym samym PR** co wpis w rejestrze.
- Miniatura drukuje polecenie, więc każda poprawka polecenia po przeglądzie wymaga ponownego `npm run thumbnails`.
- Kolumna katalogu na telefonie 360 px ma 148 px (360 minus 2 × 24 px marginesu i 16 px odstępu; `src/pages/index.astro:12`, `src/components/CardCatalog.astro:62`). Tytuł ma 16 px i zawija się tylko na spacji. W `src` nie ma `hyphens`, więc jedno słowo szersze niż kolumna wystanie.
- Przy ok. 8 px na literę (szacunek) kolumna mieści ok. 18 liter bez spacji. Tag umiejętności na miniaturze ma 12 px i ok. 120 px na tekst, czyli też ok. 19 liter. Pojedyncze złożenia do 15 liter powinny wejść; trzeba to sprawdzić w przeglądarce.
- Najdłuższe teksty paska dziś to `bar.copyDrawingLevel` (30 znaków) i `bar.setFavorite` (27 z parametrem). Przyciski mają `whitespace-nowrap` (`src/components/ui/button.tsx:8`), więc to one, a nie zawijane akapity, wystają najłatwiej.

### 10. Testy, smoke i arkusz przeglądu

**Obejmą niemiecki same** (chodzą po `LANGUAGES`): kompletność słowników, dymek i linia bez postaci, podpis sudoku, układ zegara, miniatury, adres formularza opinii.

**Wymagają zmiany:**

| Plik                                                                                                                                              | Dlaczego                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `src/i18n/languages.test.ts:27-31, 46, 56-64, 91`                                                                                                 | wpisana lista języków; `de` jako przykład **nieznanego** id i tagu |
| `src/lib/language-choice.test.ts:18`                                                                                                              | `de` jako nieznany zapisany wybór                                  |
| `src/lib/language-head.test.ts`, `language-switch.test.ts`, `language-route.test.ts`                                                              | dokładne listy adresów i jeden cel przełącznika                    |
| `src/i18n/messages.test.ts:36-54`                                                                                                                 | moduły wpisane dla pl i en                                         |
| `src/lib/money/currencies.test.ts`, `card-settings.test.ts:203`, `card-summary.test.ts:75`, `cards.test.ts:66, 252`, `child-profiles.test.ts:536` | wpisane pl i en                                                    |
| `src/lib/play/screen-instructions.test.ts`                                                                                                        | wypisane zdania każdej karty w każdym języku                       |
| `tests/e2e/language.spec.ts`, `play-speaker.spec.ts`, `speech-mock.ts`                                                                            | dokładna lista `hreflang`, przełącznik, głos                       |
| `scripts/smoke.mjs:109-177`                                                                                                                       | kroki tylko dla `/en/`                                             |

- Angielskie e2e to 6 plików i 1155 linii (`tests/e2e/english-*.spec.ts`). Kopia dla niemieckiego podwoiłaby je, a S-74–S-76 zrobiłyby to jeszcze trzy razy. `english-cards.spec.ts` bierze teksty z `t("en", …)` i `allInstructions`, więc da się go sparametryzować językiem.
- `english-cards.spec.ts` szuka polskich słów, a wśród nich „profil” i „brak”. „Profil” jest też słowem niemieckim, więc lista wymaga wersji dla języka. Dla niemieckiego trzeba szukać także resztek angielskiego, bo słownik może powstać z angielskiego wzoru.
- `scripts/translation-review.mjs` importuje moduły `en`, pisze do folderu `english-version` i ma na stałe adresy `/en/…` (linie 9-12, 21-24). Osoba znająca niemiecki może nie znać polskiego, więc arkusz potrzebuje kolumny angielskiej obok polskiej i niemieckiej.

### 11. Treści zależne od kraju

- **Formularz opinii**: `footer.feedbackUrl` jest per język. Niemieckiego formularza nie ma. Test przyjmuje adresy `forms.gle` i `docs.google.com/forms` (`src/i18n/messages.test.ts:67`, po PR 739).
- **Święta**: okna postaci mają polskie daty (`src/lib/sheet/character.ts:23-34`): Dzień Babci i Dziadka w styczniu, Dzień Matki 26.05, Dzień Ojca 23.06, początek szkoły 1.09. W Niemczech Dzień Matki to druga niedziela maja, a Dzień Ojca wypada w Wniebowstąpienie (między 30.04 a 3.06), więc okna się rozjeżdżają. S-72 przyjęło dla Wielkiej Brytanii: okna zostają, tłumaczą się nazwy.
- **Impressum**: niemieckie prawo wymaga danych dostawcy od części stron. Według izb handlowych decyduje nie to, czy strona jest płatna, ale czy taka oferta zwykle ma charakter zarobkowy ([IHK Chemnitz](https://www.ihk.de/chemnitz/recht-und-steuern/rechtsinformationen/internetrecht/pflichtangaben-im-internet-die-impressumspflicht-4401580), [IHK Osnabrück](https://www.ihk.de/osnabrueck/recht-und-fair-play/recht/internetrecht/informationspflichten-im-internet-1085374)). Czy dotyczy to darmowej strony prowadzonej z Polski, źródła nie mówią. **Niesprawdzone**, pytanie do właścicielki przed produkcją.

## Code References

- `src/i18n/languages.ts:14-17` — rejestr języków
- `src/lib/language-switch.ts:16-28` — jeden cel przełącznika, do zmiany na listę
- `src/i18n/t.ts:7`, `src/i18n/page-text.ts:7` — słowniki wymagane przez typ
- `src/lib/sheet/speech.ts:67-122` — podział na zdania, łamanie i zmniejszanie linii w dymku
- `src/lib/sheet/plain-instruction.ts:50-72` — linia bez postaci i błąd za szerokiego zdania
- `src/lib/plain-instruction-cards.test.ts:19` — które karty mogą mieć dwie linie
- `src/lib/sudoku/shape-list.ts:18-24` — miejsce na podpis przed kształtami
- `src/lib/money/currencies.ts:21` — domyślna waluta
- `src/lib/clock/levels.ts:141-152` — pory dnia i godziny graniczne
- `src/lib/play/speech-voice.ts:33-45` — nazwy głosów
- `scripts/build-thumbnails.mjs:1257` — miniatury dla każdego języka
- `scripts/translation-review.mjs:9-24` — arkusz na stałe dla angielskiego

## Architecture Insights

- **Rejestr jest punktem włączenia.** Dodanie wpisu włącza język na stagingu, w testach, miniaturach i adresach jednocześnie. Przed wpisem da się przygotować tylko mechanizm i materiały, nie widoczną wersję.
- **Limity druku są niezależne od języka.** Zmiana układu dla niemieckiego zmienia też polskie i angielskie kartki, chyba że nowa reguła działa tylko przy za długim tekście, jak łamanie z S-72.
- **Test kompletności mierzy obecność, nie jakość.** Zielony wynik przy niemieckim słowniku nie znaczy, że tekst jest poprawny.
- **Wszystko, co powstanie raz jako „parametr języka”** (przełącznik, e2e, arkusz przeglądu, smoke), posłuży też S-74–S-76.

## Historical Context

- F-04, `context/archive/2026-12-21-i18n-foundation/decisions.md`: adresy, waluta per język, jedna reguła zegara, głos według języka polecenia, lista przy trzecim języku. Decyzje o długich tekstach odłożono do slice'u danego języka.
- S-72, `context/changes/english-version/decisions.md`: 16 przypadków druku i zasady 1–4 dymka. Obowiązują „w każdym języku”.
- S-72, przeglądy faz w `context/changes/english-version/reviews/`. Lekcje, które wracają tutaj:
  - tekst czytany tylko na serwerze idzie do słownika stron, bo inaczej rośnie paczka przeglądarki;
  - nowy test trzeba zobaczyć czerwony na zepsutym kodzie;
  - rozmiar paczki mierzy się przed i po fazie, a decyzja o ładowaniu jednego języka zapada na liczbach;
  - prawdziwa czcionka bywa szersza od szacunku („Meta” o ok. 1,3 mm), więc wydruk jest konieczny;
  - angielskie nazwy wróciły z przeglądu użytkowniczki do poprawy po zbudowaniu miniatur i testów, więc niemiecki przegląd tekstów drukowanych warto zrobić **przed** nimi.
- Decyzja użytkowniczki 2026-12-24 dla angielskiego: „the child”, a nie „your child”. Niemiecki odpowiednik to „das Kind”.

## Related Research

- `context/changes/english-version/research.md`
- `context/archive/2026-12-21-i18n-foundation/research.md`

## Open Questions

Decyzje użytkowniczki są w `plan.md`, sekcja „Otwarte pytania”. Czego ten research nie ustalił:

- prawdziwe długości niemieckich poleceń (nie ma jeszcze tłumaczenia);
- wygląd długich słów na 360 px w przeglądarce;
- nazwy niemieckich głosów na prawdziwym iPhonie i Androidzie;
- stan kodu po fazie 7b S-72 i po S-78;
- obowiązek Impressum.
