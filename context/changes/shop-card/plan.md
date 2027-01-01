# Karta „Sklepik” (S-82) — plan implementacji

## Overview

Nowa karta do druku: po lewej towary z metkami, po prawej kupki pieniędzy, a dziecko łączy kreską każdą cenę z kupką, która jest dokładnie tyle warta. Karta zaczyna się od dziecka, które zna cyfry, ale jeszcze nie dodaje, i dochodzi do cen do 50 z banknotami.

## Current State Analysis

Z `frame.md`: dziecko, które nie dodaje, nie ma karty o pieniądzach, bo „Kto ma więcej” wymaga sumowania już na łatwym poziomie. Łatwy szkic „Sklepiku” (`context/changes/new-cards-mockups/sklepik-latwy.png`) też tego wymaga, a jedna para stoi na nim w swoim rzędzie. Kodu karty nie ma; PRD, glosariusz i `prd-index.md` jej nie znają.

### Key Discoveries:

- **Łączenie w pary.** „Cienie” mają permutację prawej kolumny i regułę „para nie stoi w swoim rzędzie” (`src/lib/shadows/card.ts`, `shadowOrder`, `shadow-in-own-row`) oraz układ rzędów z kropkami (`src/lib/shadows/layout.ts`).
- **Pieniądze.** `MoneyPile` (`src/components/MoneyPile.tsx`) rysuje kupkę w podanym polu, czarno albo w kolorze. Rozmiary bierze ze stałych `MONEY_SHEET`, więc większe monety daje przeskalowana grupa SVG z polem podanym w przeskalowanych jednostkach. „Kto ma więcej” nie wymaga wtedy żadnej zmiany.
- **Waluta.** `StoredMoneySettings` nie zapisuje waluty, dopóki rodzic jej nie wybierze, bo domyślna zależy od języka strony (`cardSettingsOf` i `parseCard` w `src/lib/card-settings.ts`, dziś warunek tylko na `pieniadze`).
- **Towary.** Rysunki są w `src/lib/drawings/catalog.ts`. Nie mają cen, a w większości rodzin nazwa to tylko numer. Ta sama rzecz bywa w kilku rodzinach (lody w trzech, kapelusz w pięciu).
- **Wykonalność** (`uklad-check.mts`, lista `towary.mts`: 48 towarów): każdy poziom układa się w każdej walucie. Losowanie bez powtórek udaje się za pierwszym razem w ok. 86–100% prób; najtrudniej jest na Poziomie 1 w funtach. Poziom 1 ma pięć rodzin rysunków na cztery pary.
- **Wysokość kupki.** Część kupek z banknotami i monetami nie mieści się w ramce. Po ich odrzuceniu każda cena ma nadal inny układ. Jedyne ceny bez kupki to 39 i 49 $ (ponad 6 banknotów).
- **Kolory wyłączone** dają czarny cień rysunku (`CountDrawing.tsx`, `PictureInField` z `shadow`).
- **Rejestry typowane po karcie** wymuszają wpis: `cards.ts`, `card-engines.ts` (i `INVENTORY` w teście), `card-levels.ts`, `card-settings.ts`, `card-summary.ts`. Polecenia mają jedno źródło: `src/lib/sheet/card-instructions.ts`.

## Desired End State

Rodzic otwiera z katalogu „Sklepik”, wybiera poziom i walutę, ewentualnie „Kolory”, klika Generuj i drukuje jedną stronę A4. Każda cena ma dokładnie jedną kupkę o tej wartości. Zmiana poziomu albo waluty przy pokazanej karcie układa nową; kolory i postać zostawiają tę samą. Profil pamięta poziom, walutę i kolory. Katalog pokazuje kartę pod „Czas i pieniądze” i „Liczby”, a „Jak to działa” ją opisuje, w sześciu językach.

## What We're NOT Doing

- Grosze, centy i pensy, reszta, „Ułóż dokładnie tę kwotę”.
- Kupka bez pary i pilnowanie, żeby dziecko nie zgadło ostatniej pary (decyzja użytkowniczki 2026-12-29).
- Wersja na ekranie, głośnik, „Pokaż rozwiązanie”, kategorie i działy sklepu do wyboru.
- Nazwy towarów na kartce i ich tłumaczenia.
- Nowe rysunki i zmiany w „Kto ma więcej”.
- Stryker na nowym module.

