# Wersja portugalska (S-75, GitHub 703) — plan

## Overview

Rodzic wybiera portugalski, używa całej aplikacji po portugalsku, drukuje każdy z 16 rodzajów kart po portugalsku na jednej stronie A4, a głośnik w grze czyta po portugalsku. Plan idzie wzorem niemieckiego i opisuje dokładniej to, co w tym języku jest inne: kółko startu, pory dnia, głos, trzy formy liczby mnogiej i dwa tony zwracania się.

**Trzy warunki, których plan nie omija:**

1. **S-72 musi być zamknięte.** W dniu planowania (2026-12-26) nie jest.
2. **Faza 1 planu niemieckiego („Mechanizm na wiele języków”) musi być zmergowana do `main`.** Daje przełącznik z listą, testy bez wpisanej pary języków oraz arkusz, smoke i e2e z parametrem języka. Ten plan jej nie powtarza. Jeśli S-75 ruszy przed S-73, najpierw trzeba wykonać tamtą fazę, osobnym PR.
3. **Tłumaczenie musi sprawdzić osoba znająca portugalski z Portugalii** (GitHub 703). Do tego czasu portugalski działa na stagingu, a na produkcji daje 404.

## Założenia

Plan powstał bez rozmowy. Tam, gdzie skill zadałby pytanie, przyjęta jest rekomendacja. Prawdziwe wybory są też w „Otwartych pytaniach”.

- **Wariant europejski** (Portugalia) to decyzja użytkowniczki z 2026-12-26. Nie jest otwarta.
- **Wpis w rejestrze**: `id: "pt"`, `tag: "pt-PT"`, `hreflang: "pt"`, `nativeName: "Português"`. Sam kod języka w `hreflang`, bo innej wersji portugalskiego nie ma. Angielski robi tak samo.
- **Reguła głosu się nie zmienia**: urządzenie przed siecią, potem region, potem płeć.
- **Pisownia** po Porozumieniu ortograficznym 1990, jak w portugalskiej szkole.
- **O dziecku** piszemy „a criança”, zgodnie z decyzją „the child” z 2026-12-24.
- **Okna świąt zostają**, jak w S-72.
- **Teksty portugalskie w planie i researchu to szkic agenta**, niesprawdzony przez osobę znającą portugalski.
- Każda faza to osobny PR do `main`, z `/10x-impl-review` przed PR.
- Research i przegląd planu zrobione bez subagentów.
- Skrótu `plan-brief.md` nie ma, tak jak w planie niemieckim, bo zlecenie wymieniało trzy pliki.
- Numery linii dotyczą commita 8362788f.

## Current State Analysis

Szczegóły i źródła są w `research.md`. To, co wspólne z niemieckim, jest w jego researchu.

- Wpis w rejestrze włącza język wszędzie naraz: słowniki, waluta, głosy, miniatury i testy druku.
- Zalecany szkic 31 kluczy `sheet.*` przechodzi sześć istniejących plików testów układu.
- Kółko startu w Kodowaniu ma stały rozmiar czcionki i żadnego testu szerokości.
- Słowo pory dnia zależy od czterech zakresów, z których wynikają też godziny graniczne generatora.
- Euro ma obrazki i poziomy, więc fazy walutowej nie potrzeba.

### Key Discoveries:

- **Trzy polecenia w dosłownym tłumaczeniu się nie mieszczą**: krzyżówka (72 z 54 znaków), „Od najmniejszego” (65 z 58) i nonogram (56 z 54). Każde ma krótszą wersję.
- **Najciaśniejsze w szkicu są** pierwsze zdanie Kodowania w Zapisz (2 znaki zapasu) i „Od najmniejszego” (3).
- **„Início” ma 6 liter, a kółko mieści 5** (szacunek). „Partida” ma 7 i nie zmieści się także w prawdziwej czcionce.
- **Noc to dwa słowa**: „da noite” przy 23 i „da madrugada” przy 1–3.
- **Chrome na komputerze ma tylko głos brazylijski** (lista Readium).
- **Test kompletności wymaga formy `many`**, której aplikacja nigdy nie pokaże.
- **„Meta” i litera „ó” są na liście polskich resztek** w `tests/e2e/english-cards.spec.ts:10-13`, a po portugalsku są poprawne.
- **Miniatura labiryntu skopiowana z polskiej przejdzie test**, bo `src/lib/cards.test.ts:33-36` rozpoznaje język po słowie mety, a „Meta” jest wspólna.

## Desired End State

- `/pt/` i każda strona karty pod `/pt/<karta>` mają cały interfejs po portugalsku, `lang="pt-PT"` i `hreflang="pt"`.
- Każda karta, poziom i tryb drukuje się po portugalsku na jednej stronie A4 z marginesem 10 mm, z postacią, bez niej i z własnym obrazkiem.
- Napis startu mieści się w kółku Kodowania na każdym poziomie, na kartce i na ekranie.
- Przy 24 h słowo pod tarczą pasuje do godziny, także przy 1:00–3:59.
- „Kto ma więcej” bez profilu startuje w euro.
- Głośnik na `/pt/…` czyta portugalskie polecenie głosem portugalskiego, z Portugalii, gdy urządzenie taki ma. Bez głosu portugalskiego przycisku nie ma.
- Osoba znająca portugalski z Portugalii przejrzała wszystkie teksty, a jej poprawki są w słowniku.
- Produkcja podaje `/pt/…`. Kartki i strony w pozostałych językach wyglądają jak przed zmianą.

