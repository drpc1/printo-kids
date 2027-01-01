---
project: PrintoKids
version: 1
status: draft
created: 2026-09-27
updated: 2027-01-01
prd_version: 9
main_goal: quality
top_blocker: decisions
milestone_id: languages-recordings-and-cards
milestone_seq: 9
milestone_status: open
---

# Roadmap: PrintoKids

> Derived from opis użytkowniczki i kamień M-9 na GitHubie (issues #697–#705) + codebase baseline; PRD v9 bez zmian, nowe US i FR powstają w zmianach.
> Edit-in-place; the next milestone continues this file. Archive only when an independent roadmap replaces it.
> Slices below are listed in dependency order. The "At a glance" table is the index.

## Milestone

**M-9: Wersje językowe, nagrane polecenia, „Jak poszło” i pięć kart** — Status: open

- **Intent:** Rodzic używa PrintoKids w pięciu językach (PL, EN, DE, ES, PT; francuski w tym samym kamieniu): interfejs, karty z tym, co drukuje się na kartce, i głośnik z nagranymi poleceniami zamiast syntezy mowy. Obok tego rodzic po grze na ekranie widzi, jak poszło, bez zapisu, a katalog dostaje sześć kart: Zegar w trybie Odczytaj na ekranie, „Policz” i „Sklepik” do druku i na ekranie oraz „Brakujący element” i „Znajdź różnice” do druku. Druk A4 z marginesem 10 mm zostaje bez zmian w każdym języku.
- **Source materials:** opis użytkowniczki (2026-12-21) i kamień M-9 na GitHubie (issues #698–#705), plus #697 i pięć kart dodanych w rozmowie; bez nowego PRD (nowe US i FR powstają w zmianach, zgodnie z AGENTS.md).
- **Done when:** every F-NN and S-NN below is `done`. Sekcje „Po tym kamieniu” i „Parked” nie wliczają się. GitHub M-10 (#706–#708) i M-11 (#709–#714) to następne kamienie.
- **Scope anchors:**
  - MS-01: Wielojęzyczność, fundament: wybór języka zapamiętany na urządzeniu, adresy i `lang`/`hreflang`, struktura tłumaczeń z testem kompletności, reguły zależne od języka (liczby i waluty, zegar 12/24 h, dyktando, odmiana, długość tekstu na A4), język głosu głośnika (GitHub 699).
  - MS-02: Pełne wersje językowe: angielska, niemiecka, hiszpańska, portugalska, francuska; interfejs, karty, druk, głośnik (GitHub 700–704).
  - MS-03: Głośnik czyta nagrane polecenia z własnej domeny zamiast syntezy mowy; zdejmuje wyjątek o głosie sieciowym z AGENTS.md i PRD (GitHub 698).
  - MS-04: „Jak poszło”: podsumowanie dla rodzica po grze na ekranie, bez zapisu (GitHub 705, dawne S-58; PRD Open Questions 25).
  - MS-05: Zegar w trybie Odczytaj na ekranie z klawiaturą cyfr (GitHub 697).
  - MS-06: Nowa karta do druku „Policz” (prośba użytkowniczki 2026-12-21; US-54, US-55; bez issue).
  - MS-07: Karta „Policz” na ekranie (decyzja użytkowniczki 2026-12-28; GitHub 791).
  - MS-08: Nowa karta do druku „Brakujący element” (decyzja użytkowniczki 2026-12-29 po szkicu; GitHub 818; US-60, US-61, FR-073, FR-074).
  - MS-09: Nowa karta do druku „Sklepik” (decyzja użytkowniczki 2026-12-29: umiejętność „Czas i pieniądze” ma najmniej kart; ceny wchodzą do zakresu, grosze i reszta nie; GitHub 819; US-57, US-58, FR-070, FR-071).
  - MS-10: Nowa karta do druku „Znajdź różnice” (decyzja użytkowniczki 2026-12-29; GitHub 820; US i FR powstają w zmianie).
  - MS-11: Karta „Sklepik” na ekranie (decyzja użytkowniczki 2026-12-31; US-62, FR-075; bez issue).

## Vision recap

Rodzic przedszkolaka wyczerpał darmowe karty o właściwej skali trudności, a dziecko wciąż chce kolejną. Brakuje sposobu, żeby wygenerować nową kartę na właściwym poziomie, gdy skończy się dopasowana gotowa biblioteka. Po ośmiu kamieniach jest szesnaście rodzajów kart do druku, a dziesięć z nich dziecko rozwiązuje też na ekranie; M-9 otwiera produkt na rodziców mówiących innymi językami i domyka to, czego brakowało rodzicowi po grze na ekranie.

## North star

**S-72: Rodzic przełącza aplikację na angielski i drukuje każdy rodzaj karty po angielsku** — najmniejszy kompletny kawałek, który pokazuje, że wielojęzyczność działa od interfejsu po kartkę A4 i głośnik; cel to jakość, więc ten kawałek od razu sprawdza dłuższe teksty w dymku i na kartce.

> Gwiazda przewodnia (north star) — tu: najmniejszy kompletny kawałek, którego dowiezienie pokazuje, że kamień ma sens; stoi możliwie wcześnie, bo pozostałe języki powtarzają jego wzorzec.

## At a glance

| ID   | Change ID                    | Outcome (user can …)                                                                                                                                         | Prerequisites | PRD refs            | Status      |
| ---- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------- | ------------------- | ----------- |
| F-04 | i18n-foundation              | (foundation) Aplikacja ma wybór języka, osobne adresy, strukturę tłumaczeń z czerwonym testem kompletności i zapisane decyzje o języku                       | —             | MS-01               | done        |
| S-72 | english-version              | Rodzic przełącza aplikację na angielski i drukuje każdy rodzaj karty po angielsku; głośnik czyta po angielsku                                                | F-04          | MS-02               | in-progress |
| S-73 | german-version               | Rodzic używa aplikacji i drukuje karty po niemiecku                                                                                                          | S-72          | MS-02               | in-progress |
| S-74 | spanish-version              | Rodzic używa aplikacji i drukuje karty po hiszpańsku                                                                                                         | S-72          | MS-02               | in-progress |
| S-75 | portuguese-version           | Rodzic używa aplikacji i drukuje karty po portugalsku                                                                                                        | S-72          | MS-02               | in-progress |
| S-76 | french-version               | Rodzic używa aplikacji i drukuje karty po francusku                                                                                                          | S-72          | MS-02               | in-progress |
| S-77 | recorded-instructions        | Dziecko stuka głośnik w widoku gry i słyszy nagrane polecenie karty zamiast syntezy mowy                                                                     | F-04          | MS-03               | proposed    |
| S-58 | sudoku-on-screen-parent-view | Rodzic po wyjściu z gry na ekranie widzi na stronie karty, jak poszło (kiedy rozwiązane, gdzie dziecko się myliło), bez zapisu                               | —             | MS-04, US-43        | blocked     |
| S-78 | clock-read-on-screen         | Dziecko wpisuje godzinę klawiaturą cyfr przy tarczy zegara (tryb Odczytaj) na ekranie i sprawdza ✓                                                           | —             | MS-05               | done        |
| S-79 | count-card                   | Rodzic generuje i drukuje kartę „Policz” (jedna strona A4, jedna sprawdzalna odpowiedź) z poziomami, wyborem „Odpowiedź”, profilem i postacią przy poleceniu | —             | MS-06, US-54, US-55 | in-progress |
| S-80 | count-on-screen              | Dziecko liczy obrazki karty „Policz” na ekranie, podaje, ile ich jest, i sprawdza ✓                                                                          | S-79          | MS-07, US-56        | done        |
| S-81 | missing-piece                | Rodzic generuje i drukuje kartę „Brakujący element”: dziecko wskazuje, który z czterech kawałków pasuje do dziury w obrazku                                  | —             | MS-08               | in-progress |
| S-82 | shop-card                    | Rodzic generuje i drukuje kartę „Sklepik”: dziecko łączy rzecz z ceną z kupką pieniędzy, która jest tyle warta                                               | —             | MS-09               | in-progress |
| S-83 | find-differences             | Rodzic generuje i drukuje kartę „Znajdź różnice”: dziecko zakreśla miejsca, którymi różnią się dwa obrazki                                                   | —             | MS-10               | blocked     |
| S-84 | shop-on-screen               | Dziecko łączy na ekranie cenę towaru z kupką pieniędzy, która jest tyle warta                                                                                | S-82          | MS-11               | in-progress |

## Streams

Navigation aid — groups items that share a Prerequisites chain. Canonical ordering still lives in the dependency graph below.

| Stream | Theme                     | Chain                                               | Note                                                                                                                                    |
| ------ | ------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| A      | Języki                    | `F-04` → `S-72` → `S-73` → `S-74` → `S-75` → `S-76` | Najpierw fundament i angielski (jakość), potem pozostałe języki tym samym wzorcem; S-73–S-76 mogą iść równolegle po S-72.               |
| B      | Głośnik                   | `S-77`                                              | Dołącza do strumienia A w F-04 (język głosu i struktura zdań); nagrania per język dochodzą po tłumaczeniach.                            |
| C      | Gra na ekranie            | `S-58` → `S-78`                                     | Podsumowanie dla rodzica i Zegar Odczytaj dotykają widoku gry; niezależne od języków, ich teksty idą przez F-04, gdy wejdzie wcześniej. |
| D      | Karta „Policz”            | `S-79` → `S-80`                                     | Wersja na ekranie nie czeka na wydruk próbny S-79; S-80 dotyka też widoku gry ze strumienia C.                                          |
| E      | Karta „Brakujący element” | `S-81`                                              | Tylko do druku; niezależna od pozostałych strumieni, jej teksty dochodzą w każdym języku kamienia.                                      |
| F      | Karta „Sklepik”           | `S-82` → `S-84`                                     | Wersja na ekranie nie czeka na wydruk próbny S-82.                                                                                      |
| G      | Karta „Znajdź różnice”    | `S-83`                                              | Tylko do druku; czeka na wygenerowanie obrazków, nie blokuje pozostałych kart.                                                          |

## Baseline

What's already in place in the codebase as of `2026-12-21` (po M-8; z kodu na `main`, wydanie `v2026.12.20`).
Foundations below assume these are present and do NOT re-scaffold them.

- **Frontend:** present — katalog 16 kart (`CARD_KINDS`), wspólna strona generatora `CardPage.tsx`, widok gry `PlayShell` na dziesięciu kartach, klawiatura cyfr `DigitKeypad`, głośnik `useInstructionSpeech` z wyborem głosu języka polecenia (`pickVoice`). Adresy z prefiksem języka (`/pl/…`, `/en/…`), rejestr języków `src/i18n/languages.ts`, słownik z testem kompletności i `t()`, przełącznik `LanguageSwitch`; przez `t()` idzie na razie tylko wycinek (stopka, „Wszystkie karty”, głośnik), reszta tekstów jest w kodzie po polsku.
- **Backend / API:** absent by design — generowanie działa w przeglądarce.
- **Data:** present — tylko na urządzeniu (`card-settings.ts`, `child-profiles.ts`, `last-used.ts`); gra na ekranie niczego nie zapisuje.
- **Auth:** absent by design — jeden lokalny rodzic; konta to M-11.
- **Deploy / infra:** present — CI (`ci`, `smoke`, `e2e` na projektach Chromium), staging z `main` (`noindex`), produkcja z `prod`.
- **Observability:** partial — dzienniki platformy, bez śledzenia błędów aplikacji.

## Foundations

### F-04: Fundament wielojęzyczności

- **Outcome:** (foundation) Aplikacja ma wybór języka zapamiętany tylko na urządzeniu, osobne adresy per język z `lang` i `hreflang`, strukturę tłumaczeń z testem kompletności (brak klucza w którymś języku to czerwony test) i zapisane decyzje o adresach oraz regułach zależnych od języka; polski działa bez zmian.
- **Change ID:** i18n-foundation
- **PRD refs:** MS-01
- **Unlocks:** S-72 (angielski jako pierwszy język przez ten mechanizm), S-73–S-76 (kolejne języki), S-77 (język głosu i nagrań); redukuje niewiadomą o układ druku przy dłuższych tekstach.
- **Prerequisites:** —
- **Parallel with:** S-58, S-78, S-79
- **Blockers:** —
- **Unknowns:**
  - Adresy: osobne ścieżki per język (np. `/en/`) czy jeden adres z przełączaniem; skąd pierwszy wybór (język przeglądarki czy rodzic). — Owner: user. Block: no (rozstrzyga plan zmiany).
  - Czy nazwy postaci się tłumaczy. — Owner: user. Block: no.
- **Risk:** Najwięcej ukrytej pracy w kamieniu: wyciągnięcie polskich tekstów z całej aplikacji do struktury tłumaczeń. Plan musi ograniczyć fundament do mechanizmu, testu kompletności i jednego wycinka aplikacji; reszta tekstów przechodzi razem z pierwszym językiem, który ich potrzebuje (S-72), żeby fundament nie stał się „warstwą skończoną z góry”. Jakość: druk A4 i testy e2e polskiej wersji muszą zostać zielone.
- **Status:** done

## Slices

### S-72: Wersja angielska

- **Outcome:** Rodzic przełącza aplikację na angielski i widzi cały interfejs po angielsku (katalog, paski i poziomy, „Jak to działa”, profil, okna, komunikaty); każdy rodzaj karty drukuje się po angielsku na jednej stronie A4 z marginesem 10 mm, z poleceniami w dymku, ramkami i podpisami; widok gry i głośnik czytają po angielsku, a bez angielskiego głosu głośnik zachowuje się zgodnie z fundamentem.
- **Change ID:** english-version
- **PRD refs:** MS-02
- **Prerequisites:** F-04
- **Parallel with:** S-77, S-58, S-78, S-79
- **Blockers:** Tłumaczenie sprawdza osoba znająca język, nie tylko tłumaczenie automatyczne (GitHub 700).
- **Unknowns:**
  - Reguły zależne od języka: waluta na karcie „Kto ma więcej”, zegar 12/24 h i pora dnia, dyktando, odmiana. — Owner: user. Block: no.
- **Risk:** Pierwszy pełny język sprawdza wzorzec dla pozostałych; dłuższe angielskie teksty mogą się nie mieścić w dymku i na kartce, co wychodzi dopiero w druku każdego rodzaju karty.
- **Status:** in-progress

### S-73: Wersja niemiecka

- **Outcome:** Rodzic używa aplikacji po niemiecku i drukuje wszystkie rodzaje kart po niemiecku; głośnik czyta po niemiecku.
- **Change ID:** german-version
- **PRD refs:** MS-02
- **Prerequisites:** S-72
- **Parallel with:** S-74, S-75, S-76, S-77, S-58, S-78, S-79
- **Blockers:** Tłumaczenie sprawdza osoba znająca język (GitHub 701).
- **Unknowns:** —
- **Risk:** Niemieckie złożenia są długie i najłatwiej wypadają poza dymek i kratki; lepiej po S-72, który ustali wzorzec skracania.
- **Status:** in-progress

### S-74: Wersja hiszpańska

- **Outcome:** Rodzic używa aplikacji po hiszpańsku i drukuje wszystkie rodzaje kart po hiszpańsku; głośnik czyta po hiszpańsku.
- **Change ID:** spanish-version
- **PRD refs:** MS-02
- **Prerequisites:** S-72
- **Parallel with:** S-73, S-75, S-76, S-77, S-58, S-78, S-79
- **Blockers:** Tłumaczenie sprawdza osoba znająca język (GitHub 702).
- **Unknowns:** —
- **Risk:** Wariant to hiszpański z Hiszpanii (decyzja użytkowniczki 2026-12-26). Słownictwo i głos muszą być z Hiszpanii, więc osoba sprawdzająca też.
- **Status:** in-progress

### S-75: Wersja portugalska

- **Outcome:** Rodzic używa aplikacji po portugalsku i drukuje wszystkie rodzaje kart po portugalsku; głośnik czyta po portugalsku.
- **Change ID:** portuguese-version
- **PRD refs:** MS-02
- **Prerequisites:** S-72
- **Parallel with:** S-73, S-74, S-76, S-77, S-58, S-78, S-79
- **Blockers:** Tłumaczenie sprawdza osoba znająca język (GitHub 703).
- **Unknowns:** —
- **Risk:** Wariant to portugalski z Portugalii (decyzja użytkowniczki 2026-12-26). Słownictwo i głos muszą być z Portugalii, więc osoba sprawdzająca też; naleciałości brazylijskie wychodzą dopiero po tłumaczeniu.
- **Status:** in-progress

### S-76: Wersja francuska

- **Outcome:** Rodzic używa aplikacji po francusku i drukuje wszystkie rodzaje kart po francusku; głośnik czyta po francusku.
- **Change ID:** french-version
- **PRD refs:** MS-02
- **Prerequisites:** S-72
- **Parallel with:** S-73, S-74, S-75, S-77, S-58, S-78, S-79
- **Blockers:** Tłumaczenie sprawdza osoba znająca język (GitHub 704).
- **Unknowns:** —
- **Risk:** Fundament (GitHub 699) wymienia w zakresie cztery języki, a issue francuski doszedł później; wariant (Francja) wystarczy zapisać w zmianie.
- **Status:** in-progress

### S-77: Nagrane polecenia w głośniku

- **Outcome:** Dziecko stuka głośnik w widoku gry i słyszy nagranie polecenia bieżącej karty, poziomu i trybu, odtwarzane z własnej domeny; drugie stuknięcie przerywa, tak samo okienko „Gra trwa. Wyjść?”, wyjście i nowa karta; brak nagrania ma jawny zapas; AGENTS.md i PRD nie mówią już o głosie sieciowym.
- **Change ID:** recorded-instructions
- **PRD refs:** MS-03
- **Prerequisites:** F-04
- **Parallel with:** S-72, S-73, S-74, S-75, S-76, S-58, S-78, S-79
- **Blockers:** Nagrania przygotowuje właścicielka produktu; slice dowozi tyle języków, ile nagrań jest gotowych.
- **Unknowns:**
  - Format, rozmiar i miejsce plików (`public/` czy osobno), ładowanie na żądanie; co robi głośnik bez pliku (synteza jako zapas czy ukryty przycisk). — Owner: user. Block: no.
- **Risk:** Lista zdań rośnie z każdym nowym trybem i językiem (zdania ekranowe `screenInstruction`, polecenia z kartki); autoodtwarzanie po stuknięciu i wyciszony iPhone trzeba sprawdzić na prawdziwych urządzeniach.
- **Status:** proposed

### S-58: „Jak poszło” dla rodzica po grze na ekranie

- **Outcome:** Po wyjściu z widoku gry rodzic widzi na stronie karty krótkie podsumowanie: za którym ✓ dziecko rozwiązało kartę (albo że wyszło w trakcie) i gdzie się myliło, w języku reguły karty; podsumowanie niczego nie zapisuje, znika po nowej karcie i przeładowaniu, bez czasu, punktów i oceny dziecka.
- **Change ID:** sudoku-on-screen-parent-view
- **PRD refs:** MS-04, US-43
- **Prerequisites:** —
- **Parallel with:** F-04, S-72, S-77, S-78, S-79
- **Blockers:** Test makiety z dzieckiem i rodzicem (GitHub 705).
- **Unknowns:**
  - Gdzie dokładnie stoi podsumowanie na stronie karty i kiedy znika; czy pokazać wyjście w trakcie. — Owner: user. Block: yes (test makiety z dzieckiem).
- **Risk:** Dziesięć kart ma dziesięć rodzajów błędów; ich typy muszą wynikać z jawnych reguł generatora, bez AI, a teksty podsumowania przejść przez strukturę tłumaczeń, jeśli F-04 wejdzie wcześniej.
- **Status:** blocked

### S-78: Zegar w trybie Odczytaj na ekranie

- **Outcome:** Dziecko widzi na ekranie tarczę ze wskazówkami, wpisuje godzinę i minuty klawiaturą cyfr w dwa pola i sprawdza ✓; złe tarcze są wskazane bez dobrej odpowiedzi, po dobrym sprawdzeniu chwali postać, potem nowa plansza z tymi samymi ustawieniami (poziom, „24 h”); bez tekstu do czytania, głośnik czyta zdanie polecenia, gra niczego nie zapisuje; tryb Dorysuj zostaje do druku.
- **Change ID:** clock-read-on-screen
- **PRD refs:** MS-05
- **Prerequisites:** —
- **Parallel with:** F-04, S-72, S-77, S-58, S-79
- **Blockers:** —
- **Unknowns:**
  - Czy zdanie ekranowe głośnika różni się od kartkowego; czy pora dnia przy „24 h” zostaje w widoku gry bez tekstu; czy tag „Interaktywna” nie myli przy karcie z dwoma trybami (dawne pytanie 29, zamknięte 2026-12-14). — Owner: user. Block: no.
- **Risk:** Pierwsza karta ekranowa z klawiaturą cyfr przy tarczy; układ pionowy i poziomy na telefonie wymaga makiety przed kodem, żeby klawiatura nie zasłaniała tarczy.
- **Status:** done

### S-79: Karta „Policz”

- **Outcome:** Rodzic otwiera z katalogu kartę „Policz”, wybiera poziom (do 5, do 10, do 10 i do 20 z wymieszanymi rodzajami) i na Poziomach 1–2 „Odpowiedź” (narysuj kropki, zakreśl liczbę, wpisz liczbę), włącza kolory, generuje i drukuje ją jako jedną stronę A4 z jedną sprawdzalną odpowiedzią; profil pamięta pasek, postać stoi przy poleceniu, karta ma miniaturę i opis w „Jak to działa”.
- **Change ID:** count-card
- **PRD refs:** MS-06, US-54, US-55, FR-067, FR-068, Business Logic „Karta „Policz””
- **Prerequisites:** —
- **Parallel with:** F-04, S-72, S-77, S-58, S-78
- **Blockers:** —
- **Unknowns:**
  - Czy dziecko naprawdę liczy (nie stawia kropek po jednej za obrazek, nie zgaduje przy zakreślaniu), nie dolicza obrazka znad pola odpowiedzi i nie gubi się przy 20; próba na wydruku 1:1 (PRD Open Questions 33). — Owner: user. Block: no.
- **Risk:** Rozłożenie obrazków bez stykania na Poziomie 4: losowe rozrzucanie z makiety nie zawsze mieści największe liczby, więc generator potrzebuje pewniejszego układania. Dwuznaczność odpowiedzi usuwa reguła identycznych obrazków, której pilnuje `CardSpec.problems`.
- **Status:** in-progress

### S-80: Karta „Policz” na ekranie

- **Outcome:** Dziecko widzi na ekranie obrazki karty „Policz” z paska rodzica, podaje, ile ich jest, i sprawdza ✓; złe odpowiedzi są wskazane bez dobrej liczby, po dobrym sprawdzeniu chwali postać, potem nowa plansza z tymi samymi ustawieniami; bez tekstu do czytania, głośnik czyta zdanie polecenia, gra niczego nie zapisuje; karta ma tag „Interaktywna”.
- **Change ID:** count-on-screen
- **PRD refs:** MS-07, US-56, FR-069, Business Logic „Karty na ekranie” i „Karta „Policz””
- **Prerequisites:** S-79
- **Parallel with:** S-73, S-74, S-75, S-76, S-77, S-58
- **Blockers:** —
- **Unknowns:**
  - Czy obrazki Poziomu 4 (ok. 25–30 px na telefonie) da się policzyć i odhaczyć palcem (PRD Open Questions 33). — Owner: user. Block: no.
- **Risk:** Mało opcji i natychmiastowe ✓ ułatwiają zgadywanie zamiast liczenia; pokaże to próba z dzieckiem (PRD Open Questions 33). Wydruk próbny S-79 nie blokuje tego kawałka. Nowe zdanie głośnika trzeba dodać w każdym języku i do listy nagrań S-77.
- **Status:** done

### S-81: Karta „Brakujący element”

- **Outcome:** Rodzic otwiera z katalogu kartę „Brakujący element”, wybiera poziom, generuje i drukuje ją jako jedną stronę A4: w obrazku brakuje kwadratowego kawałka, a dziecko zakreśla pasujący spośród czterech; pasuje dokładnie jeden. Profil pamięta pasek, postać stoi przy poleceniu, karta ma miniaturę i opis w „Jak to działa”.
- **Change ID:** missing-piece
- **PRD refs:** MS-08; US-60, US-61, FR-073, FR-074, Business Logic „Karta „Brakujący element””, Open Questions 35
- **Prerequisites:** —
- **Parallel with:** S-73, S-74, S-75, S-76, S-77, S-58
- **Blockers:** —
- **Unknowns:**
  - ~~Czy karta drukuje się zawsze w kolorze, jak „Cienie”?~~ — Tak, a jedna dobra odpowiedź zostaje także w szarości (2026-12-31).
  - ~~Co wyznacza poziom?~~ — Dziura i siatka: łatwy to część, którą dziecko umie nazwać (3×3), średni dowolne miejsce (3×3), trudny dowolne miejsce (4×4). Błędne kawałki zawsze z tego samego obrazka (2027-01-01).
- **Risk:** Pusty albo mało charakterystyczny kawałek dałby więcej niż jedną dobrą odpowiedź, więc generator musi porównywać kawałki i odrzucać zbyt podobne. Rysunki rastrowe mają 400 × 400 px; na makiecie z obrazkiem 7 cm kot był lekko rozmyty, ale do przyjęcia. Najmniej ostre rysunki sprawdzi wydruk próbny.
- **Status:** in-progress

### S-82: Karta „Sklepik”

- **Outcome:** Rodzic otwiera z katalogu kartę „Sklepik”, wybiera poziom i walutę, generuje i drukuje ją jako jedną stronę A4: rzeczy mają ceny, a dziecko łączy każdą z kupką pieniędzy, która jest dokładnie tyle warta; każda cena ma jedną pasującą kupkę. Profil pamięta pasek, postać stoi przy poleceniu, karta ma miniaturę i opis w „Jak to działa”.
- **Change ID:** shop-card
- **PRD refs:** MS-09; US-57, US-58, FR-070, FR-071, Business Logic „Karta „Sklepik””, Open Questions 34
- **Prerequisites:** —
- **Parallel with:** S-73, S-74, S-75, S-76, S-77, S-58, S-81
- **Blockers:** —
- **Unknowns:**
  - Czy startowe wartości i Poziom 1 pasują dziecku, które nie dodaje (PRD Open Questions 34). — Owner: user. Block: no.
- **Risk:** Dwie kupki o tej samej wartości dałyby dwie odpowiedzi, więc generator pilnuje różnych sum. Karta jest blisko „Kto ma więcej”; odróżnia ją cena i dodawanie do konkretnej kwoty.
- **Status:** in-progress

### S-83: Karta „Znajdź różnice”

- **Outcome:** Rodzic otwiera z katalogu kartę „Znajdź różnice”, wybiera poziom, generuje i drukuje ją jako jedną stronę A4: dwa obrazki różnią się w kilku miejscach, a dziecko je zakreśla; lista różnic jest znana i sprawdzalna. Profil pamięta pasek, postać stoi przy poleceniu, karta ma miniaturę i opis w „Jak to działa”.
- **Change ID:** find-differences
- **PRD refs:** MS-10; US, FR i Business Logic powstają w zmianie
- **Prerequisites:** —
- **Parallel with:** S-73, S-74, S-75, S-76, S-77, S-58, S-81, S-82
- **Blockers:** Obrazki do karty nie są jeszcze wygenerowane (próba `find-differences-spike`, prompt w GitHub 722).
- **Unknowns:**
  - Sceny rastrowe z łatkami (próba) czy sceny SVG (GitHub 722)? — Owner: user. Block: yes.
  - Ile scen na start i ile różnic na poziomach? — Owner: user. Block: no.
- **Risk:** Narzędzie do obrazków zmienia przy okazji inne szczegóły sceny, więc każda różnica musi być wycięta i sprawdzona. Mało scen szybko się powtórzy. Obrazki powstają przed wydaniem; w aplikacji nie ma AI.
- **Status:** blocked

### S-84: Karta „Sklepik” na ekranie

- **Outcome:** Dziecko widzi na ekranie kartę „Sklepik” z paska rodzica, łączy dwoma stuknięciami każdy towar z kupką, która jest tyle warta, i sprawdza ✓; złe kreski są bordowe bez dobrej pary, po dobrym sprawdzeniu chwali postać, potem nowa karta z tymi samymi ustawieniami; głośnik czyta zdanie polecenia, gra niczego nie zapisuje; karta ma tag „Interaktywna”.
- **Change ID:** shop-on-screen
- **PRD refs:** MS-11, US-62, FR-075, Business Logic „Karty na ekranie” i „Karta „Sklepik””
- **Prerequisites:** S-82 (karta i strona są na `main`)
- **Parallel with:** S-73, S-74, S-75, S-76, S-77, S-58, S-78, S-81, S-83
- **Blockers:** —
- **Unknowns:**
  - Czy monety Poziomów 3–4 da się odczytać na telefonie 360 px (PRD Open Questions 34). — Owner: user. Block: no.
- **Risk:** Najwięcej elementów w rzędzie ze wszystkich gier z kreską; małe pieniądze na telefonie. Makieta mieści je bez przewijania, a czytelność rozstrzyga próba.
- **Status:** in-progress

## Backlog Handoff

Issues na GitHubie kamienia M-9: #698–#705, #697, #791 i #818–#820. #697 i #705 leżą poza dawnym zestawem „roadmap-slice”; slice'y bez issue (S-79) dostają je przy planowaniu.

| Roadmap ID | Change ID                    | Suggested issue title           | Ready for `/10x-plan` | Notes                                                          |
| ---------- | ---------------------------- | ------------------------------- | --------------------- | -------------------------------------------------------------- |
| F-04       | i18n-foundation              | Wielojęzyczność: fundament      | no                    | GitHub 699; zrobione, w archiwum                               |
| S-72       | english-version              | Wersja językowa: angielska      | no                    | GitHub 700; w toku; zostały próby, przegląd językowy i wydanie |
| S-73       | german-version               | Wersja językowa: niemiecka      | no                    | GitHub 701; w toku                                             |
| S-74       | spanish-version              | Wersja językowa: hiszpańska     | no                    | GitHub 702; w toku; wariant: Hiszpania                         |
| S-75       | portuguese-version           | Wersja językowa: portugalska    | no                    | GitHub 703; w toku; wariant: Portugalia                        |
| S-76       | french-version               | Wersja językowa: francuska      | no                    | GitHub 704; w toku; wariant: Francja                           |
| S-77       | recorded-instructions        | Głośnik: nagrane polecenia      | no                    | GitHub 698; po F-04                                            |
| S-58       | sudoku-on-screen-parent-view | „Jak poszło” po grze na ekranie | no                    | GitHub 705; blokuje test makiety z dzieckiem                   |
| S-78       | clock-read-on-screen         | Zegar: tryb Odczytaj na ekranie | no                    | GitHub 697; zrobione, w archiwum                               |
| S-79       | count-card                   | Karta „Policz”                  | no                    | Brak issue; w toku: wydruk 1:1 i próba z dzieckiem             |
| S-80       | count-on-screen              | Karta „Policz” na ekranie       | no                    | GitHub 791; zrobione, w archiwum                               |
| S-81       | missing-piece                | Karta „Brakujący element”       | yes                   | GitHub 818; szkic w context/changes/new-cards-mockups          |
| S-82       | shop-card                    | Karta „Sklepik”                 | yes                   | GitHub 819; szkic w context/changes/new-cards-mockups          |
| S-83       | find-differences             | Karta „Znajdź różnice”          | no                    | GitHub 820; czeka na obrazki                                   |
| S-84       | shop-on-screen               | Karta „Sklepik” na ekranie      | yes                   | plan w context/changes/shop-on-screen                          |

## Open Roadmap Questions

1. **Insight — czemu gotowe paczki PDF nie rozwiązują tego poza skończoną biblioteką?** — Owner: user. Block: no (PRD Open Questions 1).
2. ~~Co dziecko widzi po złym sprawdzeniu sudoku na ekranie?~~ — Rozstrzygnięte 2026-12-06 (PRD Open Questions 23): złe pola w ciągłej bordowej ramce, bez dobrej odpowiedzi.
3. **Czy na 4×4 ekran daje coś ponad papier?** — Owner: user. Block: no; może zmienić S-56 albo S-57 (PRD Open Questions 24).
4. **Zapis gry w profilu** — Owner: user. Block: no; podsumowanie bez zapisu to S-58 w M-9, zapis, historia i album to GitHub 706–708 (M-10, PRD Open Questions 25).
5. ~~Głos postaci czytający polecenie~~ — Rozstrzygnięte 2026-12-20 (PRD Open Questions 26, GitHub 683): polecenie czyta głośnik obok strzałki wyjścia, tylko po stuknięciu i polskim głosem przeglądarki, a nie postać.
6. ~~Która karta jako druga na ekranie?~~ — Rozstrzygnięte 2026-12-02: do M-8 wchodzą „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje i „Cienie” (S-61–S-65), w tej kolejności. PRD v8 uzupełnione (US-44–US-48, FR-054–FR-059).
7. **Czy poziomy „Kto ma więcej” i „Który nie pasuje” pasują dziecku, a wygląd monety i banknotu jest czytelny bez kopiowania wzorów NBP?** — Owner: user. Block: no (PRD Open Questions 14).

8. **Czy M-9 ma na końcu Stryker i test-plan jak M-7 i M-8?** — Owner: user. Block: no; slice'y S-59/S-60/S-71 były w tamtych kamieniach, tu nie ma ich w opisie, więc nie dodano ich bez zgody.
9. **Czy kamień zamyka się z zablokowanym S-58 (test makiety z dzieckiem)?** — Owner: user. Block: no; „Done when” wymaga wszystkich pozycji.

## Parked

- **Nonogram na ekranie** — Why parked: PRD §Non-Goals; kandydat w „Po tym kamieniu” (Zegar w trybie Odczytaj wszedł do M-9 jako S-78).
- **Tryb gry na stronie głównej, w którym dziecko samo wybiera kartę** — Why parked: PRD §Non-Goals i Business Logic „Karty na ekranie”; widok gry otwiera rodzic.
- **Podpowiedzi w trakcie gry (np. powtórki w rzędzie)** — Why parked: PRD §Non-Goals (M-8).
- **Licznik rozwiązanych kart, czas, punkty, rankingi** — Why parked: PRD §Non-Goals (M-8); użytkowniczka chce wiedzieć, jak poszło, a nie ile kart (S-58).
- **„Zacznij od nowa” w oknie profilu (FR-032)** — Why parked: nice-to-have; to samo da się zrobić paskiem każdej karty.
- **Pieniądze: grosze, reszta i „Ułóż dokładnie tę kwotę”** — Why parked: PRD §Non-Goals (2026-11-01); ceny weszły do M-9 jako S-82; ostatnie czeka na regułę z jednym układem.
- **Ocena rysunku dziecka przez aplikację** — Why parked: PRD §Non-Goals; kopiowanie i szlaczki znają wzór, nie rozpoznają rysunku.
- **Postać jako treść zadania (obrysy postaci na kratce)** — Why parked: PRD Po MVP; postać jest ozdobą przy poleceniu.
- **Samouczek przy pierwszym wejściu i okno pomocy** — Why parked: PRD §Non-Goals; pomoc to podpowiedzi w miejscu wyboru i strona „Jak to działa”.
- **Generowanie albo ocena kart modelem językowym** — Why parked: PRD §Non-Goals; rezultat ma wynikać z jawnych reguł algorytmicznych.
- **Konta rodziców i synchronizacja między urządzeniami** — Why parked: PRD §Non-Goals; ustawienia i profile zostają na urządzeniu.
- **Zapis i archiwum wygenerowanych kart** — Why parked: PRD §Non-Goals; cykl życia karty kończy się po wydruku albo po zamknięciu widoku gry.
- **Biblioteka gotowych kart (FR-011)** — Why parked: PRD §Non-Goals; nice-to-have poza MVP.

## Po tym kamieniu

Nie wlicza się do „Done when” M-9.

- **Kolejne karty na ekranie** (PRD „Po MVP”, Business Logic „Karty na ekranie”) — docelowo więcej kart, ale nie wszystkie. Już w M-8: „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje, „Cienie” (S-61–S-65) oraz Zegar w trybie Połącz, Kodowanie, Labirynt liczbowy i Krzyżówka matematyczna (S-67–S-70). Pozostali kandydaci (karty bez umiejętności „Rysowanie”): Nonogram (Zegar w trybie Odczytaj jest w M-9 jako S-78); każdy z makietą, gdy wstawia się inaczej niż stuknięciem w pole.
- **Przeciąganie symboli we wszystkich kartach na ekranie** — drugi sposób wstawiania obok stuknięć, po teście z dzieckiem (decyzja 2026-12-04); w M-8 zostaje poza zakresem (PRD §Non-Goals).
- **Obrysy postaci na kratce** — warunek dla „Połącz kropki” i „Nonogram i dyktando postaci”.
- **Rysunki wektorowe do kart obrazkowych** — warunek dla „Połącz kropki”; „Znajdź różnice” weszło do M-9 jako S-83.
- **Połącz kropki**, **Nonogram i dyktando postaci**, **Pieniądze, ciąg dalszy** — nowe karty do druku z PRD „Po MVP”.
- **Okna świąt w UK** — postacie wydarzeń i ich okna dat są polskie w obu językach (np. Dzień Matki i Dzień Babci wypadają w UK kiedy indziej); wersja angielska dostałaby daty brytyjskie (S-72, decyzja 2026-12-21).
- **Piramidy liczbowe**, **Futoshiki** (rozważone 2026-11-18) — kandydaci na karty do druku; „Policz” wszedł do M-9 jako S-79.

Kolorowanki oraz działania na liczbach z dopiskiem waluty zostają poza tą listą.

## Milestone History

- **M-8: Karty rozwiązywane na ekranie, od sudoku do dziesięciu kart** (`first-card-on-screen`) — closed 2026-12-21. Rodzic otwiera „Rozwiąż na ekranie” na dziesięciu kartach (sudoku, „Kto ma więcej”, „Który nie pasuje”, „Od najmniejszego”, Sekwencje, „Cienie”, Zegar w trybie Połącz, Krzyżówka matematyczna, Kodowanie, Labirynt liczbowy), a dziecko bez czytania rozwiązuje je stuknięciem i sprawdza ✓; katalog ma tag „Interaktywna” i przełącznik, głośnik czyta polecenie, a Stryker i test-plan są zaktualizowane; wydane na produkcji jako v2026.12.20. Slice'y S-56, S-57, S-59 do S-71; S-58 („Jak poszło” dla rodzica) przeszedł do następnego kamienia (2026-12-20).
- **M-7: Karty kodowania, trzy kolejne karty, pory roku, filtr katalogu i porządek w profilu i pomocy** (`more-cards-and-catalog-filter`) — closed 2026-11-29. Rodzic generuje i drukuje karty kodowania, „Cienie”, „Od najmniejszego” i „Labirynt liczbowy”, zawęża katalog 16 kart chipami umiejętności, ma okno profilu, które nie rośnie z liczbą kart, zwijane „Jak to działa”, postacie i obiekty pór roku oraz „Skopiuj obrazek” z kształtami niesymetrycznymi; Stryker i test-plan są zaktualizowane, wydane na produkcji jako v2026.11.29. Slice'y S-42, S-43 i S-47 do S-55.
- **M-6: Sezonowe postacie i obiekty oraz dwie nowe karty (krzyżówka matematyczna, zegar)** (`seasonal-cards-and-catalog-filter`) — closed 2026-11-17. Rodzic wybiera świąteczne obiekty (kategoria „Boże Narodzenie”, 15.11–6.01) i świąteczne postacie, generuje i drukuje krzyżówkę matematyczną i zegar; „Jak to działa”, Stryker i test-plan są zaktualizowane; katalog ma 12 rodzajów, wydane na produkcji jako v2026.11.17. Slice'y S-38 do S-41 oraz S-44 do S-46; S-42 (karty kodowania) i S-43 (filtr katalogu) przeszły do M-7 (2026-11-16).
- **M-5: Cztery nowe rodzaje kart: pieniądze, który nie pasuje, kopiowanie rysunku i szlaczki** (`four-new-card-kinds`) — closed 2026-11-13. Rodzic generuje i drukuje cztery nowe rodzaje kart („Kto ma więcej”, „Który nie pasuje”, „Skopiuj rysunek na kratce”, szlaczki) z własnymi poziomami bez wieku, profil pamięta pasek każdej z nich, a postać stoi przy poleceniu; katalog ma dziesięć rodzajów, wydane na produkcji jako v2026.11.13. Slice'y S-33 do S-37.
- **M-4: Poziomy bez wieku, profil pamiętający karty i postać na każdej karcie** (`profile-levels-and-character`) — closed 2026-11-01. Rodzic wybiera poziom każdej karty bez nazw wieku, profil sam pamięta pasek każdej karty i pokazuje go w katalogu, ulubiona postać stoi przy poleceniu na każdej karcie i zmienia się tylko jawnie, a strona „Jak to działa” tłumaczy zasady. Slice'y S-27 do S-32.
- **M-3: Sekwencje, sudoku, nonogram i dyktando graficzne** (`sequences-and-sudoku-cards`) — closed 2026-10-26. Rodzic generuje i drukuje cztery nowe rodzaje kart (sekwencje, sudoku 4×4/6×6/9×9 z kolorami, nonogram i dyktando graficzne) z własnymi poziomami albo rozmiarami, a symetria, nonogram i dyktando biorą obiekty z katalogu 22 szablonów w pięciu kategoriach z wyborem kategorii. S-14 (wiek w profilu) nie wrócił w M-3; zastąpiły go S-28 i S-29 w M-4.
- **M-2: Karta symetrii na A4** (`symmetry-card-a4`) — closed 2026-10-23. Rodzic wybiera rodzaj karty w katalogu, generuje kartę symetrii na poziomie nazwanym wiekiem, włącza kolory i drukuje ją jako jedną stronę A4 także z telefonu. S-14 (wiek i poziomy w profilu) wyjęty z kamienia i odłożony na prośbę użytkownika do czasu, gdy będzie więcej rodzajów kart.
- **M-1: Pierwsza drukowalna karta A4** (`first-printable-a4-maze`) — closed 2026-10-22. Rodzic generuje labirynt na wybranym poziomie, wybiera postać, korzysta z profili dzieci i drukuje kartę jako jedną stronę A4 także z telefonu.

## Done

- **F-04: (foundation) Aplikacja ma wybór języka zapamiętany tylko na urządzeniu, osobne adresy per język z `lang` i `hreflang`, strukturę tłumaczeń z testem kompletności (brak klucza w którymś języku to czerwony test) i zapisane decyzje o adresach oraz regułach zależnych od języka; polski działa bez zmian.** — Archived 2026-12-21 → `context/archive/2026-12-21-i18n-foundation/`. Lesson: —.
- **S-59: Zespół ma logikę gry na ekranie (sudoku i pięć kart) sprawdzoną mutacjami Strykera na wąskich zakresach, z ocalałymi mutantami przejrzanymi pojedynczo.** — Archived 2026-12-10 → `context/archive/2026-12-07-stryker-m8-on-screen/`. Lesson: —.
- **S-65: Dziecko łączy stuknięciem kropkę obrazka z kropką jego cienia i sprawdza ✓.** — Archived 2026-12-07 → `context/archive/2026-12-04-shadows-on-screen/`. Lesson: —.
- **S-66: Rodzic widzi w katalogu tag „Interaktywna”, zawęża katalog przełącznikiem „Interaktywne karty” (zastąpił chip) i czyta o grze na ekranie w „Jak to działa”.** — Archived 2026-12-07 → `context/archive/2026-12-04-interactive-tag/`. Lesson: —.
- **S-57: Dziecko po złym sprawdzeniu widzi złe pola w ciągłej bordowej ramce (`--destructive`), bez dobrej odpowiedzi.** — Closed 2026-12-07 without new code: shipped in `context/archive/2026-12-06-wrong-mark-destructive/` (GH 558) after PRD Open Questions 23 was decided. Lesson: —.
- **S-63: Dziecko przeciąga obrazki w rzędzie i wstawia je między inne (pozostałe się przesuwają), aż stoją od najmniejszego, i sprawdza ✓, bez pisania cyfr.** — Archived 2026-12-05 → `context/archive/2026-12-04-size-order-on-screen/`. Lesson: —.
- **S-64: Dziecko wstawia kształt z palety albo liczbę z paska liczb w puste pola ciągów (kształt: symbol, potem pola, albo pole, potem symbol, jak w sudoku; liczba: pole, potem liczba) i sprawdza ✓.** — Archived 2026-12-04 → `context/archive/2026-12-04-sequences-on-screen/`. Lesson: —.
- **S-62: Dziecko stuka w każdym rzędzie obrazek, który nie pasuje, i sprawdza ✓; kolory i poziom z paska.** — Archived 2026-12-04 → `context/archive/2026-12-04-odd-one-out-on-screen/`. Lesson: —.
- **S-61: Rodzic otwiera „Rozwiąż na ekranie” na stronie „Kto ma więcej”; dziecko stuka `<`, `>` albo `=` między kupkami w każdym rzędzie i sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Zasady wspólne z S-56 (bez tekstu, brak oceny w trakcie, brak zapisu); karta i ustawienia (poziom, waluta, kolory) z paska.** — Archived 2026-12-03 → `context/archive/2026-12-02-compare-on-screen/`. Lesson: —.
- **S-56: Rodzic generuje kartę sudoku i stuka „Rozwiąż na ekranie” obok Drukuj; dziecko widzi tę samą planszę na całym ekranie bez tekstu, wstawia symbole na dwa sposoby naraz (symbol, potem pola, albo pole, potem symbol), gumka czyści, wykorzystane symbole szarzeją, ✓ jest aktywny przy pełnej planszy, po złym sprawdzeniu widać startowy wariant (ramka na złych polach, bez dobrej odpowiedzi), po dobrym postać wskakuje na planszę, a potem jest nowa plansza. Rodzic wychodzi strzałką w rogu albo Wstecz, a gdy gra trwa, okienko pyta, czy wyjść; gra niczego nie zapisuje, a druk się nie zmienia. „Jak to działa” wspomina o tym w wierszu sudoku.** — Archived 2026-11-30 → `context/archive/2026-11-29-sudoku-on-screen/`. Lesson: —.
- **S-53: Rodzic otwiera „Jak to działa” i szybko znajduje opis właściwej karty, choć kart jest 16; zasada profilu, poziomów i postaci zostaje na górze, a każda karta jest zwijanym wierszem z opisem, poziomami i linkiem do generatora.** — Archived 2026-11-24 → `context/archive/2026-11-23-how-it-works-m7/`. Lesson: —.
- **S-50: Zespół uruchamia Strykera na zakresach z ryzykiem z M-7 (generatory i reguły jednoznaczności kart kodowania i trzech nowych kart, a dla filtra tylko jego logikę, jeśli ją ma) i przegląda ocalałe mutanty pojedynczo (AGENTS.md, „Mutation testing”).** — Archived 2026-11-23 → `context/archive/2026-11-23-stryker-m7-cards/`. Lesson: —.
- **S-54: Rodzic wybiera obiekty i postacie kolejnej pory roku (np. wiosny) w jej oknie dat na kartach z szablonów i przy poleceniu, tak jak świąteczne z M-6, i drukuje kartę jako jedną stronę A4.** — Archived 2026-11-23 → `context/archive/2026-11-22-seasons-objects-characters/`. Lesson: —.
- **S-43: Rodzic zawęża katalog na stronie głównej do kart z wybraną umiejętnością i szybciej znajduje właściwy rodzaj karty (chipy „Co dziś ćwiczymy?”, tagi na miniaturze).** — Archived 2026-11-23 → `context/archive/2026-11-22-card-tags-filter/`. Lesson: —.
- **S-42: Rodzic otwiera z katalogu karty kodowania, wybiera poziom, generuje kartę A4 z kratką, przeszkodami, postacią i metą, na której dziecko zapisuje strzałkami najkrótszą drogę albo wykonuje podane strzałki, podgląda ją i drukuje także z telefonu; profil pamięta pasek, a postać stoi przy poleceniu. Karta ma miniaturę i opis w „Jak to działa”; tagi dochodzą w S-43 (M-7).** — Archived 2026-11-21 → `context/archive/2026-11-17-coding-card/`. Lesson: —.
- **S-49: Rodzic otwiera z katalogu „Labirynt liczbowy”, wybiera poziom i dostaje kartę A4 z kratką liczb, na której dziecko rysuje drogę od startu do mety po kolejnych liczbach, omijając pułapki** — Archived 2026-11-20 → `context/archive/2026-11-20-number-maze-card/`. Lesson: —.
- **S-48: Rodzic otwiera z katalogu „Od najmniejszego”, wybiera poziom, uruchamia generowanie i dostaje kartę A4 z rzędami obrazków tego samego obiektu w różnych wielkościach; dziecko wpisuje pod nimi kolejność od najmniejszego do największego (1, 2, 3…).** — Archived 2026-11-18 → `context/archive/2026-11-18-size-order-card/`. Lesson: —.

- **S-45: Rodzic dostaje nowe karty i logikę M-6 sprawdzone mutacjami Strykera na zakresach z ryzykiem (solver krzyżówki, reguły jednoznaczności).** — Archived 2026-11-17 → `context/archive/2026-11-16-stryker-m6-cards/`. Lesson: —.

- **S-38: Rodzic wybiera świąteczne obiekty (np. bombka, choinka z ozdobami, Mikołaj, bałwanek, piernik, gwiazda betlejemska) na kartach symetrii, nonogramu, dyktanda graficznego i „Skopiuj obrazek”, generuje kartę, podgląda ją i drukuje jako jedną stronę A4 także z telefonu. Obiekty dochodzą do katalogu szablonów w trzech rozmiarach (połowa 4×12, 6×15, 9×24) i spełniają reguły każdej z czterech kart (jedno rozwiązanie nonogramu, obrys dyktanda bez styku).** — Archived 2026-11-16 → `context/archive/$C-$id/`. Lesson: —. Wydanie main → prod przed 1.12.2026 idzie osobno i nie jest kryterium zamknięcia slice'a (decyzja 2026-11-16).

- **S-39: Rodzic wybiera świąteczną postać (np. Mikołaj, renifer, bałwanek) z listy postaci przy poleceniu na każdej karcie, w oknie profilu jako ulubioną i na labiryncie przy starcie; postać drukuje się w kolorze jak pozostałe. Lista pokazuje wszystkie postacie bez ucięcia także przy niskiej rozdzielczości.** — Archived 2026-11-16 → `context/archive/$C-$id/`. Lesson: —.

- **F-01: (foundation) Wejście na stronę główną pokazuje, do czego jest narzędzie, i przycisk generowania labiryntu (na razie nie działa).** — Archived 2026-09-29 → `context/archive/2026-09-28-worksheet-page-shell/`. Lesson: —.
- **S-01: Rodzic może wygenerować rozwiązywalny labirynt i zobaczyć go jako kartę A4 na stronie.** — Archived 2026-10-01 → `context/archive/2026-09-28-first-printable-maze/`. Lesson: —.
- **S-02: Rodzic może wydrukować tę kartę jako jedną stronę A4.** — Archived 2026-10-03 → `context/archive/2026-09-29-print-a4-maze/`. Lesson: —.
- **S-03: Rodzic może wybrać postać z dostarczonego zestawu; postać stoi przy starcie labiryntu.** — Archived 2026-10-04 → `context/archive/2026-10-04-maze-character-choice/`. Lesson: —.
- **S-04: Rodzic bez profilu dziecka dostaje ostatnio użyte parametry jako widoczne, edytowalne wartości domyślne.** — Archived 2026-10-05 → `context/archive/2026-10-05-last-used-print-params/`. Lesson: —.
- **S-05: Rodzic może utworzyć opcjonalny lokalny profil dziecka z ulubioną postacią oraz wybrać zapisany profil, gdy istnieje rzeczywisty wybór.** — Archived 2026-10-08 → `context/archive/2026-10-06-child-profile-create-select/`. Lesson: —.
- **S-06: Rodzic może jawnie zapisać zmienione ustawienia profilu dziecka i usunąć profil po potwierdzeniu.** — Archived 2026-10-09 → `context/archive/2026-10-08-child-profile-save-delete/`. Lesson: —.
- **F-02: (foundation) Wejście do aplikacji to kartka do druku; nie ma już ekranów logowania ani dashboardu ze startera, a automatyczny sprawdzian HTTP pilnuje strony produktu.** — Archived 2026-10-11 → `context/archive/2026-10-03-remove-starter-scaffold/`. Lesson: —.
- **S-08: Rodzic może wybrać dowolną postać z katalogu jedenastu, także przy tworzeniu profilu i przy zapisie ulubionej postaci, a pełna lista zostaje widoczna na węższym oknie.** — Archived 2026-10-11 → `context/archive/2026-10-11-full-character-catalog/`. Lesson: —.
- **S-07: Rodzic może wybrać jeden z sześciu poziomów nazwanych wiekiem i dostać labirynt A4 zgodny z szerokością alejki i długością drogi tego poziomu.** — Archived 2026-10-16 → `context/archive/2026-10-11-maze-difficulty-levels/`. Lesson: —. Wybór poziomu przy tworzeniu i edycji profilu (FR-007, FR-009) domknęło `profile-level-choice` — archived 2026-10-17 → `context/archive/2026-10-17-profile-level-choice/`.
- **S-09: Rodzic może na telefonie wygenerować labirynt i wydrukować go jako jedną stronę A4; Generuj i Drukuj nie nachodzą na siebie, a labirynt nie wychodzi poza stronę ani na szerokość, ani na długość.** — Archived 2026-10-21 → `context/archive/2026-10-13-phone-worksheet/`. Lesson: —.
- **S-11: Rodzic może wydrukować kartę, na której labirynt wraz z postacią jest odrobinę niżej, a margines górny i dolny zostają takie same także wtedy, gdy postać stoi u góry.** — Archived 2026-10-22 → `context/archive/2026-10-22-printed-maze-equal-margins/`. Lesson: —.
- **F-03: (foundation) Strona główna to katalog kart z miniaturą labiryntu; labirynt działa bez zmian pod własnym adresem, ze wspólną powłoką strony generatora** — Archived 2026-10-23 → `context/archive/2026-10-22-card-catalog-home/`. Lesson: —.
- **S-12: Rodzic może wejść z katalogu na stronę symetrii (`/symetria`), wygenerować kartę z połową obiektu (np. rakieta, robot, truskawka) i jedną odpowiedzią, zobaczyć podgląd i wydrukować ją jako jedną stronę A4, także na telefonie.** — Archived 2026-10-23 → `context/archive/2026-10-23-symmetry-first-printable/`. Lesson: —.
- **S-13: Rodzic może wybrać poziom symetrii nazwany wiekiem (kratka, obiekty, podpowiedź) na pasku strony symetrii.** — Archived 2026-10-23 → `context/archive/2026-10-23-symmetry-difficulty-levels/`. Lesson: —.
- **S-15: Rodzic może niezależnie od poziomu włączyć kolory na karcie symetrii: kratki obiektu (także okno, oczy i pestki) mają prawdziwe kolory, bez liter i bez legendy, a dziecko koloruje odbicie kredkami według wzoru. Domyślnie obiekt jest czarną sylwetką.** — Archived 2026-10-23 → `context/archive/2026-10-23-symmetry-color-codes/`. Lesson: —.
- **S-16: Rodzic może wejść z katalogu na stronę „Sekwencje” (`/sekwencje`), wygenerować kartę z kilkoma ciągami liczb i kształtów, w których brakuje elementów, i jedną odpowiedzią każdego ciągu, zobaczyć podgląd i wydrukować ją jako jedną stronę A4, także na telefonie.** — Archived 2026-10-24 → `context/archive/2026-10-23-sequences-first-printable/`. Lesson: —.
- **S-18: Rodzic może wejść z katalogu na stronę „Sudoku” (`/sudoku`), wygenerować planszę 4×4 z czterema prostymi kształtami jako czarnymi konturami (w każdym wierszu brakuje jednego, miejsce losowe) i jednym rozwiązaniem, zobaczyć podgląd i wydrukować ją jako jedną stronę A4, także na telefonie. Generator i sprawdzenie jednego rozwiązania powstają od razu dla 4×4, 6×6 i 9×9 (bloki 2×2, 2×3, 3×3), ale strona pokazuje tylko 4×4.** — Archived 2026-10-24 → `context/archive/2026-10-23-picture-sudoku-first-printable/`. Lesson: —.
- **S-17: Rodzic może wybrać poziom sekwencji nazwany wiekiem (4–7 lat: długość ciągu, rodzaj reguł, liczba pustych pól i ciągów) na pasku strony sekwencji.** — Archived 2026-10-24 → `context/archive/2026-10-24-sequence-difficulty-levels/`. Lesson: —.
- **S-19: Rodzic może wybrać na pasku strony sudoku rozmiar (4×4, 6×6, 9×9) i poziom (łatwy, średni, trudny: 6×6 — 12/18/22 pustych z 36, 9×9 — 35/45/52 z 81; 4×4 ma jeden poziom), a przy 6×6 przełącznikiem „Kształty / Cyfry” wybrać symbole.** — Archived 2026-10-24 → `context/archive/2026-10-24-picture-sudoku-levels/`. Lesson: —.
- **S-20: Rodzic może włączyć kolory na karcie sudoku z kształtami; każdy kształt ma jeden stały kolor kredki na całej planszy, a przełącznik nie zmienia planszy. Domyślnie czarne kontury; przy cyfrach przełącznika nie ma.** — Archived 2026-10-25 → `context/archive/2026-10-25-picture-sudoku-colors/`. Lesson: —.
- **S-23: Rodzic może wejść z katalogu na stronę „Dyktando graficzne”, wygenerować kartę z poleceniami (liczba kratek i strzałka) prowadzącymi od kropki startu po zewnętrznym obrysie obiektu z katalogu szablonów (poziom 6 lat, obiekty 12×15), zobaczyć podgląd i wydrukować ją jako jedną stronę A4 bez rysunku odpowiedzi, także na telefonie.** — Archived 2026-10-25 → `context/archive/2026-10-25-graphic-dictation-first-printable/`. Lesson: —.
- **S-22: Rodzic może wejść z katalogu na stronę „Nonogram”, wygenerować nonogram średni (12×15) z liczbami przy wierszach i nad kolumnami, którego jedynym rozwiązaniem jest cała sylwetka obiektu z katalogu szablonów, zobaczyć podgląd i wydrukować go jako jedną stronę A4 bez rozwiązania, także na telefonie.** — Archived 2026-10-25 → `context/archive/2026-10-25-nonogram-first-printable/`. Lesson: —.
- **S-21: Rodzic klikający Generuj na karcie symetrii widzi więcej obiektów niż rakieta, robot i truskawka. Katalog ma pięć kategorii (Zwierzęta, Jedzenie, Przyroda, Kosmos i maszyny, Domy i budowle) po co najmniej cztery obiekty, każdy w trzech rozmiarach szablonu (połowa 4×12, 6×15, 9×24), z losowanymi częściami, kolorem kredki każdej kratki i etykietą kategorii. Wyboru kategorii na pasku jeszcze nie ma (S-26); generator losuje ze wszystkich. Nonogram i dyktando biorą obiekty z tego samego katalogu.** — Archived 2026-10-25 → `context/archive/2026-10-25-template-object-catalog/`. Lesson: —.
- **S-25: Rodzic może wybrać poziom dyktanda graficznego nazwany wiekiem (5 lat: kratka około 14 mm i obiekty 8×12; 6 lat: 11 mm i 12×15; 7 lat: 8 mm i 18×24) na pasku strony dyktanda.** — Archived 2026-10-25 → `context/archive/2026-10-25-graphic-dictation-levels/`. Lesson: —.
- **S-26: Rodzic może wybrać na pasku strony symetrii, nonogramu i dyktanda graficznego „Kategoria”: Wszystkie, Zwierzęta, Jedzenie, Przyroda, Kosmos i maszyny albo Domy i budowle. Można wybrać dokładnie jedną, domyślnie „Wszystkie”; kolejne Generuj losuje obiekt tylko z niej.** — Archived 2026-10-25 → `context/archive/2026-10-25-object-category-choice/`. Lesson: —.
- **S-24: Rodzic może wybrać na pasku strony nonogramu poziom: łatwy (prosty wariant dla przedszkolaków), średni (klasyczny 12×15) albo trudny (klasyczny 18×24).** — Archived 2026-10-26 → `context/archive/2026-10-25-nonogram-sizes/`. Lesson: —.
- **S-27: Rodzic wybiera Poziom 1–6 w labiryncie, Poziom 1–4 w symetrii i sekwencjach oraz łatwy / średni / trudny w dyktandzie; każdy wiersz listy poziomów (także w sudoku i nonogramie) ma pół zdania o tym, co zmienia poziom. Zapisane identyfikatory poziomów zostają, więc profile i ostatnie parametry wczytują się bez zmian.** — Archived 2026-10-26 → `context/archive/2026-10-26-level-labels-without-age/`. Lesson: —.
- **S-28: Rodzic wraca na stronę dowolnej z sześciu kart i ma na pasku ustawienia, które ostatnio wybrał dla tej karty (tabela w PRD Business Logic „Profil i zapamiętane ustawienia”): przy aktywnym profilu każda zmiana zapisuje się w profilu od razu i potwierdza ją krótki komunikat „Zapamiętane dla {imię}”; bez profilu urządzenie pamięta je osobno dla każdej karty. Karta, której profil jeszcze nie używał, startuje z ustawieniami domyślnymi. Stare profile i ostatnie parametry nadal się wczytują, a dawny poziom zostaje poziomem labiryntu.** — Archived 2026-10-27 → `context/archive/2026-10-26-card-settings-memory/`. Lesson: —.
- **S-30: Rodzic widzi pasek „Postać” na stronie każdej karty. Na symetrii, sekwencjach, sudoku, nonogramie i dyktandzie wybrana postać (z katalogu albo własny obrazek) stoi w kolorze przy zdaniu polecenia, a polecenie jest w jej dymku; przy „Bez postaci” zostaje samo polecenie. Zadanie, odpowiedź, druk na jednej stronie A4 i margines 10 mm zostają bez zmian.** — Archived 2026-10-27 → `context/archive/2026-10-27-character-speaks-instruction/`. Lesson: —.
- **S-29: Rodzic tworzy profil, podając tylko imię i postać; okno profilu nie ma już kontrolek poziomu, pokazuje jedno zdanie o zasadzie i podsumowanie ustawień kart tylko do odczytu („Labirynt: Poziom 4 · Nonogram: średni, Zwierzęta”), z których każda pozycja prowadzi do strony karty. W katalogu przy wybranym profilu miniatura każdej karty, której profil używał, ma plakietkę z zapamiętanym poziomem.** — Archived 2026-10-27 → `context/archive/2026-10-27-profile-window-summary/`. Lesson: —.
- **S-31: Rodzic przy aktywnym profilu wybiera inną postać na pasku tylko na bieżącą wizytę na stronie; pod listą widzi „Tylko na tę kartę” i może jednym wyborem „Ustaw jako ulubioną {imię}” zapisać ją w profilu. Przy następnym wejściu wraca ulubiona. Bez profilu ostatnio użyta postać jest wspólna dla wszystkich kart.** — Archived 2026-10-27 → `context/archive/2026-10-27-favorite-character-explicit/`. Lesson: —.
- **S-32: Rodzic otwiera ze stopki krótką stronę „Jak to działa” z zasadą poziomów, profilu i postaci. Strona `/how-it-works` jest statyczna, a stopka z linkiem jest na katalogu i na stronach generatorów, ukryta w druku A4. Bez samouczka i bez okna pomocy.** — Archived 2026-10-31 → `context/archive/2026-10-31-s32-how-does-it-work/`. Lesson: —.
- **S-33: Rodzic otwiera z katalogu „Kto ma więcej”, wybiera poziom (łatwy / średni / trudny), uruchamia generowanie i dostaje kartę A4 z pięcioma rzędami po dwie kupki monet i banknotów (1, 2, 5, 10, 20 zł) oddzielone pustym polem, w którym dziecko wpisuje „<”, „>” albo „=”. Widzi podgląd, drukuje kartę jako jedną stronę A4 także z telefonu, profil pamięta poziom, a wybrana postać stoi przy poleceniu. Karta ma własną miniaturę i wpis w katalogu na stronie głównej. Okno profilu i plakietka na miniaturze pokazują zapamiętany poziom, a opis karty trafia do listy „Rodzaje kart” na stronie „Jak to działa”. Generator liczy wartość każdej kupki i nie pokazuje kart łamiących reguły poziomu (remis najwyżej w jednym rzędzie). Jako pierwsza z czterech kart zamienia wpisaną na sztywno liczbę sześciu kart w testach (zapis ustawień, podsumowanie profilu, plakietki na telefonie, katalog) na liczbę z katalogu, żeby S-34 do S-36 dokładały karty bez zmiany tych testów.** — Archived 2026-11-01 → `context/archive/2026-11-01-coins-who-has-more/`. Lesson: —.
- **S-34: Rodzic otwiera z katalogu „Który nie pasuje”, wybiera poziom (łatwy / średni / trudny) i opcjonalnie włącza kolory, uruchamia generowanie i dostaje kartę A4 z 5–6 rzędami obrazków (4–6 w rzędzie), w których dokładnie jeden łamie regułę rzędu (kształt, rozmiar, liczba, kolor po włączeniu kolorów albo kategoria obiektu). Zakreśla ten jeden, podgląda i drukuje kartę; profil pamięta poziom i kolory, a postać stoi przy poleceniu. Karta ma własną miniaturę i wpis w katalogu na stronie głównej. Okno profilu i plakietka na miniaturze pokazują zapamiętany poziom, a opis karty trafia do „Jak to działa”. Generator nie pokazuje rzędu, w którym inna reguła wskazuje inny obrazek.** — Archived 2026-11-09 → `context/archive/2026-11-08-odd-one-out-card/`. Lesson: —.
- **S-35: Rodzic otwiera z katalogu „Skopiuj rysunek na kratce”, wybiera poziom (łatwy / średni / trudny) i kategorię obiektów, uruchamia generowanie i dostaje kartę A4 z dwiema kratkami tej samej siatki: w jednej czarna sylwetka obiektu z katalogu szablonów, druga pusta. Dziecko przerysowuje sylwetkę; rodzic podgląda i drukuje kartę, profil pamięta poziom i kategorię, a postać stoi przy poleceniu. Karta ma własną miniaturę i wpis w katalogu na stronie głównej. Okno profilu i plakietka na miniaturze pokazują zapamiętany poziom, a opis karty trafia do „Jak to działa”. Aplikacja nie ocenia rysunku dziecka.** — Archived 2026-11-10 → `context/archive/2026-11-09-copy-the-drawing-card/`. Lesson: —.
- **S-36: Rodzic otwiera z katalogu „Szlaczki”, wybiera poziom (Poziom 1–4), uruchamia generowanie i dostaje kartę A4 z 4–7 rzędami szlaczków (liczba zależy od poziomu): na Poziomach 1–2 dziecko prowadzi ołówek po kropkach, na Poziomie 3 po dwóch powtórzeniach po kropkach rysuje dalej samo, na Poziomie 4 kontynuuje wzór narysowany linią w liniaturze. Rodzic podgląda i drukuje kartę; profil pamięta poziom, a postać stoi przy poleceniu. Karta ma własną miniaturę i wpis w katalogu na stronie głównej. Okno profilu i plakietka na miniaturze pokazują zapamiętany poziom, a opis karty trafia do „Jak to działa”. Aplikacja nie ocenia rysunku dziecka.** — Archived 2026-11-10 → `context/archive/2026-11-09-pattern-lines-card/`. Lesson: —.
- **S-37: Rodzic otwiera ze stopki „Jak to działa” i znajduje opisy dziesięciu rodzajów kart, a akapit „Poziomy” mówi prawdę o wszystkich dziesięciu (trzy poziomy, numery, wiek tylko przy czterech starych kartach).** — Archived 2026-11-10 → `context/archive/2026-11-10-how-it-works-new-cards/`. Lesson: —.
- **S-40: Rodzic otwiera z katalogu „Krzyżówkę matematyczną”, wybiera poziom, uruchamia generowanie i dostaje kartę A4 z siatką działań, które krzyżują się we wspólnych polach; część liczb jest wpisana, reszta pusta do uzupełnienia. Widzi podgląd i drukuje kartę jako jedną stronę A4 także z telefonu. Profil pamięta pasek, postać stoi przy poleceniu, karta ma miniaturę i opis w „Jak to działa”; tagi dochodzą w S-43. Generator sprawdza, że każde puste pole ma jedno rozwiązanie.** — Archived 2026-11-14 → `context/archive/2026-11-13-math-crossword-card/`. Lesson: —.
- **S-41: Rodzic otwiera z katalogu „Zegar”, wybiera poziom (Poziom 1–5: od pełnych godzin po co minutę), tryb (Odczytaj, Dorysuj, Połącz) i zapis 24-godzinny, generuje kartę A4 z tarczami zegara ze wskazówkami, podgląda ją i drukuje także z telefonu; profil pamięta poziom, tryb i 24 h, a postać stoi przy poleceniu. Karta ma miniaturę i opis w „Jak to działa”; tagi dochodzą w S-43.** — Archived 2026-11-16 → `context/archive/2026-11-15-clock-card/`. Lesson: —.
- **S-44: Rodzic otwiera ze stopki „Jak to działa” i widzi opisy wszystkich rodzajów kart, poziomy i profil oraz krótką sekcję o świątecznych postaciach i obiektach (15.11–6.01).** — Archived 2026-11-16 → `context/archive/2026-11-16-how-it-works-m6/`. Lesson: —.
- **S-46: Zespół otwiera `context/foundation/test-plan.md` i widzi stan po M-6: nowe karty i sezonową zawartość w mapie ryzyk (§2), w tym, co jest już sprawdzone (§5), w zakresach Strykera (§5a) i w podręczniku (§6), bez nieaktualnych liczb kart.** — Archived 2026-11-17 → `context/archive/2026-11-17-test-plan-m6/`. Lesson: —.
- **S-47: Rodzic otwiera z katalogu „Cienie”, wybiera poziom, uruchamia generowanie i dostaje kartę A4: w jednej kolumnie kolorowe obrazki z własnego katalogu karty, w drugiej ich czarne cienie w innej kolejności; dziecko łączy kreską każdy obrazek z jego cieniem. Podgląda kartę i drukuje ją jako jedną stronę A4 także z telefonu; profil pamięta pasek, a postać stoi przy poleceniu. Karta ma miniaturę i opis w „Jak to działa”; tag dochodzi w S-43. Generator sprawdza, że cienie na karcie różnią się wyraźnie.** — Archived 2026-11-22 → `context/archive/2026-11-20-shadows-card/`. Lesson: —.
- **S-55: Rodzic dostaje na karcie „Skopiuj obrazek” także obrazki niesymetryczne lewo–prawo (np. skarpeta, laska cukrowa, ryba, dinozaur) z katalogu kształtów dyktanda, w wybranej kategorii i z kolorami po włączeniu kolorów; karta nadal ma jedną sprawdzalną odpowiedź i mieści się na A4.** — Archived 2026-11-22 → `context/archive/2026-11-21-copy-drawing-asymmetric-shapes/`. Lesson: —.
- **S-52: Rodzic otwiera okno profilu i widzi ustawienia kart w postaci, która nie rośnie z każdą nową kartą (wiersze kart użytych i zwinięte „Domyślne (N)” z linkami); każda pozycja prowadzi do strony karty.** — Archived 2026-11-27 → `context/archive/2026-11-27-profile-card-summary/`. Lesson: —.
- **S-51: Zespół ma `context/foundation/test-plan.md` zgodny ze stanem po M-7: nowe karty i filtr w mapie ryzyk, §5 i §5a (zakresy Strykera z S-50), bez nieaktualnych liczb kart.** — Archived 2026-11-29 → `context/archive/2026-11-28-test-plan-m7/`. Lesson: —.
- **S-70: Dziecko stuka puste pole krzyżówki matematycznej, wpisuje liczbę klawiaturą cyfr i sprawdza ✓, a na telefonie stuknięcie małego pola przybliża planszę.** — Archived 2026-12-15 → `context/archive/2026-12-14-math-crossword-on-screen/`. Lesson: —.
- **S-69: Rodzic otwiera „Rozwiąż na ekranie” na stronie „Labirynt liczbowy”; dziecko prowadzi drogę od startu, stukając kolejne sąsiednie kratki (stuknięcie wcześniejszej kratki drogi ucina drogę do niej), sprawdza ✓, gdy droga doszła do mety, a po dobrym rozwiązaniu chwali je postać. W trakcie gry droga może wejść na pułapkę, jak ołówek na papierze.** — Archived 2026-12-15 → `context/archive/2026-12-14-number-maze-on-screen/`. Lesson: —.
- **S-67: Rodzic otwiera „Rozwiąż na ekranie” na stronie „Zegar” w trybie Połącz; dziecko łączy dwoma stuknięciami każdą tarczę z zegarem cyfrowym tej samej godziny, sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Kreska, gumka i zła kreska jak w „Cieniach”; tryby Odczytaj i Dorysuj nie mają gry na ekranie.** — Archived 2026-12-15 → `context/archive/2026-12-14-clock-connect-on-screen/`. Lesson: —.
- **S-68: Rodzic otwiera „Rozwiąż na ekranie” na stronie kodowania; w trybie Zapisz dziecko wstawia strzałki z palety (Poziom 4: polecenia „n →”) w pola pod kratką, w trybie Wykonaj stuka obrazek, do którego doszło. Sprawdza ✓, a po dobrym rozwiązaniu chwali je postać. Pola przykładu są polami podanymi.** — Archived 2026-12-20 → `context/archive/2026-12-15-coding-on-screen/`. Lesson: —.
- **S-71: Zespół uruchamia Strykera na zakresie z ryzykiem gry na ekranie czterech kart z S-67–S-70 (`on-screen-clock`, `on-screen-coding`, `on-screen-number-maze`, `on-screen-math-crossword`) i przegląda ocalałe mutanty pojedynczo.** — Archived 2026-12-16 → `context/archive/2026-12-15-stryker-m8-on-screen-2/` (zakres `on-screen-coding` w `context/archive/2026-12-15-coding-on-screen/`). Lesson: —.
- **S-60: Zespół ma `context/foundation/test-plan.md` zgodny ze stanem po M-8: gra na ekranie dziesięciu kart w mapie ryzyk §2 (dotyk na telefonach i małych planszach, sprawdzenie, brak zapisu, a od S-67–S-70 także kreska tarcza–zegar cyfrowy, porównanie drogi kodowania i labiryntu liczbowego, ucinanie drogi przy cofaniu, wpisywanie liczb klawiaturą cyfr), §5 (testy i e2e nowych kart) i §5a (zakresy Strykera z S-59 i S-71).** — Archived 2026-12-20 → `context/archive/2026-12-18-test-plan-m8/`. Lesson: —.
- **S-78: Dziecko widzi na ekranie tarczę ze wskazówkami, wpisuje godzinę i minuty klawiaturą cyfr w dwa pola i sprawdza ✓; złe tarcze są wskazane bez dobrej odpowiedzi, po dobrym sprawdzeniu chwali postać, potem nowa plansza z tymi samymi ustawieniami (poziom, „24 h”); bez tekstu do czytania, głośnik czyta zdanie polecenia, gra niczego nie zapisuje; tryb Dorysuj zostaje do druku.** — Archived 2026-12-27 → `context/archive/2026-12-26-clock-read-on-screen/`. Lesson: —.
- **S-80: Dziecko widzi na ekranie obrazki karty „Policz” z paska rodzica, podaje, ile ich jest, i sprawdza ✓; złe odpowiedzi są wskazane bez dobrej liczby, po dobrym sprawdzeniu chwali postać, potem nowa plansza z tymi samymi ustawieniami; bez tekstu do czytania, głośnik czyta zdanie polecenia, gra niczego nie zapisuje; karta ma tag „Interaktywna”.** — Archived 2026-12-29 → `context/archive/2026-12-28-count-on-screen/`. Lesson: —.