## Implementation Approach

Cztery fazy (zatwierdzone 2026-12-29), każda na osobnej gałęzi z `origin/main`, z PR do `main` i `/10x-impl-review` przed PR. Fazy 2 i 3 ruszają dopiero po akceptacji makiety i cennika.

Nazwy: karta `sklepik`, strona `/shop`, `src/lib/shop/`, `ShopCard`, `ShopSettings { level: ShopLevelId; currency: MoneyCurrencyId; colors: boolean }`, `ShopLevelId = "poziom1" | "poziom2" | "poziom3" | "poziom4"`, `ShopGenerator`, `ShopSheet`. Domena: „towar” (`Good`), „cena” (`price`), „metka” (`price tag`), „kupka” jak w „Kto ma więcej” (`pile`).

Model: `ShopCard { levelId, currency, goods: { goodId, pictureId, price }[], piles: number[][], pileOrder: number[] }`. `piles[i]` jest warta tyle, ile `goods[i].price`; `pileOrder` mówi, której rzeczy kupka stoi w danym rzędzie prawej kolumny.

Wartości startowe (potwierdza je makieta, potem wydruk):

| Poziom   | Par | Ceny  | Nominały                               | Sztuk w kupce                  | Skala pieniędzy |
| -------- | --- | ----- | -------------------------------------- | ------------------------------ | --------------- |
| Poziom 1 | 4   | 1–5   | same jedynki albo jedna sztuka 2 lub 5 | do 5 jedynek albo jedna sztuka | 1,5             |
| Poziom 2 | 4   | 2–10  | 1, 2, 5                                | 2–5                            | 1,5             |
| Poziom 3 | 5   | 8–20  | 1, 2, 5, 10                            | 2–6                            | 1,2             |
| Poziom 4 | 5   | 15–50 | 1, 2, 5, 10, 20                        | 2–6                            | 1,2             |

W dolarach nie ma nominału 2. Rodzaj sztuki (moneta czy banknot) wynika z `src/lib/money/currencies.ts`.

Reguły karty, które sprawdza `shopCardProblems`:

1. Liczba par, zakres cen, nominały i liczba sztuk zgodne z poziomem i walutą.
2. Kupka jest warta dokładnie tyle, ile cena; ceny się nie powtarzają, więc każda ma jedną kupkę.
3. Cena leży w przedziale towaru w tej walucie. Na Poziomie 1 są tylko drobiazgi.
4. Najwyżej jeden towar z rodziny rysunków i najwyżej jeden towar jednego rodzaju. Cienie każdych dwóch rysunków różnią się co najmniej o próg z `src/lib/odd-one-out/pictures.ts`.
5. Poziom 1: co najmniej jedna kupka to pojedyncza sztuka warta więcej niż 1, a co najmniej dwie to dwie lub więcej jedynek.
6. Żadna kupka nie stoi w rzędzie swojego towaru.
7. Każda kupka mieści się w swojej ramce.

## Critical Implementation Details

- **Skalowanie kupki.** `MoneyPile` dodaje własny margines `pilePadding` i rysuje ramkę, więc pole trzeba podać już podzielone przez skalę, a grubości linii rosną razem z pieniędzmi. Ramka ma na kartce ok. 76 mm szerokości.
- **Makiety a przenoszenie kodu.** Skrypty w `context/` są sprawdzane przez `astro check`. Skrypt, który po akceptacji zostaje jako historia, dostaje `@ts-nocheck` z notatką, jak w `count-shadow-pictures`, żeby późniejsze przeniesienie modułu nie wywracało typów.

---

## Phase 1: Makieta i zasady

### Overview

Użytkowniczka ocenia wygląd czterech poziomów i cennik, zanim powstanie kod. Po akceptacji zasady trafiają do dokumentów.

### Changes Required:

#### 1. Makieta

**File**: `context/changes/shop-card/makieta.mts`, `makieta-poziom-*.png`, `makieta.pdf`