## What We're NOT Doing

- Fazy 1 planu niemieckiego. To warunek wstępny.
- Wersji brazylijskiej ani osobnego adresu dla regionu.
- Zmiany kolejności głosów ani ukrywania głośnika przy głosie z innego regionu, chyba że użytkowniczka wybierze inaczej (pytanie 5).
- Zmiany godzin, które losuje zegar, i zapisu „7:30”.
- Zmiany znaków działań na krzyżówce. Jeśli osoba sprawdzająca je zakwestionuje, powstanie osobna zmiana, bo dotyczy to też innych języków.
- Okien świąt według kalendarza Portugalii.
- Przetłumaczonych adresów, wykrywania języka przeglądarki i nagranych poleceń (S-77).
- Nowych postaci, obiektów ani poziomów.

## Implementation Approach

Najpierw zapadają decyzje o tekstach drukowanych, bo zależą od nich układ, miniatury i testy. Potem dwie zmiany w druku, jeszcze bez nowego języka, więc łatwo sprawdzić, że nic się nie zmieniło w pozostałych. Dopiero wtedy wchodzi cały język naraz.

| Faza | Co daje                                     | Zależy od                       |
| ---- | ------------------------------------------- | ------------------------------- |
| 1    | przyjęte teksty drukowane i czytane, zasady | trzy warunki wyżej, pytania 1–3 |
| 2    | kółko startu i piąte słowo pory dnia        | faza 1, pytanie 4               |
| 3    | portugalski na stagingu                     | faza 2, pytanie 5               |
| 4    | e2e, smoke, próbny druk                     | faza 3                          |
| 5    | poprawki osoby znającej portugalski         | faza 4, pytanie 6               |
| 6    | produkcja i dokumenty                       | faza 5, pytania 7–9             |

**Faza 2 jest wspólna dla S-74 i S-75.** Robi ją ta zmiana, która ruszy pierwsza. Druga sprawdza tylko, że jej słowa się mieszczą, i odhacza kroki tym samym commitem.

**Szacunek czasu:** nie podaję go. Zależy od osoby sprawdzającej i próbnych wydruków.

## Critical Implementation Details

- **S-74 i S-75 dotykają tych samych plików w fazie 3** (`languages.ts`, `t.ts`, `page-text.ts`, `currencies.ts`, `speech-voice.ts`, tabela zdań głośnika). Nie prowadzić ich faz 3 równolegle.
- **`PARTS_OF_DAY` zostaje bez zmian.** Z jego zakresów powstaje `BORDER_HOURS` (`src/lib/clock/levels.ts:141-152`). Podział nocy w tej tablicy wyłączyłby z losowania kolejne godziny we wszystkich językach.
- **Dyktando i Kodowanie w Zapisz muszą zajmować dwie linie** bez postaci, a reszta poza sudoku jedną (`src/lib/plain-instruction-cards.test.ts:19-20`). Tekst za krótki też daje czerwony test.
- **Tag musi zostać `pt-PT`.** Sam `pt` gubi pierwszeństwo głosu z Portugalii i wybiera formę `one` dla zera.
- **`\b` nie widzi granicy przy literze z akcentem** na początku lub końcu nazwy głosu. Taką nazwę trzeba dopasować inaczej i sprawdzić testem.

## Otwarte pytania

Decyzje użytkowniczki. Przy każdej jest rekomendacja, którą plan przyjmuje, dopóki nie zapadnie inna.

**Przed fazą 1**

1. **Czy przyjąć dwa tony?** Rekomendacja: tak. Do dziecka „tu”, do rodzica trzecia osoba bez słowa „você”, bo w Portugalii bywa odbierane jako niegrzeczne. Druga możliwość: „tu” wszędzie, luźniej i prościej, ale dla części rodziców zbyt poufale.
2. **Jak nazwać karty bez oczywistej nazwy?** Propozycje są w `research.md`, punkt 11. Rekomendacja: pierwsza z każdego wiersza, po sprawdzeniu przez osobę znającą portugalski.
3. **Jakie słowo na start?** Rekomendacja: „Início”, z mniejszą o 2–6% czcionką w kółku. „Partida” brzmi jak start wyścigu, ale wymaga czcionki mniejszej o 16–19% i znaczy też „mecz”.

**Przed fazą 2**

4. **Czy dodać osobne słowo na godziny 1–3?** Rekomendacja: tak. Wtedy przy 23:xx jest „da noite”, a przy 1:xx–3:xx „da madrugada”. Po polsku i angielsku nic się nie zmienia. To samo pytanie jest w planie hiszpańskim, jedna odpowiedź wystarczy na oba.

**Przed fazą 3**

