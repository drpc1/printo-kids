# Wersja niemiecka (S-73, GitHub 701) — plan

## Overview

Rodzic wybiera niemiecki, używa całej aplikacji po niemiecku, drukuje każdy z 16 rodzajów kart po niemiecku na jednej stronie A4, a głośnik w grze czyta po niemiecku. Plan korzysta z mechanizmu F-04 i wzorca S-72. Najpierw przygotowuje trzeci język w mechanizmie, potem rozstrzyga teksty drukowane, a dopiero później dodaje cały język naraz.

**Dwa warunki, których plan nie omija:**

1. **S-72 musi być zamknięte, zanim zacznie się faza 1.** Stan z 2026-12-26: poprawki tłumaczenia angielskiego są na `main` (PR 739), a faza 7b i próbne wydruki czekają.
2. **Tłumaczenie musi sprawdzić osoba znająca niemiecki** (GitHub 701). Do tego czasu niemiecki jest językiem w przygotowaniu: działa na stagingu, a na produkcji daje 404.

## Założenia

Plan powstał bez rozmowy. Tam, gdzie skill zadałby pytanie, przyjęta jest rekomendacja. Wszystko, co należy do użytkowniczki, jest też w „Otwartych pytaniach”.

- Zakres to roadmapa S-73 i kryteria GitHub 701, z wyłączeniami z „What We're NOT Doing”.
- Szkic niemieckich tekstów pisze agent w fazach 2 i 3, a osoba znająca niemiecki go poprawia. W tym planie i w researchu nie ma tłumaczenia.
- Słowa niemieckie użyte w planie (np. pory dnia) to przykłady do rozmowy, nie zatwierdzone tłumaczenia.
- Każda faza to osobny PR do `main`, z `/10x-impl-review` przed PR.
- Research zrobiony bez subagentów.
- Skrótu `plan-brief.md` nie ma, bo zlecenie wymieniało trzy pliki. Tak samo jest w planach S-74 i S-75.
- Numery linii dotyczą commita 8362788f, a długości tekstów c25e1939 (po poprawkach angielskiego).

## Current State Analysis

Szczegóły i źródła są w `research.md`. Najważniejsze:

- Rejestr, adresy, `hreflang`, canonical, zapamiętany język i sortowanie obsłużą trzeci język bez zmian.
- Przełącznik języka zna tylko jeden cel (`src/lib/language-switch.ts:22`). Po dodaniu `de` do niemieckiego nie prowadziłby z żadnej strony.
- Wpis w rejestrze od razu wymaga: 411 tekstów, domyślnej waluty, nazw głosów, 16 miniatur, tabeli zdań głośnika i poleceń mieszczących się w druku.
- Euro ma obrazki i poziomy. Zegar ma wspólną regułę. Fazy walutowej nie potrzeba.
- Kilka testów używa `de` jako przykładu nieznanego języka.
- Arkusz przeglądu, smoke i sześć plików e2e są napisane dla angielskiego.

### Key Discoveries:

- **Krzyżówka ma 0 znaków zapasu** w linii bez postaci (54 z 54). Dalej: pierwsze zdanie Kodowania w Zapisz (2), drugie zdanie sudoku (3), nonogram średni i trudny (5). Tabela w `research.md`, punkt 4.
- **Jedno zdanie szersze niż strona rzuca błąd** bez postaci (`src/lib/sheet/plain-instruction.ts:50-72`), choć w dymku złamałoby się na dwie linie.
- **Podpis w sudoku ma najwyżej 5 znaków**, razem z dwukropkiem.
- **Za krótko też jest źle.** Dyktando i Kodowanie w Zapisz muszą zająć dwie linie bez postaci (`src/lib/plain-instruction-cards.test.ts:19`). Całe polecenie do 54 znaków zmieści się w jednej i test będzie czerwony.
- **Kropka dzieli zdanie**: skróty z kropką i liczebniki porządkowe z kropką są w poleceniach zakazane.
- **Miniatury zawierają polecenia**, więc poprawka tekstu po przeglądzie oznacza ich ponowne zbudowanie.

## Desired End State

- `/de/` i każda strona karty pod `/de/<karta>` mają cały interfejs po niemiecku, `lang="de-DE"` i `hreflang="de"`.
- Z każdej strony w dowolnym języku da się przejść do każdego z pozostałych dostępnych języków.
- Każda karta, poziom i tryb drukuje się po niemiecku na jednej stronie A4 z marginesem 10 mm, z postacią, bez niej i z własnym obrazkiem.
- „Kto ma więcej” bez profilu startuje w euro.
- Głośnik na `/de/…` czyta niemieckie polecenie niemieckim głosem. Bez takiego głosu przycisku nie ma.
- Osoba znająca niemiecki przejrzała wszystkie teksty, a jej poprawki są w słowniku.
- Produkcja podaje `/de/…`. Polska i angielska wersja wyglądają jak przed zmianą, poza przełącznikiem.

## What We're NOT Doing

- Przetłumaczonych adresów (`/de/labyrinth`).
- Osobnych wersji dla Austrii i Szwajcarii ani pisowni bez „ß”.
- Franka szwajcarskiego i żadnej nowej waluty.
- Okien świąt według niemieckiego kalendarza. Okna zostają wspólne, jak w S-72.
- Wykrywania języka przeglądarki.
- Nagranych poleceń (S-77).
- Nowego katalogu postaci, obiektów ani nowych poziomów.
- Kopii polskich specyfikacji e2e po niemiecku.
- Hiszpańskiego, portugalskiego i francuskiego. Plan zostawia im tylko mechanizm z parametrem języka.