**Intent**: Cztery poziomy w skali 1:1 do wydruku, czarne i w kolorze, z gotowych komponentów repo (`PictureInField`, `MoneyPile`, `CharacterInstruction`), sposobem z `context/changes/new-cards-mockups/mockup.mts`. Dodatkowo po jednym poziomie w euro, dolarach i funtach.

**Contract**: Układ jak w wartościach startowych: rysunek, metka z ceną, kropka, wolny środek, kropka, ramka z kupką. Polecenie: „Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi.” Margines co najmniej 10 mm. Karty spełniają reguły 1–7.

#### 2. Cennik do przejrzenia

**File**: `context/changes/shop-card/towary.mts`, `cennik.png`

**Intent**: Arkusz pokazuje każdy towar: rysunek w kolorze, cień i przedziały cen w czterech walutach. Użytkowniczka skreśla rzeczy, poprawia ceny i wskazuje cienie, których nie da się rozpoznać.

**Contract**: Po każdej poprawce `uklad-check.mts` potwierdza, że wszystkie poziomy da się ułożyć w każdej walucie.

#### 3. Zasady w dokumentach

**File**: `context/foundation/prd.md`, `context/foundation/prd-index.md`, `context/domain/glossary/karty.md`, `context/domain/glossary/obiekty-i-symbole.md`, `context/foundation/roadmap.md`, `context/changes/shop-card/change.md`

**Intent**: Po akceptacji makiety zapisać regułę w PRD, a decyzje i ich daty w `change.md`.

**Contract**: Dwie US (generowanie; poziom, waluta i kolory) i dwa FR z następnymi wolnymi numerami, dziś US-57, US-58, FR-070, FR-071 (sprawdzić, czy S-81 ich nie zajęła). Sekcja Business Logic „Karta „Sklepik”” z tabelą poziomów, regułami 1–7 i polskim poleceniem. Wiersze w tabelach „Profil i zapamiętane ustawienia”, „Umiejętności kart” i poleceń postaci. Non-Goals i „Po MVP” przestają wykluczać ceny; grosze, reszta i „Ułóż dokładnie tę kwotę” zostają. Nowe Open Question o próbie z dzieckiem. Glosariusz: „Sklepik”, „towar”, „cena”, „metka”. W roadmapie pytania z „Unknowns” S-82 rozstrzygnięte.

### Success Criteria:

#### Automated Verification:

- Skrypt makiety kończy się bez błędu i zapisuje cztery poziomy
- `uklad-check.mts` układa każdy poziom w każdej walucie, a jedyne ceny bez kupki to 39 i 49 $
- Typy i format: `npx astro check`, `npx prettier --check` na zmienionych plikach

#### Manual Verification:

- Użytkowniczka drukuje makietę w skali 1:1 i akceptuje cztery poziomy, rozmiar pieniędzy i polecenie
- Użytkowniczka akceptuje listę towarów, ceny w czterech walutach i czytelność cieni
- Użytkowniczka akceptuje brzmienie zasad w PRD

**Implementation Note**: Po tej fazie zatrzymaj się na akceptację makiety i cennika. Bez niej nie zaczynaj fazy 2.

---

## Ustalenia z fazy 1

Zaakceptowane przez użytkowniczkę 2026-12-30. Tam, gdzie różnią się od opisu faz 2–4, obowiązują one.

- **Towary**: 81 rodzajów z `towary.mts` (nie 48), z cenami z tej listy. Zostają wymieszane, bez wyboru sklepu.
- **Rysunki**: 58 jest narysowanych tylko dla „Sklepiku”, reszta pochodzi z `src/lib/drawings/catalog.ts`. `node scripts/shadows-cutout.mjs context/changes/shop-card/arkusze sklepik` zapisuje obrazki do `public/drawings/`, a maski do `src/lib/shop/pictures.data.ts`. Wzór połączenia obu źródeł: `rysunki.mts`. Pozostałe karty się nie zmieniają.
- **Rodziny**: nowe rysunki mają rodziny z `towary.mts` (np. `pieczywo`, `slodycze`, `zabawki`, `buty`), więc test „rysunek należy do swojej rodziny” dotyczy tylko rysunków z katalogu.
- **Poza zakresem cen**: hulajnoga i kurtka są w złotych droższe niż 50, więc na kartach w złotych ich nie ma. Test nie wymaga, żeby każdy towar pojawiał się w każdej walucie.
- **Cena na metce**: zapis zależny od języka strony, jak w fazie 3 („$5” po angielsku, „5 $” po polsku).
- **Miejsce na kreskę** (zmiana z 2026-12-31, po podglądzie z fazy 2): kropki dzieli 32,5 mm, a nie 24 mm jak na makiecie; rysunek ma najwyżej 38 mm, a towar i metka stoją bliżej lewej krawędzi. Obowiązują wartości z `src/lib/shop/sheet.ts`.