5. **Co ma robić głośnik, gdy urządzenie ma tylko głos brazylijski?** To częsty przypadek w Chrome na komputerze. Rekomendacja: czytać nim, tak jak angielski czyta głosem amerykańskim, i traktować nagrania (S-77) jako docelowe rozwiązanie. Druga możliwość: ukryć głośnik, ale wtedy dziecko, które nie czyta, zostaje bez polecenia.

**Przed fazą 5**

6. **Kto sprawdzi portugalski?** Potrzebna osoba z Portugalii, a nie z Brazylii, najlepiej rodzic albo nauczyciel. Rekomendacja: znaleźć ją już teraz, bo czekają na nią fazy 1 i 5.

**Przed fazą 6**

7. **Czy przygotujesz portugalski formularz opinii?** Rekomendacja: tak, kopia angielskiego. Do tego czasu stopka prowadzi do angielskiego.
8. **Dane właściciela strony.** Portugalskie prawo (Decreto-Lei 7/2004, art. 10) wymaga ich od dostawców usług online. Nie wiem, czy obejmuje to darmową stronę z Polski. Rekomendacja: zapytać prawnika razem z niemieckim Impressum. Podanie danych ujawnia je publicznie, więc to Twoja decyzja.
9. **Kiedy włączyć na produkcji?** Rekomendacja: osobnym wydaniem, gdy przegląd z fazy 5 jest zamknięty.

**Bez terminu**

10. **Święta.** W Portugalii Dzień Matki, Ojca i Dziadków prawdopodobnie wypadają poza oknami postaci (początek maja, 19 marca, 26 lipca). Rekomendacja: okna zostają, a „Jak to działa” podaje same daty i postacie. Kalendarze krajów to osobna pozycja w roadmapie.

## Do ponownego sprawdzenia przed fazą 1

- **S-72 zamknięte, faza 1 z planu niemieckiego zmergowana.** Sprawdź, jak nazywają się parametry arkusza, smoke i e2e.
- **Lista „Do ponownego sprawdzenia po zamknięciu S-72” z planu niemieckiego**: próbne wydruki, głośnik na telefonach, rozmiar paczki, liczba tekstów (dziś 411).
- **S-73**: czy wprowadziło własną zmianę układu albo ładowanie jednego słownika. Jeśli próg rozmiaru z jego fazy 3 został przekroczony, ta osobna zmiana wchodzi przed fazą 3 tego planu.
- **S-78 (zegar Odczytaj na ekranie)**: nowe klucze i czy pokazuje słowo pory dnia. Jeśli tak, faza 2 obejmuje też to miejsce.
- **S-79 („Policz”)**: nowa karta to nowe polecenie do zmierzenia i 17. miniatura.
- **S-74**: czy faza 2 jest już zrobiona.
- **Kategorie liczby mnogiej w Node 22** z `.nvmrc`. Research mierzył w Node 24.
- **Numery linii** w tym planie i w researchu.

---

## Phase 1: Teksty drukowane i czytane: pomiar i decyzje

### Overview

Pełny szkic poleceń, napisów na kartce i zdań głośnika, z pomiarem i podglądem. Wynikiem są przyjęte teksty w `context/changes/portuguese-version/decisions.md`. Kod aplikacji się nie zmienia.

### Changes Required:

#### 1. Szkic i pomiar

**File**: `context/changes/portuguese-version/print-fit/` (szkic, raport i podgląd), jednorazowy skrypt pomiaru

**Intent**: Rozwinąć szkic z `research.md` do wszystkich kluczy `sheet.*` (31 i nowe słowo na godziny 1–3 z fazy 2), `speech.*` (7) i tytułów 16 kart, a przy najciaśniejszych dać 2–3 warianty.

**Contract**:

- Pomiar woła funkcje z kodu (`allInstructions`, `layoutPlainInstruction`, `layoutSpeechBand`, układ zegara i ramki sudoku), a nie ich kopię.
- Raport podaje dla każdego klucza limit, długość, zapas i najgorszy przypadek postaci. Sprawdza też, że dyktando i Kodowanie w Zapisz mają dwie linie.
- Polecenie ma najwyżej dwa zdania, bez skrótów z kropką. Zdanie głośnika nie ma cyfr ani znaków `< > = … →`, a kończy się kropką lub pytajnikiem.
- Podgląd ma prawdziwą czcionkę i jedną stronę. Pokazuje też kółko startu ze słowem startu na Poziomach 1–4. `astro check` obejmuje skrypty w `context/`, więc skrypt musi przechodzić typy.

#### 2. Zasady języka

**File**: `context/changes/portuguese-version/decisions.md`

**Intent**: Zapisać zasady, zanim powstanie reszta słownika.

**Contract**:

- Do dziecka (`sheet.*` i `speech.*`) „tu”. Do rodzica (reszta) trzecia osoba bez słowa „você”, a na przyciskach bezokolicznik.
- Pisownia po Porozumieniu ortograficznym 1990.
- Słownictwo z Portugalii: ficha, quadrícula, casa, linha, coluna, bloco, início, meta, ponteiro (zegara), ecrã, telemóvel, ficheiro, Pai Natal. Lista jest do potwierdzenia.
- Czynność w toku to „está a” z bezokolicznikiem, a nie „-ndo”.
- Parametry: „perfil de {name}” bez rodzajnika, „nível {level}”. Nazwy poziomów zgadzają się z „nível” (fácil, médio, difícil).
- Dziecko to „a criança”. Bez słów z rodzajem dziecka („sozinho” / „sozinha”); zamiast nich „sem ajuda”.
- Pory dnia: pięć słów z tabeli w `research.md`, punkt 6.