## Implementation Approach

Kolejność wynika z jednego faktu: wpis w rejestrze włącza język wszędzie naraz. Dlatego przed wpisem powstaje wszystko, co da się zrobić bez niego (faza 1), i zapadają decyzje o tekstach drukowanych (faza 2). Teksty drukowane idą pierwsze, bo od nich zależą układ, miniatury i testy, a zmiana po czasie kosztuje najwięcej. Faza 3 dodaje cały język. Faza 4 sprawdza go w przeglądarce i na papierze. Faza 5 to przegląd osoby znającej niemiecki. Faza 6 włącza produkcję.

| Faza | Co daje                                                 | Zależy od                 |
| ---- | ------------------------------------------------------- | ------------------------- |
| 1    | przełącznik na wiele języków, narzędzia z parametrem    | zamknięte S-72, pytanie 1 |
| 2    | przyjęte teksty drukowane i czytane, decyzje o układzie | faza 1, pytania 2–5       |
| 3    | niemiecki na stagingu                                   | faza 2                    |
| 4    | e2e, smoke, próbny druk                                 | faza 3                    |
| 5    | poprawki osoby znającej niemiecki                       | faza 4, pytanie 6         |
| 6    | produkcja i dokumenty                                   | faza 5, pytania 7–9       |

**Szacunek czasu:** nie podaję go. Zależy od dostępności osoby sprawdzającej i od próbnych wydruków.

## Critical Implementation Details

- **`de` jako przykład nieznanego języka.** `languages.test.ts` i `language-choice.test.ts` muszą przejść na kod, który nigdy nie będzie językiem aplikacji (np. `xx`). Inaczej S-74–S-76 trafią na to samo.
- **Limity druku dotyczą każdego języka.** Jeśli niemiecki wymusi zmianę układu, reguła ma działać tylko przy za długim tekście, żeby polskie i angielskie kartki się nie zmieniły.
- **Kolejność w fazie 3.** Najpierw słowniki, waluta, głosy i zdania, potem wpis w rejestrze, potem miniatury (`npm run thumbnails` czyta rejestr). Wszystko w jednym PR, bo stan pośredni nie przechodzi testów.
- **Fazy 3 trzech języków zmieniają te same pliki** (`languages.ts`, `t.ts`, `page-text.ts`, `currencies.ts`, `speech-voice.ts`, tabela zdań głośnika). Nie prowadzić fazy 3 równolegle z S-74 ani S-75.
- **Faza 1 jest warunkiem S-74 i S-75.** Jeśli ruszą wcześniej, robią ją pierwsze, osobnym PR, a ta zmiana odhacza kroki tym samym commitem.
- **Staging po fazie 3** pokazuje niesprawdzony niemiecki. To dozwolone (język w przygotowaniu), a staging ma `noindex`.

## Otwarte pytania

Decyzje użytkowniczki. Przy każdej jest rekomendacja, którą plan przyjmuje, dopóki nie zapadnie inna.

**Przed fazą 1**

1. **Jak ma wyglądać przełącznik przy trzech językach?** Rekomendacja: przycisk 44 px z kodem bieżącego języka („PL”), który otwiera małe okno z listą: Polski, English, Deutsch, takie jak lista postaci. Ten sam wygląd już przy dwóch językach, żeby produkcja i testy pokazywały to samo. Koszt: jedno stuknięcie więcej dla rodzica, który dziś przechodzi z PL na EN jednym. Druga możliwość: przy dwóch językach zostaje jeden link „EN”, a lista pojawia się dopiero przy trzecim.

**Przed fazą 2**

2. **Zwracamy się do rodzica „du” czy „Sie”?** Rekomendacja: „du” w całej aplikacji i w poleceniach dla dziecka, bo to krótsze i jeden ton wystarczy. O dziecku piszemy „das Kind”, jak „the child” po angielsku. „Sie” byłoby bezpieczniejsze przy starszym, formalnym odbiorcy.
3. **Który niemiecki?** Rekomendacja: Niemcy, tag `de-DE`, `hreflang="de"`, pisownia z „ß”. Obsłuży też rodziców z Austrii i Szwajcarii.
4. **Jak nazwać karty, które nie mają oczywistej nazwy?** Chodzi o „Dyktando graficzne”, „Szlaczki”, „Kto ma więcej”, „Od najmniejszego” i „Labirynt liczbowy”. Rekomendacja: osoba znająca niemiecki dostaje po 2–3 propozycje w fazie 2, a wybór jest Twój. Angielskie nazwy zmieniały się po przeglądzie, więc lepiej ustalić je przed miniaturami.
5. **Co robić, gdy polecenie się nie mieści?** Rekomendacja, w tej kolejności: krótsze zdanie o tym samym sensie; potem dwa krótkie zdania zamiast jednego; na końcu zmiana układu karty, i tylko po pokazaniu Ci podglądu. Nie zmniejszać czcionki poniżej dzisiejszych 5,5 mm w dymku.

**Przed fazą 5**