## Phase 2: Logika karty

### Overview

Towary, poziomy, reguły, generator i układ A4 z testami, bez strony i bez wpisu w katalogu.

### Changes Required:

#### 1. Towary

**File**: `src/lib/shop/goods.ts`, `src/lib/shop/goods.test.ts`

**Intent**: Zaakceptowany cennik jako dane produktu.

**Contract**: `Good { id, familyId, pictureIds, prices: Record<MoneyCurrencyId, readonly [number, number]>, small }`. `id` to nazwa rodzaju po polsku bez znaków diakrytycznych, niewidoczna dla rodzica. Test: każdy rysunek istnieje i należy do swojej rodziny, przedziały są rosnące i dodatnie, na każdym poziomie i w każdej walucie da się ułożyć kartę.

#### 2. Poziomy i stałe druku

**File**: `src/lib/shop/levels.ts`, `src/lib/shop/sheet.ts`

**Intent**: Wartości z makiety w jednym miejscu.

**Contract**: `SHOP_LEVELS`, `shopLevelById`, domyślny `poziom1`; `SHOP_SHEET` w milimetrach. Nominały poziomu w walucie to część wspólna z `PIECES`.

#### 3. Karta, reguły, generator, silnik

**File**: `src/lib/shop/card.ts`, `src/lib/shop/generate.ts`, `src/lib/shop/engine.ts`

**Intent**: Generator układa kartę, a reguły sprawdzają ją niezależnie od niego.

**Contract**: `shopCardProblems(card, level)` z osobnym kodem dla każdej z reguł 1–7, `shopCardKey`, `answerOf`. `generateShopCard(random, previousKey, level, currency)` z limitem prób i nową kartą różną od poprzedniej. `shopSpec` i `shopEngine` według `src/lib/money/engine.ts`: `contentKey` to waluta i poziom, bez kolorów; `knownBad` co najmniej: dwie kupki tej samej wartości, kupka w swoim rzędzie, cena poza przedziałem towaru, dwa towary z jednej rodziny. `ShopSettings` powstaje już tu w `src/lib/shop/`, a do `card-settings.ts` trafia w fazie 3.

#### 4. Układ A4

**File**: `src/lib/shop/layout.ts`, `package.json`

**Intent**: Milimetry każdego elementu i pewność, że nic nie przecina marginesu ani ramki.

**Contract**: `layoutShopSheet(card, instructionBoxHeight)` zwraca pola rysunku, metki, kropek i ramki oraz skalę pieniędzy; rzuca błąd przy przekroczeniu marginesu 10 mm. `pileFits(pile, currency, level)` używane przez generator i reguły. Nowe pliki testów dopisane do skryptu `test`.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe: `npm test`
- Lint, zależności i typy: `npm run lint`, `npm run depcruise`, `npx astro check`
- Karta w każdej walucie i na każdym poziomie powstaje w mniej niż 5 s czasu CPU, bez wyczerpania prób na 500 ziarnach

#### Manual Verification:

- Podgląd kart z prawdziwego generatora wygląda jak zaakceptowana makieta
- `/10x-impl-review` przed PR fazy

---

## Phase 3: Strona, katalog, profil i języki

### Overview

Karta staje się dostępna dla rodzica: strona, ustawienia, miniatury, teksty w sześciu językach i testy przeglądarkowe.

### Changes Required:

#### 1. Ustawienia i rejestry