#### 3. Wybór

**File**: `context/changes/portuguese-version/decisions.md`

**Intent**: Użytkowniczka wybiera nazwy kart i warianty. Osoba znająca portugalski sprawdza te około 55 tekstów przed zbudowaniem miniatur.

**Contract**: Tabela: klucz, wybrany tekst, zapas, kto przyjął (rola, bez imienia, bo repo jest publiczne) i kiedy. Bez osoby sprawdzającej teksty dostają status „do sprawdzenia”, a następne fazy mogą ruszyć z ryzykiem ponownego budowania miniatur.

### Success Criteria:

#### Automated Verification:

- Pomiar obejmuje wszystkie klucze `sheet.*` i `speech.*`, a każdy wybrany tekst mieści się w limicie
- Typy skryptu i podglądu: `npx astro check`

#### Manual Verification:

- Użytkowniczka wybrała nazwy kart, słowo startu i warianty najciaśniejszych poleceń
- Osoba znająca portugalski z Portugalii sprawdziła teksty drukowane i czytane albo mają one w `decisions.md` status „do sprawdzenia”

**Implementation Note**: Zrób `/10x-impl-review` przed PR. Zatrzymaj się po podglądzie i nie zaczynaj fazy 2 bez decyzji użytkowniczki.

---

## Phase 2: Kółko startu i piąte słowo pory dnia

### Overview

Dwie małe zmiany w druku, wspólne dla hiszpańskiego i portugalskiego. Nowego języka jeszcze nie ma. Kartki w istniejących językach wyglądają tak samo.

### Changes Required:

#### 1. Rozmiar napisu w kółku

**File**: `src/lib/coding/layout.ts`, `src/lib/coding/layout.test.ts`, `src/components/CodingSheet.tsx`, `src/components/CodingPlayBoard.tsx`, `scripts/build-thumbnails.mjs`

**Intent**: Dłuższe słowo startu dostaje mniejszą czcionkę, żeby zostało w kółku.

**Contract**:

- Jedna funkcja w `layout.ts` przyjmuje słowo, bok pola i grubość obwódki i zwraca rozmiar czcionki. Kartka, plansza gry i miniatura wołają tę samą funkcję. `layoutCodingSheet` nie zna języka i nie musi go poznać.
- Miejsce to cięciwa kółka na wysokości wielkich liter (0,72 czcionki), po odjęciu połowy obwódki z każdej strony. Szerokość słowa liczy `estimatedTextWidth`. Obwódka ma 1 mm na kartce i 0,5 jednostki przy polu 10 na ekranie, więc wynik na ekranie jest trochę inny niż na kartce.
- Gdy słowo mieści się w dzisiejszym rozmiarze (0,22 pola), wynik jest dokładnie dzisiejszy. „Start” mieści się na każdym poziomie.
- W innym razie to największy rozmiar, przy którym słowo się mieści. Dla 6 liter wychodzi 94–98% dzisiejszego na kartce i 95% na ekranie.
- Test chodzi po `LANGUAGES`, Poziomach 1–4 i planszy gry: słowo się mieści, a rozmiar ma co najmniej 90% dzisiejszego. Osobno na sztucznych słowach: 6 liter przechodzi, 7 liter schodzi poniżej 90%. Słowo dłuższe niż 6 liter wymaga więc nowej decyzji.

#### 2. Słowo pory dnia według godziny

**File**: `src/lib/clock/levels.ts`, `src/lib/clock/levels.test.ts`, `src/lib/clock/layout.ts`, `src/lib/clock/layout.test.ts`, `src/components/ClockPlayBoard.tsx`, `scripts/translation-review.mjs`, `src/i18n/messages/*/sheet.ts`

**Intent**: Godziny po północy dostają własny klucz, żeby język mógł mieć na nie osobne słowo.

**Contract**:

- Nowy klucz `sheet.zegar.partOfDay.smallHours` dla godzin 0–4. Generator losuje z nich 1–3. Klucz `night` zostaje dla 22 i 23.
- `partOfDayKey` przyjmuje godzinę, a nie porę. Wołają ją `layout.ts` (dwa miejsca), `ClockPlayBoard.tsx`, `layout.test.ts` i `scripts/translation-review.mjs:41`. Skrypt podaje dziś nazwy czterech pór, więc trzeba go przestawić na pięć kluczy. Bez tego nowy klucz wypadnie z oznaczenia „widać też na ekranie”.
- `PARTS_OF_DAY`, `partOfDay` i `BORDER_HOURS` się nie zmieniają, więc generator losuje to samo.
- W istniejących językach nowy klucz ma to samo słowo co `night` („w nocy”, „at night”).
- Test po `LANGUAGES`: dla każdej godziny h od 1 do 11, dla której karta może pokazać i h, i h + 12, ich słowa są różne. To warunek, żeby zadanie miało jedną odpowiedź.