6. **Kto sprawdzi niemiecki?** Potrzebna osoba, która zna niemiecki bardzo dobrze, najlepiej rodzic, nauczyciel albo wychowawca z Niemiec. Rekomendacja: znaleźć ją już teraz, bo fazy 2 i 5 na nią czekają. Tłumaczenie agenta i drugi agent jako recenzent tego nie zastępują. Pytania do niej: „morgens” czy „vormittags” dla godzin 6–10, „nachmittags” dla 13:xx, nazwy kart, słowa szkolne (kratka, blok sudoku, wskazówki, „mal” i „geteilt” z „·” i „:”).

**Przed fazą 6**

7. **Czy przygotujesz niemiecki formularz opinii?** Rekomendacja: tak, kopia angielskiego. Do tego czasu niemiecka stopka prowadzi do angielskiego.
8. **Impressum.** Niemieckie prawo wymaga danych dostawcy od części stron. Nie wiem, czy dotyczy to darmowej strony prowadzonej z Polski, i nie znalazłem na to źródła. Rekomendacja: sprawdzić to z prawnikiem albo w izbie gospodarczej przed włączeniem produkcji. Podanie danych na stronie to Twoja decyzja, bo ujawnia je publicznie.
9. **Kiedy włączyć niemiecki na produkcji?** Rekomendacja: osobnym wydaniem po angielskim, gdy przegląd z fazy 5 jest zamknięty.

**Bez terminu**

10. **Święta z polskimi datami.** Dzień Matki i Dzień Ojca wypadają w Niemczech w innych dniach, a Dzień Babci i Dziadka jest tam mało znany. Rekomendacja: okna zostają, a akapit na „Jak to działa” podaje same daty i postacie. Kalendarze krajów to osobna pozycja w roadmapie, razem z „Oknami świąt w UK”.

## Do ponownego sprawdzenia po zamknięciu S-72

S-72 jest otwarte, więc ten plan stoi na ruchomym gruncie. Przed fazą 1 trzeba przejść tę listę, poprawić plan i dopisać wynik w `change.md`.

- **Poprawki tłumaczenia angielskiego: zrobione 2026-12-26** (PR 739). Tekstów jest dalej 411, a tabela zapasów w `research.md` jest przeliczona. Przelicz ją jeszcze raz, jeśli faza 7b zmieni polecenia.
- **Faza 7b zmergowana**: `en.inProduction: true`, a testy „języka w przygotowaniu” przestały używać `en`. Sprawdź, jakiego przykładu używają teraz. Jeśli `de`, zmień go w fazie 1.
- **Przełącznik na produkcji**: S-72 pokaże tam link „EN”. To punkt wyjścia dla pytania 1.
- **Próbne wydruki 4.6–4.8** (Chrome, Safari, Chrome iOS, Brave iOS). Jeśli szacunek szerokości okazał się za optymistyczny, limity w znakach są niższe, niż podaje research.
- **Głośnik na iPhonie i Androidzie (6.4, 6.5)**. Problem z wyborem angielskiego głosu dotknie też niemieckiego.
- **S-78 (zegar Odczytaj na ekranie, w toku)**: nowe klucze w słowniku i drugi tryb zegara w grze, z własnym poleceniem dla głośnika. Liczba „411” w tym planie będzie wtedy nieaktualna.
- **S-79 („Policz”)**: nowa karta to nowe polecenie do zmierzenia i 17. miniatura.
- **Faza 2 planów S-74 i S-75**: jeśli weszła wcześniej, pora dnia ma piąty klucz, na godziny 1–3. Niemiecki może tam mieć to samo słowo co przy 23.
- **Rozmiar paczki** `paths.*.js` i `/maze` po wszystkich fazach S-72, jako punkt odniesienia fazy 3.
- **Dokumenty po 7b**: AGENTS.md, PRD, indeks, słownik domeny (`context/domain/glossary/wersje-jezykowe.md`), `test-plan.md` i `release.md` będą miały nowe brzmienie. Faza 6 tego planu dopisuje się do niego.
- **Uwagi z przeglądu fazy 7b** w `context/changes/english-version/reviews/`.
- **Numery linii** w tym planie i w researchu.

---

## Phase 1: Mechanizm na wiele języków

### Overview

Przełącznik prowadzi do każdego dostępnego języka, a testy i narzędzia przyjmują język jako parametr. Niemieckiego jeszcze nie ma. Faza zmienia tylko przełącznik; reszta strony wygląda tak samo.

### Changes Required:

#### 1. Cele przełącznika

**File**: `src/lib/language-switch.ts`, `src/lib/language-switch.test.ts`

**Intent**: Zamiast jednego drugiego języka zwrócić wszystkie dostępne języki z adresem tej samej strony.

**Contract**: Funkcja `languageSwitchTargets(current, pathname, search, available)` zwraca listę `{ language, href }` w kolejności rejestru, razem z bieżącym językiem. Pusta lista, gdy host podaje jeden język albo strona nie istnieje. Test ma przypadek z trzema językami na sztucznym rejestrze.

#### 2. Przycisk i lista

**File**: `src/components/LanguageSwitch.tsx`, nowy moduł ze stałą `DIALOG_ROW_CLASS` i jej importy, moduł `common` słownika (pl i en)

**Intent**: Przycisk 44 px w tym samym miejscu, z kodem bieżącego języka, otwiera okno z listą rodzimych nazw. Wybór zapisuje język i przenosi na tę samą stronę.

**Contract**:

- Okno to istniejący `Dialog` z wierszami jak lista postaci. Bez nowej zależności.
- Każdy język na liście to link z `href`, `hrefLang` i `lang`. Bieżący ma `aria-current` i też jest linkiem: stuknięcie zapisuje go jako wybór. Bez tego rodzic, który ma zapamiętany inny język i wszedł na `/pl/…` z linku, nie mógłby wrócić do polskiego na stałe.
- `DIALOG_ROW_CLASS` leży dziś w `src/components/ProfileCorner.tsx:41`, a ten plik importuje `LanguageSwitch`. Stała przechodzi do osobnego modułu, żeby nie powstał cykl importów, a strona „Jak to działa” nie ładowała rogu profilu.
- Okno dostaje `closeLabel` w języku strony. Domyślna nazwa zamknięcia w `src/components/ui/dialog.tsx` jest polska.
- Nazwa dostępna przycisku zaczyna się od kodu, który widać. Tytuł okna jest w języku strony.
- Zapis wyboru tylko przy kliknięciu linku, jak dziś. Blokada `localStorage` nie zatrzymuje przejścia.
- Przycisk i okno ukryte w druku. Escape i kliknięcie obok zamykają okno, a fokus wraca na przycisk.
- Okno działa obok okna profilu w tym samym rogu i nie otwiera go.

#### 3. Testy bez wpisanej pary języków

**File**: `src/i18n/languages.test.ts`, `src/lib/language-choice.test.ts`, `src/lib/language-head.test.ts`, `src/lib/language-route.test.ts`, `src/i18n/messages.test.ts`, `src/lib/card-settings.test.ts`, `src/lib/card-summary.test.ts`, `src/lib/child-profiles.test.ts`, `src/lib/cards.test.ts`

**Intent**: Dodanie języka ma wymagać dopisania jego danych, a nie poprawiania cudzych testów.

**Contract**: Przykład nieznanego języka to kod spoza planów (np. `xx`), nie `de`. Sprawdzenie modułów słownika chodzi po rejestrze. Dokładne listy oczekiwań dla pl i en zostają. Żaden test nie traci sprawdzenia, które dziś ma.

#### 4. Narzędzia z parametrem języka

**File**: `scripts/translation-review.mjs`, `scripts/smoke.mjs`, `tests/e2e/language.spec.ts`, `tests/e2e/speech-mock.ts`, wspólne części `tests/e2e/english-*.spec.ts`

**Intent**: Arkusz przeglądu, smoke i e2e mają działać dla następnego języka bez kopiowania plików.

**Contract**:

- Arkusz: parametr języka i ścieżki wyniku, bo dziś skrypt ma na stałe `context/changes/english-version/`, a ten folder przeniesie się do archiwum razem z S-72. Adresy stron i nazwa przycisku gry też biorą język z parametru. Dla języka innego niż angielski tabela ma kolumny polski, angielski i sprawdzany, bo osoba sprawdzająca może nie znać polskiego.
- Smoke: kroki `/en/` powstają z listy języków z oczekiwanym zdaniem i `lang`.
- E2E: przejście 16 kart (`english-cards.spec.ts`) i druk (`english-print.spec.ts`) biorą język z tabeli, a dziś mają w niej tylko `en`. Nazwy przycisków i okien („Generate”, „Size:”, „Print”, „New card”), wpisane dziś po angielsku, biorą z `t()`. Lista obcych słów jest osobna dla każdego języka.
- `language.spec.ts` przechodzi na przycisk z listą i sprawdza obie nazwy, 44 px, brak nakładania na 360 px i druk.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe, w tym przełącznik z trzema językami: `npm test`
- Typy, lint, zależności i build: `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- E2E przełącznika, angielskie i „Jak to działa”: `npx playwright test language english play-speaker how-it-works`
- Smoke na `npm run preview`: `npm run smoke`
- Arkusz angielski zbudowany nowym skryptem do pliku tymczasowego ma tę samą treść co zbudowany starym

#### Manual Verification:

- Na telefonie 360 px i komputerze przycisk otwiera listę, wybór przenosi na tę samą stronę, a okno nie zasłania się z oknem profilu
- Przełącznik działa z klawiatury i czytnik ekranu podaje sensowną nazwę

**Implementation Note**: Po zielonej weryfikacji automatycznej zrób `/10x-impl-review`, a potem poczekaj na potwierdzenie ręczne użytkowniczki.

---

## Phase 2: Teksty drukowane i czytane: szkic, pomiar, decyzje

### Overview

Szkic niemieckich poleceń, napisów na kartce i zdań głośnika, z pomiarem i podglądem. Wynikiem są przyjęte teksty i decyzje o układzie w `context/changes/german-version/decisions.md`. Kod aplikacji się nie zmienia.

### Changes Required:

#### 1. Szkic i pomiar

**File**: `context/changes/german-version/print-fit/` (szkic, raport i podgląd), jednorazowy skrypt pomiaru

**Intent**: Dla każdego klucza `sheet.*` (31) i `speech.*` (7) oraz tytułów 16 kart przygotować tekst, a przy najciaśniejszych 2–3 warianty.

**Contract**:

- Pomiar woła funkcje z kodu (`bubbleLines`, `plainInstructionLines`, układ zegara i ramki sudoku), a nie ich kopię.
- Raport podaje dla każdego klucza limit, długość, zapas i najgorszy przypadek postaci. Sprawdza też, że dyktando i Kodowanie w Zapisz mają bez postaci dwie linie, a pozostałe karty poza sudoku jedną.
- Tytuły kart i nazwy umiejętności mierzy się w przeglądarce w kolumnie 148 px (telefon 360 px). Najdłuższe słowo bez spacji musi się w niej zmieścić. Jeśli nie, wybiera się krótszą nazwę. Dzielenie wyrazów w kodzie dopiero po decyzji użytkowniczki, bo zmienia też inne języki.
- Polecenie ma najwyżej dwa zdania, bez skrótów i liczebników z kropką. Zdanie głośnika nie ma cyfr, znaków ani wielokropka.
- Podgląd ma prawdziwą czcionkę i stoi na jednej stronie, tak jak `english-version/print-fit/index.html`. `astro check` obejmuje skrypty w `context/`, więc skrypt musi przechodzić typy.
- Pierwsze do sprawdzenia: krzyżówka, Kodowanie Zapisz (Poziomy 1–3), sudoku z podpisem przed kształtami, nonogram średni i trudny, „Od najmniejszego”, labirynt liczbowy (Poziomy 1–4).

#### 2. Zasady języka

**File**: `context/changes/german-version/decisions.md`

**Intent**: Zapisać formę zwracania się, słownictwo szkolne, nazwy kart, pory dnia i sposób unikania odmiany, zanim powstanie reszta słownika.

**Contract**: Lista słów: karta, kratka, rząd, kolumna, blok, droga, start, meta, wskazówki, poziomy, tryby. Zasada dla parametrów: `{level}`, `{category}`, `{name}` i `{title}` stoją w cudzysłowie albo po dwukropku, bez rodzajnika i bez końcówki. Cudzysłowy niemieckie „…“.

#### 3. Wybór

**File**: `context/changes/german-version/decisions.md`

**Intent**: Użytkowniczka wybiera nazwy kart i ewentualne zmiany układu. Osoba znająca niemiecki sprawdza te około 55 tekstów przed zbudowaniem miniatur.

**Contract**: Tabela: klucz, wybrany tekst, zapas, kto przyjął (rola, bez imienia, bo repo jest publiczne) i kiedy. Jeśli osoby sprawdzającej jeszcze nie ma, teksty dostają status „do sprawdzenia”, a faza 3 może ruszyć z ryzykiem ponownego budowania miniatur.

### Success Criteria:

#### Automated Verification:

- Pomiar obejmuje wszystkie klucze `sheet.*` i `speech.*`, a każdy wybrany tekst mieści się w limicie
- Typy skryptu i podglądu: `npx astro check`

#### Manual Verification:

- Użytkowniczka wybrała nazwy kart i warianty najciaśniejszych poleceń
- Osoba znająca niemiecki sprawdziła teksty drukowane i czytane albo mają one w `decisions.md` status „do sprawdzenia”

**Implementation Note**: Zatrzymaj się po podglądzie. Nie zaczynaj fazy 3 bez decyzji użytkowniczki o nazwach i układzie.

---

## Phase 3: Niemiecki w rejestrze

### Overview

Cały słownik, waluta, głos, układ z decyzji fazy 2, miniatury i wpis w rejestrze. Po fazie niemiecki działa na stagingu jako język w przygotowaniu.

### Changes Required:

#### 1. Słowniki

**File**: `src/i18n/messages/de.ts`, `de-pages.ts`, `src/i18n/messages/de/*.ts` (10 modułów, jak `en`), `src/i18n/t.ts`, `src/i18n/page-text.ts`

**Intent**: Pełny szkic wszystkich tekstów według zasad z fazy 2.

**Contract**: Te same moduły i klucze co polski, z tymi samymi parametrami. Teksty, które czyta tylko markup `.astro`, w słowniku stron. `levels.sudoku.blanks` ma formy `one` i `other`, obie z `{count}`. `footer.feedbackUrl` według pytania 7.

#### 2. Rejestr

**File**: `src/i18n/languages.ts`, `src/i18n/languages.test.ts`

**Intent**: Dodać niemiecki jako język w przygotowaniu.

**Contract**: `{ id: "de", tag: "de-DE", hreflang: "de", nativeName: "Deutsch", inProduction: false }`, trzeci w kolejności.

#### 3. Waluta

**File**: `src/lib/money/currencies.ts`, `currencies.test.ts`, testy ustawień i podsumowania

**Intent**: Bez profilu i zapamiętanych parametrów `/de/money` startuje w euro.

**Contract**: `DEFAULT_CURRENCY.de = "eur"`. Lista walut zaczyna się od euro. Zapisana waluta wygrywa. Kwoty mają znak po liczbie, jak po polsku.

#### 4. Głos

**File**: `src/lib/play/speech-voice.ts`, `speech-voice.test.ts`, `screen-instructions.test.ts`

**Intent**: Dopisać nazwy niemieckich głosów i oczekiwane zdania dziesięciu kart.

**Contract**: Kandydaci z `research.md`, punkt 8. Testy: głos z Niemiec przed austriackim i szwajcarskim, kobiecy przed męskim, głos z urządzenia przed sieciowym, brak niemieckiego głosu daje `null`.

#### 5. Układ z decyzji fazy 2

**File**: według decyzji, np. `src/lib/sheet/plain-instruction.ts`, `src/lib/sudoku/shape-list.ts`, `src/lib/plain-instruction-cards.test.ts`

**Intent**: Tylko jeśli faza 2 zmieniła układ. Gdy wszystkie teksty się mieszczą, tego punktu nie ma.

**Contract**: Polskie i angielskie kartki dają ten sam układ co przed zmianą (test porównuje linie, rozmiary i wysokość polecenia).

#### 6. Miniatury

**File**: `public/thumbnails/de/*.svg`

**Intent**: 16 miniatur z niemieckim poleceniem, „Kto ma więcej” w euro.

**Contract**: `npm run thumbnails` nie zmienia zestawów `pl` i `en`.

#### 7. Rozmiar paczki

**File**: wynik w opisie PR

**Intent**: Sprawdzić, ile kosztuje trzeci słownik, zanim dojdą S-74–S-76.

**Contract**: Porównanie `npm run build` przed i po dla `paths.*.js`, `/maze` i `/how-it-works`, w bajtach i gzip. Jeśli `/maze` rośnie o więcej niż 5% gzip, powstaje osobna zmiana „ładowanie jednego słownika”. Próg jest propozycją. Ta faza go nie wdraża.

### Success Criteria:

#### Automated Verification:

- Kompletność słownika, dopasowanie druku, waluta i głos: `npm test`
- Typy, lint, zależności i build: `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- Miniatury `pl` i `en` bez zmian po `npm run thumbnails`
- Polskie i angielskie e2e na projektach CI
- Rozmiar paczki przed i po zapisany w PR

#### Manual Verification:

- `/de/`, `/de/how-it-works` i trzy strony kart na telefonie 360 px i komputerze: nic nie wystaje, długie słowa się mieszczą
- Polska i angielska wersja wyglądają jak przed fazą

**Implementation Note**: Po zielonej weryfikacji automatycznej zrób `/10x-impl-review`, a potem poczekaj na potwierdzenie ręczne użytkowniczki.

---

## Phase 4: Sprawdzenie w przeglądarce i na papierze

### Overview

Niemiecki przechodzi te same sprawdzenia co angielski: e2e, smoke i próbny wydruk każdej karty.

### Changes Required:

#### 1. E2E

**File**: tabela języków z fazy 1, `tests/e2e/speech-mock.ts`, nowy `tests/e2e/german.spec.ts` tylko na to, co nie pasuje do tabeli

**Intent**: Dopisać `de` do wspólnych testów zamiast kopiować sześć plików.

**Contract**:

- Każda z 16 kart na `/de/<karta>`: Generuj, zmiana poziomu, Drukuj, okno ponownego druku, niemieckie polecenie na kartce.
- Brak polskich i angielskich resztek w widocznym tekście i nazwach dostępnych. Słowa wspólne z niemieckim („Profil”, „Start”, „Sudoku”) są poza listą.
- Druk to jedna strona A4 z marginesem 10 mm dla najciaśniejszych kart.
- `/de/money` startuje w euro, a zapisana waluta zostaje.
- Dziesięć gier na ekranie: głośnik z niemieckim głosem czyta niemieckie zdanie, a bez niego przycisku nie ma.
- Katalog na 360 px: tytuły, tagi i chipy nie wychodzą poza kolumnę. Róg profilu z najdłuższym imieniem nie zachodzi na przełącznik.
- Każdy nowy test ma być raz zobaczony czerwony na zepsutym kodzie.

#### 2. Smoke

**File**: `scripts/smoke.mjs`

**Intent**: Dopisać `/de/` do listy języków.

**Contract**: Zdanie katalogu, `lang="de-DE"` i każda strona karty z `/de/`.

#### 3. Próbny wydruk

**File**: wynik w `context/changes/german-version/decisions.md`

**Intent**: Potwierdzić szacunek na papierze, bo prawdziwa czcionka bywa szersza.

**Contract**: 16 kart w Chrome z postacią i bez, najciaśniejsze także z własnym obrazkiem. Trzy najciaśniejsze w Safari, Chrome iOS i Brave iOS.

### Success Criteria:

#### Automated Verification:

- Pełne e2e na projektach CI, z niemieckim w tabeli języków
- Smoke zielony na `npm run preview`
- `npm test`, `npx astro check`, `npm run lint`

#### Manual Verification:

- 16 kart po niemiecku w Chrome: jedna strona A4, margines 10 mm, tekst w dymku i w linii
- Trzy najciaśniejsze karty w Safari, Chrome iOS i Brave iOS
- Głośnik na iPhonie i Androidzie czyta na `/de/<karta>` po niemiecku, drugie stuknięcie przerywa

**Implementation Note**: Po zielonej weryfikacji automatycznej zrób `/10x-impl-review`, a potem poczekaj na wydruki i telefony użytkowniczki.

---

## Phase 5: Przegląd osoby znającej niemiecki

### Overview

Człowiek, który zna niemiecki, czyta wszystkie teksty w arkuszu i na stagingu. Bez tej fazy nie ma fazy 6.

### Changes Required:

#### 1. Materiał do przeglądu

**File**: `context/changes/german-version/translation-review.md` ze skryptu z fazy 1

**Intent**: Dać osobie sprawdzającej wszystko w jednym miejscu, bez znajomości kodu i polskiego.

**Contract**: Tabela: klucz, polski, angielski, niemiecki, gdzie widać (ekran, druk, głośnik) i adres strony. Przy tekstach drukowanych limit znaków. Osobna lista pytań z „Otwartych pytań” 4 i 6. Repo jest publiczne, więc w pliku nie ma imienia ani kontaktu tej osoby.

#### 2. Poprawki

**File**: `src/i18n/messages/de/*.ts`, `src/lib/play/screen-instructions.test.ts`, `public/thumbnails/de/`

**Intent**: Wprowadzić poprawki i zbudować od nowa to, co od nich zależy.

**Contract**: Po zmianie polecenia: test dopasowania, miniatury, tabela zdań głośnika i arkusz. Polecenie, które po poprawce się nie mieści, wraca do osoby sprawdzającej z limitem znaków, a nie jest skracane po cichu. Zmiana najciaśniejszej karty wymaga ponownego wydruku.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npx astro check`, `npm run lint`, `npm run build` po poprawkach
- E2E z niemieckim na projektach CI
- Arkusz i miniatury zgodne ze słownikiem po ponownym zbudowaniu

#### Manual Verification:

- Osoba znająca niemiecki przeczytała cały arkusz i przeszła staging, a jej poprawki są w słowniku
- Użytkowniczka przyjęła wersję niemiecką

**Implementation Note**: Tego przeglądu nie zastępuje przegląd agenta. Jeśli osoby nie ma, zmiana czeka, a niemiecki zostaje na stagingu.

---

## Phase 6: Produkcja i dokumenty

### Overview

Jedna flaga włącza niemiecki na produkcji, a dokumenty opisują trzy języki.

### Changes Required:

#### 1. Flaga

**File**: `src/i18n/languages.ts` i testy stanu produkcji

**Intent**: Włączyć niemiecki po zamkniętej fazie 5.

**Contract**: `inProduction: true` dla `de`. Test bramki produkcji zostaje i działa na sztucznym języku, bo S-74–S-76 z niej skorzystają.

#### 2. Dokumenty

**File**: `AGENTS.md`, `context/foundation/prd.md`, `context/foundation/prd-index.md`, `context/domain/glossary/wersje-jezykowe.md`, `context/foundation/test-plan.md`, `.github/PULL_REQUEST_TEMPLATE/release.md`, `context/foundation/roadmap.md`

**Intent**: Zapisać regułę w mocy, bez historii.

**Contract**:

- PRD FR-065 i „Wersje językowe”: trzy języki, lista zamiast jednego drugiego języka, niemieckie pory dnia, waluta.
- Słownik domeny: Rejestr języków, Język w przygotowaniu, Przełącznik języka.
- AGENTS.md: przykłady adresów i języka w przygotowaniu.
- `test-plan.md`: nowy język w ryzyku druku i głośnika.
- `release.md`: `/de/maze` na stagingu i produkcji, głośnik po niemiecku, wybór z listy.
- Roadmapa: okna świąt według kraju obejmują Niemcy. Status S-73 zmienia `/10x-archive`.

#### 3. Wydanie

**File**: PR `main` → `prod` według `release.md`

**Intent**: Wydać niemiecki osobno od angielskiego.

**Contract**: Merge commit i tag według AGENTS.md. Wycofanie to `inProduction: false` w poprawce na `prod`: adresy `/de/…` dają wtedy 404. Polski alias przenosi tylko na języki dostępne na hoście, więc zapamiętany niemiecki nikogo nie zablokuje.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- Pełne e2e na projektach CI i smoke na `npm run preview`

#### Manual Verification:

- Pytania 7–9 mają odpowiedź użytkowniczki
- Staging na telefonie i komputerze według listy wydania
- Po wydaniu `/de/` i `/de/maze` działają na produkcji, lista języków ma trzy pozycje, a `hreflang` ma `pl`, `en`, `de` i `x-default`

**Implementation Note**: `/10x-impl-review` przed PR. Wydanie i jego termin należą do użytkowniczki.

---

## Testing Strategy

### Unit Tests:

- Przełącznik: wszystkie języki poza produkcją, tylko włączone na produkcji, jeden język daje pustą listę, zapytanie w adresie zostaje.
- Kompletność: te same klucze, parametry i formy liczby mnogiej co w polskim.
- Druk: dymek każdej postaci i własnego obrazka, linia bez postaci, podpis sudoku, słowo pory dnia, etykiety labiryntu.
- Waluta domyślna i zapisana. Głos: region, płeć, urządzenie przed siecią.
- Nowy plik testu dopisany do skryptu `test` w `package.json`.

### Integration Tests:

- Wspólne specyfikacje z tabelą języków: 16 kart, druk, gra, waluta, katalog, przełącznik.
- Polskie specyfikacje bez zmian, poza przełącznikiem.

### Manual Testing Steps:

1. Na telefonie 360 px wybierz „Deutsch” z listy i przejdź katalog, „Jak to działa” oraz trzy karty.
2. Wydrukuj krzyżówkę, Kodowanie (Zapisz), sudoku z kształtami i nonogram: z postacią, bez niej i z własnym obrazkiem.
3. Na `/de/money` bez profilu sprawdź euro. Z profilem zapisanym na „zł” sprawdź złote.
4. Włącz 24 h w zegarze i sprawdź słowo pory dnia we wszystkich trzech trybach.
5. Na iPhonie i Androidzie stuknij głośnik w grze po niemiecku.
6. Załóż profil o imieniu na -s (np. „Hans”) i przejrzyj okna profilu.
7. Wróć na polski i angielski i sprawdź, że nic się nie zmieniło.

## Performance Considerations

Każda wyspa ładuje dziś słowniki wszystkich języków. Trzeci słownik dołoży mniej więcej tyle, ile jeden język, a po S-76 będzie ich sześć. Decyzja o ładowaniu jednego języka zapada na pomiarze z fazy 3. Miniatury niemieckie to ok. 0,7 MB w repo; przeglądarka pobiera tylko zestaw języka strony.

## Migration Notes

- Profile, ustawienia i ostatnie parametry się nie zmieniają. Id zostają polskie.
- Zapamiętany język przyjmuje nową wartość `de`. Stare wartości działają dalej.
- Nowych danych na serwerze ani ciasteczek nie ma.

## References

- Research: `context/changes/german-version/research.md`
- Przegląd planu: `context/changes/german-version/reviews/plan-review.md`
- Wzorzec: `context/changes/english-version/plan.md`, `decisions.md`, `translation-review.md`, `reviews/`
- Decyzje F-04: `context/archive/2026-12-21-i18n-foundation/decisions.md`
- Roadmapa: `context/foundation/roadmap.md`, S-73
- GitHub 701

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Mechanizm na wiele języków

#### Automated

- [x] 1.1 Testy jednostkowe, w tym przełącznik z trzema językami: `npm test` — d1b5344f
- [x] 1.2 Typy, lint, zależności i build — d1b5344f
- [x] 1.3 E2E przełącznika, angielskie i „Jak to działa” — d1b5344f
- [x] 1.4 Smoke na `npm run preview` — d1b5344f
- [x] 1.5 Arkusz angielski zbudowany nowym skryptem do pliku tymczasowego ma tę samą treść co zbudowany starym — d1b5344f

#### Manual

- [x] 1.6 Lista języków na telefonie 360 px i komputerze, bez kolizji z oknem profilu — d1b5344f
- [x] 1.7 Przełącznik działa z klawiatury i ma sensowną nazwę w czytniku ekranu — d1b5344f

### Phase 2: Teksty drukowane i czytane: szkic, pomiar, decyzje

#### Automated

- [x] 2.1 Pomiar obejmuje wszystkie klucze `sheet.*` i `speech.*`, a każdy wybrany tekst mieści się w limicie — 2b5bef0f
- [x] 2.2 Typy skryptu i podglądu: `npx astro check` — 2b5bef0f

#### Manual

- [x] 2.3 Użytkowniczka wybrała nazwy kart i warianty najciaśniejszych poleceń — 2b5bef0f
- [x] 2.4 Osoba znająca niemiecki sprawdziła teksty drukowane i czytane albo mają one status „do sprawdzenia” — 2b5bef0f

### Phase 3: Niemiecki w rejestrze

#### Automated

- [x] 3.1 Kompletność słownika, dopasowanie druku, waluta i głos: `npm test` — a0ab2465
- [x] 3.2 Typy, lint, zależności i build — a0ab2465
- [x] 3.3 Miniatury `pl` i `en` bez zmian po `npm run thumbnails` — a0ab2465
- [x] 3.4 Polskie i angielskie e2e na projektach CI — a0ab2465
- [x] 3.5 Rozmiar paczki przed i po zapisany w PR — a0ab2465

#### Manual

- [x] 3.6 `/de/`, `/de/how-it-works` i trzy strony kart na telefonie 360 px i komputerze: nic nie wystaje — a0ab2465
- [x] 3.7 Polska i angielska wersja wyglądają jak przed fazą — a0ab2465

### Phase 4: Sprawdzenie w przeglądarce i na papierze

#### Automated

- [x] 4.1 Pełne e2e na projektach CI, z niemieckim w tabeli języków — efb65467
- [x] 4.2 Smoke zielony na `npm run preview` — 9aa3e2c2
- [x] 4.3 `npm test`, `npx astro check`, `npm run lint` — 9aa3e2c2

#### Manual

- [x] 4.4 16 kart po niemiecku w Chrome: jedna strona A4, margines 10 mm, tekst w dymku i w linii — efb65467
- [x] 4.5 Trzy najciaśniejsze karty w Safari, Chrome iOS i Brave iOS — efb65467
- [ ] 4.6 Głośnik na iPhonie i Androidzie czyta po niemiecku, drugie stuknięcie przerywa

### Phase 5: Przegląd osoby znającej niemiecki

#### Automated

- [ ] 5.1 `npm test`, `npx astro check`, `npm run lint`, `npm run build` po poprawkach
- [ ] 5.2 E2E z niemieckim na projektach CI
- [ ] 5.3 Arkusz i miniatury zgodne ze słownikiem po ponownym zbudowaniu

#### Manual

- [ ] 5.4 Osoba znająca niemiecki przeczytała cały arkusz i przeszła staging, a jej poprawki są w słowniku
- [ ] 5.5 Użytkowniczka przyjęła wersję niemiecką

### Phase 6: Produkcja i dokumenty

#### Automated

- [ ] 6.1 `npm test`, `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- [ ] 6.2 Pełne e2e na projektach CI i smoke na `npm run preview`

#### Manual

- [ ] 6.3 Pytania 7–9 mają odpowiedź użytkowniczki
- [ ] 6.4 Staging na telefonie i komputerze według listy wydania
- [ ] 6.5 Po wydaniu `/de/` i `/de/maze` działają na produkcji, z listą trzech języków i `hreflang`