**File**: `src/lib/card-settings.ts`, `src/lib/cards.ts`, `src/lib/card-engines.ts`, `src/lib/card-levels.ts`, `src/lib/card-summary.ts`, `.dependency-cruiser.cjs` (i testy tych modułów)

**Intent**: Karta w katalogu i trzy ustawienia w profilu oraz ostatnich parametrach.

**Contract**: `sklepik` z domyślnym `poziom1`, bez kolorów i bez zapisanej waluty; warunek waluty domyślnej obejmuje obie karty z pieniędzmi. Waluta „Sklepiku” jest niezależna od waluty „Kto ma więcej”. Nieznane wartości wracają do domyślnych. Wpis katalogu: `href: "/shop"`, `skills: ["czas-pieniadze", "liczby"]`, bez `onScreen`, w kolejności polskich tytułów. `INVENTORY`: treść to poziom i waluta, dekoracja to kolory. Podsumowanie profilu: poziom, waluta i „kolory”, gdy włączone. Do reguły `cards-only-through-engines` dopisać `shop`.

#### 2. Strona i arkusz

**File**: `src/pages/shop.astro`, `src/components/ShopGenerator.tsx`, `src/components/ShopSheet.tsx`

**Intent**: Strona na `CardPage` i `useCardPage` z paskiem Postać · Poziom · Waluta · Kolory, według `MoneyGenerator.tsx`.

**Contract**: Poziom i waluta: `remember` i `applySettings`; kolory: tylko `remember`. Towar jest w kolorze przy włączonych kolorach, a bez nich to czarny cień; pieniądze jak w `MoneyPile`. Cena na metce zapisana w sposób języka strony kluczami `money.value.*` i `money.list.*` („3 zł”, „€3”, „3 €”), przez wspólną funkcję wyniesioną z `src/lib/money/levels.ts`. Obrazki kolorowe ładują się z wyprzedzeniem, żeby Drukuj na nie nie czekał. Bez hexów i bez własnego `@page`.

#### 3. Teksty

**File**: `src/i18n/messages/<język>/` (`catalog`, `pages`, `levels`, `sheet`), `src/lib/sheet/card-instructions.ts`, `src/lib/plain-instruction-cards.test.ts`

**Intent**: Karta w sześciu językach rejestru. Teksty poza polskim są startowe; angielskie są na produkcji, więc użytkowniczka czyta je przed PR.

**Contract**: opisy poziomów po polsku: „ceny do 5, jeszcze bez dodawania”, „ceny do 10”, „ceny do 20”, „ceny do 50”. `TWO_LINES` według wyniku testu.

| Język | Tytuł              | Polecenie                                                        |
| ----- | ------------------ | ---------------------------------------------------------------- |
| pl    | Sklepik            | Ile zapłacisz? Połącz cenę z potrzebnymi pieniędzmi.             |
| en    | Little Shop        | How much do you pay? Match each price to the right money.        |
| de    | Kaufladen          | Wie viel bezahlst du? Verbinde den Preis mit dem passenden Geld. |
| es    | La tiendecita      | ¿Cuánto pagas? Une cada precio con el dinero que necesitas.      |
| pt    | A lojinha          | Quanto pagas? Liga cada preço ao dinheiro certo.                 |
| fr    | La petite boutique | Combien paies-tu ? Relie chaque prix à l’argent qu’il faut.      |

#### 4. Miniatury i testy przeglądarkowe

**File**: `scripts/build-thumbnails.mjs`, `public/thumbnails/<język>/sklepik.svg`, `src/lib/cards.test.ts`, `src/lib/sheet/print-contract.test.ts`, `tests/e2e/shop.spec.ts` i istniejące specy

**Intent**: Miniatura z prawdziwego generatora (Poziom 1, bez kolorów, stałe ziarno, waluta domyślna języka) i pokrycie drogi rodzica.

**Contract**: Istniejące specy, które wyliczają karty, dostają „Sklepik”; liczby w `profile-summary.spec.ts` rosną o jeden. Nowy `shop.spec.ts`: generowanie na czterech poziomach; poziom i waluta układają nową kartę, a kolory zostawiają te same towary, ceny i kolejność; waluta domyślna po polsku i po angielsku; zapamiętanie po odświeżeniu; na telefonie Generuj i Drukuj się nie zasłaniają.