#### 3. Dokumenty reguły

**File**: `context/foundation/prd.md` („Karta „Zegar””), `context/domain/glossary/karty.md` („Pora dnia”)

**Intent**: Zapisać regułę w mocy: zakresy pór są wspólne, a język może mieć osobne słowo na godziny po północy.

**Contract**: Przepisane zdanie, bez dopisku z datą obok. Najwyżej krótkie „(decyzja RRRR-MM-DD, GitHub 703)”.

### Success Criteria:

#### Automated Verification:

- Kółko startu, słowa pór dnia i niezmieniony generator: `npm test`
- Typy, lint, zależności i build: `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- `npm run thumbnails` nie zmienia żadnej istniejącej miniatury
- `node scripts/translation-review.mjs` działa i wymienia pięć słów pory dnia
- E2E Kodowania i zegara na projektach CI

#### Manual Verification:

- Kodowanie bez postaci i zegar z 24 h po polsku i angielsku wyglądają jak przed zmianą, na kartce i na ekranie

**Implementation Note**: Po zielonej weryfikacji automatycznej zrób `/10x-impl-review`, a potem poczekaj na potwierdzenie ręczne użytkowniczki.

---

## Phase 3: Portugalski w rejestrze

### Overview

Cały słownik, waluta, głos, miniatury i wpis w rejestrze w jednym PR, bo stan pośredni nie przechodzi testów. Po fazie portugalski działa na stagingu jako język w przygotowaniu.

### Changes Required:

#### 1. Słowniki

**File**: `src/i18n/messages/pt.ts`, `pt-pages.ts`, `src/i18n/messages/pt/*.ts` (te same moduły co `en`), `src/i18n/dictionaries.ts`, `src/i18n/page-text.ts`

**Intent**: Pełny szkic wszystkich tekstów według zasad z fazy 1.

**Contract**:

- Te same moduły, klucze i parametry co polski. Teksty tylko dla markupu `.astro` w słowniku stron.
- `levels.sudoku.blanks` ma formy `one`, `many` i `other`, każda z `{count}` i `{total}`. `many` ma „de” przed rzeczownikiem.
- `money.list.eur` ma znak po liście wartości, jak po polsku.
- Parametry według zasad z fazy 1. `footer.feedbackUrl` według pytania 7.

#### 2. Rejestr

**File**: `src/i18n/languages.ts`, `src/i18n/languages.test.ts`

**Intent**: Dodać portugalski jako język w przygotowaniu.

**Contract**: `{ id: "pt", tag: "pt-PT", hreflang: "pt", nativeName: "Português", inProduction: false }`, na końcu listy.

#### 3. Waluta

**File**: `src/lib/money/currencies.ts`, `currencies.test.ts`

**Intent**: Bez profilu i zapamiętanych parametrów `/pt/money` startuje w euro.

**Contract**: `DEFAULT_CURRENCY.pt = "eur"`. Zapisana waluta wygrywa.

#### 4. Głos

**File**: `src/lib/play/speech-voice.ts`, `speech-voice.test.ts`, `screen-instructions.test.ts`

**Intent**: Dopisać nazwy głosów i oczekiwane zdania dziesięciu kart.

**Contract**: Kandydaci z `research.md`, punkt 2. Reguła wyboru bez zmian. Jeśli w pytaniu 5 wygra ukrycie głośnika, portugalski dostaje w rejestrze znacznik „tylko głos z tego regionu”, `pickVoice` zwraca wtedy `null`, a pozostałe języki działają jak dziś. Testy na prawdziwych nazwach:

- Joana (pt-PT) przed Lucianą (pt-BR), w obu kolejnościach listy.
- Tylko „Google português do Brasil”: wynik według pytania 5. Maria (pt-BR) z urządzenia wygrywa z sieciową Raquel (pt-PT).
- Joana przed Joaquimem, Raquel przed Duartem.
- „ThalitaMultilingual” jest rozpoznana jako głos kobiecy.
- Głos hiszpański i galicyjski nie są portugalskie.

#### 5. Miniatury

**File**: `public/thumbnails/pt/*.svg`, `src/lib/cards.test.ts`

**Intent**: 16 miniatur z portugalskim poleceniem, „Kto ma więcej” w euro.

**Contract**: `npm run thumbnails` nie zmienia zestawów pozostałych języków. Test miniatury labiryntu sprawdza słowo startu i mety, a nie samą metę, bo „Meta” jest taka sama jak po polsku. Nowy test ma być raz zobaczony czerwony na skopiowanej polskiej miniaturze.

#### 6. Rozmiar paczki

**File**: wynik w opisie PR

**Intent**: Sprawdzić, ile kosztuje kolejny słownik.

**Contract**: Porównanie `npm run build` przed i po dla `paths.*.js` i `/maze`, w bajtach i gzip. Próg 5% gzip na `/maze` i sposób postępowania są takie jak w fazie 3 planu niemieckiego.

### Success Criteria:

#### Automated Verification:

- Kompletność słownika, dopasowanie druku, waluta i głos: `npm test`
- Typy, lint, zależności i build: `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- Miniatury pozostałych języków bez zmian po `npm run thumbnails`
- Istniejące e2e na projektach CI
- Rozmiar paczki przed i po zapisany w PR

#### Manual Verification:

- `/pt/`, `/pt/how-it-works` i trzy strony kart na telefonie 360 px i komputerze: nic nie wystaje
- Lista języków w przełączniku mieści się na 360 px
- Pozostałe języki wyglądają jak przed fazą

**Implementation Note**: Po zielonej weryfikacji automatycznej zrób `/10x-impl-review`, a potem poczekaj na potwierdzenie ręczne użytkowniczki.

---

## Phase 4: Sprawdzenie w przeglądarce i na papierze

### Overview

Portugalski przechodzi te same sprawdzenia co angielski i niemiecki: e2e, smoke i próbny wydruk każdej karty.

### Changes Required:

#### 1. E2E

**File**: tabela języków z fazy 1 planu niemieckiego, `tests/e2e/speech-mock.ts`

**Intent**: Dopisać `pt` do wspólnych testów, bez kopiowania plików.

**Contract**:

- Każda z 16 kart na `/pt/<karta>`: Generuj, zmiana poziomu, Drukuj, okno ponownego druku, portugalskie polecenie na kartce.
- Resztki innych języków: lista dla `pt` nie zawiera słowa „meta” ani litery „ó”, bo są poprawne. Szuka też resztek angielskich, hiszpańskich i brazylijskich (np. „tela”, „celular”, „arquivo”). Poza listą są słowa wspólne: „Sudoku”, „Nonograma”, „Meta”.
- Druk to jedna strona A4 z marginesem 10 mm dla najciaśniejszych kart i dla Kodowania bez postaci.
- `/pt/money` startuje w euro, a zapisana waluta zostaje.
- Dziesięć gier: głośnik czyta portugalskie zdanie głosem `pt-PT`. Osobny przypadek z samym głosem `pt-BR` sprawdza wynik pytania 5. Bez głosu portugalskiego przycisku nie ma.
- Katalog na 360 px: tytuły, tagi i chipy nie wychodzą poza kolumnę.
- Każdy nowy test ma być raz zobaczony czerwony na zepsutym kodzie.

#### 2. Smoke

**File**: `scripts/smoke.mjs`

**Intent**: Dopisać `/pt/` do listy języków.

**Contract**: Zdanie katalogu, `lang="pt-PT"` i każda strona karty z `/pt/`.

#### 3. Próbny wydruk

**File**: wynik w `context/changes/portuguese-version/decisions.md`

**Intent**: Potwierdzić szacunek na papierze.

**Contract**: 16 kart w Chrome z postacią i bez, najciaśniejsze także z własnym obrazkiem. Zegar z 24 h i godziną 1–3. Kodowanie bez postaci na Poziomie 4. Kodowanie w Zapisz, „Od najmniejszego” i krzyżówka w Safari, Chrome iOS i Brave iOS, każda przeglądarka osobno (`lessons.md`).

### Success Criteria:

#### Automated Verification:

- Pełne e2e na projektach CI, z `pt` w tabeli języków
- Smoke zielony na `npm run preview`
- `npm test`, `npx astro check`, `npm run lint`

#### Manual Verification:

- 16 kart po portugalsku w Chrome: jedna strona A4, margines 10 mm, tekst w dymku, w linii i w kółku startu
- Trzy najciaśniejsze karty w Safari, Chrome iOS i Brave iOS
- Głośnik na iPhonie i Androidzie czyta na `/pt/<karta>` po portugalsku, drugie stuknięcie przerywa; zanotowany region głosu

**Implementation Note**: Po zielonej weryfikacji automatycznej zrób `/10x-impl-review`, a potem poczekaj na wydruki i telefony użytkowniczki.

---

## Phase 5: Przegląd osoby znającej portugalski

### Overview

Człowiek, który zna portugalski z Portugalii, czyta wszystkie teksty w arkuszu i na stagingu. Bez tej fazy nie ma fazy 6.

### Changes Required:

#### 1. Materiał do przeglądu

**File**: `context/changes/portuguese-version/translation-review.md` ze skryptu z parametrem języka

**Intent**: Dać osobie sprawdzającej wszystko w jednym miejscu, bez znajomości kodu i polskiego.

**Contract**: Tabela: klucz, polski, angielski, portugalski, gdzie widać i adres strony. Przy tekstach drukowanych limit znaków. Osobna lista pytań:

- Czy przy 19:xx i 20:xx lepiej „da tarde” czy „da noite”? Czy przy 1:xx–3:xx „da madrugada” czy „da manhã”?
- Czy „Início” i „Meta” są jasne w labiryncie?
- Jak dziecko w portugalskiej szkole zapisuje mnożenie, dzielenie i godzinę (7:30 czy 7h30)?
- Czy „casa” to dobre słowo na kratkę, czy lepiej „quadrado” albo „quadrícula”?
- Czy któreś słowo albo zdanie brzmi po brazylijsku?
- Czy ton do rodzica jest uprzejmy bez słowa „você”?

Repo jest publiczne, więc w pliku nie ma imienia ani kontaktu tej osoby.

#### 2. Poprawki

**File**: `src/i18n/messages/pt/*.ts`, `src/lib/play/screen-instructions.test.ts`, `public/thumbnails/pt/`

**Intent**: Wprowadzić poprawki i zbudować od nowa to, co od nich zależy.

**Contract**: Po zmianie polecenia: test dopasowania, miniatury, tabela zdań głośnika i arkusz. Polecenie, które po poprawce się nie mieści, wraca do osoby sprawdzającej z limitem znaków, a nie jest skracane po cichu. Zmiana najciaśniejszej karty wymaga ponownego wydruku.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npx astro check`, `npm run lint`, `npm run build` po poprawkach
- E2E z `pt` na projektach CI
- Arkusz i miniatury zgodne ze słownikiem po ponownym zbudowaniu

#### Manual Verification:

- Osoba znająca portugalski z Portugalii przeczytała cały arkusz i przeszła staging, a jej poprawki są w słowniku
- Użytkowniczka przyjęła wersję portugalską

**Implementation Note**: Zrób `/10x-impl-review` przed PR. Przegląd agenta nie zastępuje osoby. Jeśli jej nie ma, zmiana czeka, a portugalski zostaje na stagingu.

---

## Phase 6: Produkcja i dokumenty

### Overview

Jedna flaga włącza portugalski na produkcji, a dokumenty opisują nowy język.

### Changes Required:

#### 1. Flaga

**File**: `src/i18n/languages.ts` i testy stanu produkcji

**Intent**: Włączyć portugalski po zamkniętej fazie 5.

**Contract**: `inProduction: true` dla `pt`. Test bramki produkcji zostaje.

#### 2. Dokumenty

**File**: `AGENTS.md`, `context/foundation/prd.md`, `context/foundation/prd-index.md`, `context/domain/glossary/`, `context/foundation/test-plan.md`, `.github/PULL_REQUEST_TEMPLATE/release.md`, `context/foundation/roadmap.md`

**Intent**: Zapisać regułę w mocy, bez historii.

**Contract**:

- PRD „Wersje językowe” i FR-065: portugalski (`pt-PT`), pory dnia, waluta, głos z innego regionu.
- `release.md`: `/pt/maze` na stagingu i produkcji, głośnik po portugalsku.
- Roadmapa: okna świąt według kraju obejmują Portugalię. Status S-75 zmienia `/10x-archive`.

#### 3. Wydanie

**File**: PR `main` → `prod` według `release.md`

**Intent**: Wydać portugalski osobno od innych języków.

**Contract**: Merge commit i tag według AGENTS.md. Wycofanie to `inProduction: false` w poprawce na `prod`: adresy `/pt/…` dają wtedy 404, a zapamiętany język nikogo nie zablokuje, bo alias przenosi tylko na języki dostępne na hoście.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- Pełne e2e na projektach CI i smoke na `npm run preview`

#### Manual Verification:

- Pytania 7–9 mają odpowiedź użytkowniczki
- Staging na telefonie i komputerze według listy wydania
- Po wydaniu `/pt/` i `/pt/maze` działają na produkcji, a `hreflang` wymienia `pt`

**Implementation Note**: `/10x-impl-review` przed PR. Wydanie i jego termin należą do użytkowniczki.

---

## Testing Strategy

### Unit Tests:

- Kółko startu: każdy język i poziom, sztuczne słowa po 6 i 7 liter, „Start” bez zmiany rozmiaru.
- Pora dnia: godziny 0–4 na nowym kluczu, 22–23 na `night`, różne słowa dla h i h + 12, `BORDER_HOURS` bez zmian.
- Kompletność: te same klucze i parametry co w polskim, formy `one`, `many`, `other`.
- Druk: dymek każdej postaci i własnego obrazka, linia bez postaci, podpis sudoku.
- Głos: region, płeć, urządzenie przed siecią, tylko głos z innego regionu.
- Nowy plik testu dopisany do skryptu `test` w `package.json`.

### Integration Tests:

- Wspólne specyfikacje z tabelą języków: 16 kart, druk, gra, waluta, katalog, przełącznik.

### Manual Testing Steps:

1. Na telefonie 360 px wybierz „Português” z listy i przejdź katalog, „Jak to działa” oraz trzy karty.
2. Wydrukuj Kodowanie w Zapisz, „Od najmniejszego” i krzyżówkę: z postacią, bez niej i z własnym obrazkiem.
3. Wydrukuj Kodowanie bez postaci na Poziomie 4 i sprawdź napis w kółku.
4. Włącz 24 h w zegarze i generuj, aż trafi się godzina 1–3 i 23. Sprawdź słowa.
5. Na `/pt/money` bez profilu sprawdź euro. Z profilem zapisanym na „zł” sprawdź złote.
6. Na iPhonie i Androidzie stuknij głośnik w grze i posłuchaj, z jakiego kraju jest głos.
7. Wróć na polski i angielski i sprawdź, że nic się nie zmieniło.

## Performance Considerations

Każda wyspa ładuje dziś słowniki wszystkich języków. Decyzja o ładowaniu jednego zapada na pomiarze z planu niemieckiego i z fazy 3. Miniatury to ok. 0,7 MB w repo; przeglądarka pobiera tylko zestaw języka strony.

## Migration Notes

- Profile, ustawienia i ostatnie parametry się nie zmieniają. Id zostają polskie.
- Zapamiętany język przyjmuje nową wartość `pt`. Stare wartości działają dalej.
- Nowych danych na serwerze ani ciasteczek nie ma.

## References

- Research: `context/changes/portuguese-version/research.md`
- Wzorzec i warunek wstępny: `context/changes/german-version/plan.md` (gałąź `claude/german-version-plan`), faza 1
- Język z tą samą fazą 2: `context/changes/spanish-version/plan.md`
- Angielski: `context/changes/english-version/plan.md`, `decisions.md`
- Decyzje F-04: `context/archive/2026-12-21-i18n-foundation/decisions.md`
- Roadmapa: `context/foundation/roadmap.md`, S-75
- GitHub 703

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Teksty drukowane i czytane: pomiar i decyzje

#### Automated

- [x] 1.1 Pomiar obejmuje wszystkie klucze `sheet.*` i `speech.*`, a każdy wybrany tekst mieści się w limicie — 77ca7373
- [x] 1.2 Typy skryptu i podglądu: `npx astro check` — 77ca7373

#### Manual

- [x] 1.3 Użytkowniczka wybrała nazwy kart, słowo startu i warianty najciaśniejszych poleceń — 77ca7373
- [x] 1.4 Osoba znająca portugalski z Portugalii sprawdziła teksty drukowane i czytane albo mają one w `decisions.md` status „do sprawdzenia” — 77ca7373

### Phase 2: Kółko startu i piąte słowo pory dnia

#### Automated

- [x] 2.1 Kółko startu, słowa pór dnia i niezmieniony generator: `npm test` — f481e4f0
- [x] 2.2 Typy, lint, zależności i build: `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build` — f481e4f0
- [x] 2.3 `npm run thumbnails` nie zmienia żadnej istniejącej miniatury — f481e4f0
- [x] 2.4 `node scripts/translation-review.mjs` działa i wymienia pięć słów pory dnia — f481e4f0
- [x] 2.5 E2E Kodowania i zegara na projektach CI — f481e4f0

#### Manual

- [x] 2.6 Kodowanie bez postaci i zegar z 24 h po polsku i angielsku wyglądają jak przed zmianą, na kartce i na ekranie — f481e4f0

### Phase 3: Portugalski w rejestrze

#### Automated

- [x] 3.1 Kompletność słownika, dopasowanie druku, waluta i głos: `npm test` — a9a12cb7
- [x] 3.2 Typy, lint, zależności i build: `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build` — a9a12cb7
- [x] 3.3 Miniatury pozostałych języków bez zmian po `npm run thumbnails` — a9a12cb7
- [x] 3.4 Istniejące e2e na projektach CI — ec7e882d
- [x] 3.5 Rozmiar paczki przed i po zapisany w PR — ec7e882d

#### Manual

- [x] 3.6 `/pt/`, `/pt/how-it-works` i trzy strony kart na telefonie 360 px i komputerze: nic nie wystaje — 2d2ae257
- [x] 3.7 Lista języków w przełączniku mieści się na 360 px — 2d2ae257
- [x] 3.8 Pozostałe języki wyglądają jak przed fazą — 2d2ae257

### Phase 4: Sprawdzenie w przeglądarce i na papierze

#### Automated

- [x] 4.1 Pełne e2e na projektach CI, z `pt` w tabeli języków — 71f405f0
- [x] 4.2 Smoke zielony na `npm run preview` — 71f405f0
- [x] 4.3 `npm test`, `npx astro check`, `npm run lint` — 71f405f0

#### Manual

- [ ] 4.4 16 kart po portugalsku w Chrome: jedna strona A4, margines 10 mm, tekst w dymku, w linii i w kółku startu
- [ ] 4.5 Trzy najciaśniejsze karty w Safari, Chrome iOS i Brave iOS
- [ ] 4.6 Głośnik na iPhonie i Androidzie czyta na `/pt/<karta>` po portugalsku, drugie stuknięcie przerywa; zanotowany region głosu

### Phase 5: Przegląd osoby znającej portugalski

#### Automated

- [ ] 5.1 `npm test`, `npx astro check`, `npm run lint`, `npm run build` po poprawkach
- [ ] 5.2 E2E z `pt` na projektach CI
- [ ] 5.3 Arkusz i miniatury zgodne ze słownikiem po ponownym zbudowaniu

#### Manual

- [ ] 5.4 Osoba znająca portugalski z Portugalii przeczytała cały arkusz i przeszła staging, a jej poprawki są w słowniku
- [ ] 5.5 Użytkowniczka przyjęła wersję portugalską

### Phase 6: Produkcja i dokumenty

#### Automated

- [ ] 6.1 `npm test`, `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- [ ] 6.2 Pełne e2e na projektach CI i smoke na `npm run preview`

#### Manual

- [ ] 6.3 Pytania 7–9 mają odpowiedź użytkowniczki
- [ ] 6.4 Staging na telefonie i komputerze według listy wydania
- [ ] 6.5 Po wydaniu `/pt/` i `/pt/maze` działają na produkcji, a `hreflang` wymienia `pt`