### Success Criteria:

#### Automated Verification:

- Testy jednostkowe: `npm test`
- Lint, zależności, typy i build: `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build`
- E2E na czterech projektach Chromium z własnym portem: `E2E_PORT=4399 npx playwright test --project=chromium --project=phone-360 --project=pixel-7 --project=tablet-768`
- Smoke na zbudowanym podglądzie: `BASE_URL=http://localhost:4399 npm run smoke`

#### Manual Verification:

- Użytkowniczka sprawdza cztery poziomy, cztery waluty, kolory i podgląd wydruku (jedna strona A4), z postacią i z „Brak”
- Miniatura, podsumowanie profilu i opis w „Jak to działa” są poprawne
- Teksty angielskie zaakceptowane; de, es, pt i fr sprawdzone wzrokowo na karcie (układ, łamanie)
- `/10x-impl-review` przed PR fazy

---

## Phase 4: Wydruk próbny

### Overview

Karta ze stagingu na papierze i z dzieckiem.

### Changes Required:

#### 1. Poprawki wartości (tylko jeśli wydruk ich wymaga)

**File**: `src/lib/shop/levels.ts`, `src/lib/shop/sheet.ts`, `src/lib/shop/goods.ts`, `context/foundation/prd.md`, `context/foundation/roadmap.md`

**Intent**: Ceny, liczba sztuk, rozmiary i towary po próbie; zamknięcie Open Question i S-82.

**Contract**: Zmiana wartości trafia razem do kodu, testów i tabeli w PRD.

### Success Criteria:

#### Automated Verification:

- Testy i build po poprawkach: `npm test`, `npm run build`

#### Manual Verification:

- Wydruk ze stagingu w skali 1:1, w czerni i w kolorze, jest czytelny i mieści się na jednej stronie
- Dziecko, które zna cyfry, ale nie dodaje, rozwiązuje Poziom 1; użytkowniczka zapisuje, czy moneta 5 zł nie jest dla niego „jedną sztuką”
- Użytkowniczka potwierdza, że pojazdy i dinozaury czyta się jako zabawki, a towary da się rozpoznać po cieniu
- Wynik próby zapisany w `change.md`, a S-82 zamknięte w roadmapie

---

## Testing Strategy

### Unit Tests:

- Każda z reguł 1–7 ma kartę, która ją łamie, i dostaje właściwy kod.
- Na wielu ziarnach, dla 4 poziomów i 4 walut: karta jest poprawna, ceny są różne i mieszczą się w przedziałach.
- Poziom 1: w każdej kupce są same jedynki albo jedna sztuka; w dolarach zawsze jest banknot 5 $.
- Graniczne ceny poziomu (1 i 5, 2 i 10, 8 i 20, 15 i 50) mogą się pojawić; 39 i 49 $ nigdy.
- Układ: najwyższa i najszersza dozwolona kupka mieści się w ramce, nic nie przecina marginesu 10 mm.
- Zapisane ustawienia: brak waluty daje domyślną języka, wybrana waluta zostaje po zmianie języka.

### Integration Tests:

- `shop.spec.ts`: droga rodzica od katalogu do wydruku, zapamiętanie i przełączniki.
- Istniejące specy wyliczające karty przechodzą z nową kartą.

### Manual Testing Steps:

1. Wydrukować makietę i rozwiązać każdy poziom ołówkiem.
2. Na stagingu przejść cztery poziomy w złotych i po jednym w pozostałych walutach.
3. Dać dziecku Poziom 1, potem Poziom 2, bez podpowiadania.

## Performance Considerations

Porównywanie cieni jest najdroższym krokiem. Wyniki dla par rysunków trzeba zapamiętywać, jak robi `pictureShadowDifference`; budżet to 5 s CPU na kartę.

## Migration Notes

Nowy klucz `sklepik` w ustawieniach jest opcjonalny, więc starsze profile wczytują się bez zmian. Przy wydaniu na produkcję trzeba dopisać kartę do listy w formularzach opinii Google (lista kart jest tam ręczna).

## References

- Framing: `context/changes/shop-card/frame.md`
- Cennik i sprawdzenie układu: `context/changes/shop-card/towary.mts`, `uklad-check.mts`
- Szkice: `context/changes/new-cards-mockups/sklepik-latwy.png`, `sklepik-trudny.png`
- Wzory: `src/lib/shadows/card.ts`, `src/lib/shadows/layout.ts`, `src/components/MoneyGenerator.tsx`, `src/components/CountDrawing.tsx`, `context/changes/count-card/plan.md`
- Issue: drpc1/printo-kids#819

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Makieta i zasady

#### Automated

- [x] 1.1 Skrypt makiety kończy się bez błędu i zapisuje cztery poziomy — f135c0bd
- [x] 1.2 `uklad-check.mts` układa każdy poziom w każdej walucie, a jedyne ceny bez kupki to 39 i 49 $ — f135c0bd
- [x] 1.3 Typy i format: `npx astro check`, `npx prettier --check` na zmienionych plikach — f135c0bd

#### Manual

- [x] 1.4 Użytkowniczka drukuje makietę w skali 1:1 i akceptuje cztery poziomy, rozmiar pieniędzy i polecenie — f135c0bd
- [x] 1.5 Użytkowniczka akceptuje listę towarów, ceny w czterech walutach i czytelność cieni — f135c0bd
- [x] 1.6 Użytkowniczka akceptuje brzmienie zasad w PRD — f135c0bd

### Phase 2: Logika karty

#### Automated

- [x] 2.1 Testy jednostkowe: `npm test` — 9e4e63f5
- [x] 2.2 Lint, zależności i typy: `npm run lint`, `npm run depcruise`, `npx astro check` — 9e4e63f5
- [x] 2.3 Karta w każdej walucie i na każdym poziomie powstaje w mniej niż 5 s czasu CPU, bez wyczerpania prób na 500 ziarnach — 9e4e63f5

#### Manual

- [x] 2.4 Podgląd kart z prawdziwego generatora wygląda jak zaakceptowana makieta — bbe9d7f3
- [x] 2.5 `/10x-impl-review` przed PR fazy — bbe9d7f3

### Phase 3: Strona, katalog, profil i języki

#### Automated

- [x] 3.1 Testy jednostkowe: `npm test` — 36ecf4e9
- [x] 3.2 Lint, zależności, typy i build: `npm run lint`, `npm run depcruise`, `npx astro check`, `npm run build` — 36ecf4e9
- [x] 3.3 E2E na czterech projektach Chromium z własnym portem: `E2E_PORT=4399 npx playwright test --project=chromium --project=phone-360 --project=pixel-7 --project=tablet-768` — 36ecf4e9
- [x] 3.4 Smoke na zbudowanym podglądzie: `BASE_URL=http://localhost:4399 npm run smoke` — 36ecf4e9

#### Manual

- [x] 3.5 Użytkowniczka sprawdza cztery poziomy, cztery waluty, kolory i podgląd wydruku (jedna strona A4), z postacią i z „Brak” — 0d0bbe45
- [x] 3.6 Miniatura, podsumowanie profilu i opis w „Jak to działa” są poprawne — 0d0bbe45
- [x] 3.7 Teksty angielskie zaakceptowane; de, es, pt i fr sprawdzone wzrokowo na karcie (układ, łamanie) — 0d0bbe45
- [x] 3.8 `/10x-impl-review` przed PR fazy — 0d0bbe45

### Phase 4: Wydruk próbny

#### Automated

- [ ] 4.1 Testy i build po poprawkach: `npm test`, `npm run build`

#### Manual

- [ ] 4.2 Wydruk ze stagingu w skali 1:1, w czerni i w kolorze, jest czytelny i mieści się na jednej stronie
- [ ] 4.3 Dziecko, które zna cyfry, ale nie dodaje, rozwiązuje Poziom 1; użytkowniczka zapisuje, czy moneta 5 zł nie jest dla niego „jedną sztuką”
- [ ] 4.4 Użytkowniczka potwierdza, że pojazdy i dinozaury czyta się jako zabawki, a towary da się rozpoznać po cieniu
- [ ] 4.5 Wynik próby zapisany w `change.md`, a S-82 zamknięte w roadmapie
