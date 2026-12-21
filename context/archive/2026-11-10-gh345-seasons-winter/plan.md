# Pory roku na kartach i postaciach: mechanizm i zima — plan wdrożenia

## Overview

Karty z katalogu szablonów (symetria, nonogram, dyktando graficzne, „Skopiuj rysunek na kratce”) dostają kategorię bieżącej pory roku na pasku „Kategoria”, zaraz po „Wszystkie”, a lista postaci dostaje postacie pór roku widoczne tylko w swojej porze. Pierwszy krok: mechanizm i zima, gotowe przed 1 grudnia 2026. Wiosnę, lato i jesień dokładamy później tym samym mechanizmem, po jednej przed jej startem; wydarzenia (Święta, Walentynki, Halloween) są poza tym planem. Źródło: [GitHub #345](https://github.com/drpc1/printo-kids/issues/345), ustalenia z 2026-11-09.

## Current State Analysis

Szczegóły i anchory: `context/changes/gh345-seasons-winter/research.md`.

- Kategorie to statyczna lista: `OBJECT_CATEGORIES` (6 wpisów) i `OBJECT_CATEGORY_CHOICES` („Wszystkie” + 6 posortowanych po polsku) — `src/lib/symmetry/template-format.ts:6-15`, `src/lib/symmetry/templates.ts:45-62`. Ta sama lista jest zbiorem dozwolonym przy odczycie zapisanej kategorii (`src/lib/card-settings.ts:198-199`), więc obecność wpisu zależnego od daty oznaczałaby, że pierwszy zapis poza sezonem przepisze go na „Wszystkie” (każdy zapis serializuje dane już sparsowane: `last-used.ts:38-64`, `child-profiles.ts:80-98`).
- Nic w `src/` nie czyta daty ani parametrów adresu. Przeglądarka nie wie, czy to staging (tylko serwer czyta `ENVIRONMENT`); strony montują wyspy bez propsów, a `src/lib/sheet/print-contract.test.ts:159-374` przypina tę formę.
- Obiekt szablonu musi mieć `categories.length > 0` (`symmetry/templates.test.ts:38`), kształt dyktanda tak samo (`dictation/shapes.test.ts:26,174`). Żaden szablon nie ma dziś więcej niż jednej kategorii.
- Walidacja karty „Skopiuj rysunek” szuka szablonu na liście „wszystkie” poziomu (`copy-drawing/card.ts:55`); bufor katalogu dyktanda ma klucz `${level.id}:${category}` bez pory roku (`dictation/generate.ts:94`).
- Postacie: `CHARACTER_CHOICES` = „Brak” + 11 wierszy (`sheet/character.ts:3-52`); profil z postacią spoza `ALLOWED_CHARACTER_IDS` jest odrzucany przy odczycie i usuwany z pamięci przy najbliższym zapisie (`child-profiles.ts:292-295`). Lista jest renderowana w jednym miejscu (`ProfileCorner.tsx:599-707`). Obrazki to PNG 1024 px; zmniejszenie do WebP 512 px to osobne issue #343.
- „Który nie pasuje” ma własne 25 ikon w 5 kategoriach i nie importuje `symmetry/` (`odd-one-out/icons.ts:7-17`) — ta zmiana go nie dotyka.

## Desired End State

- Od 1 grudnia do końca lutego na pasku symetrii, nonogramu, dyktanda i „Skopiuj rysunek” jest kategoria „Zima” zaraz po „Wszystkie”; poza tym okresem jej nie ma. Generuj w „Zima” daje na każdym poziomie inny obiekt albo wariant niż poprzednia karta.
- Zimą „Wszystkie” zawiera też obiekty wyłącznie zimowe (bałwan, czapka z pomponem, trzeci obiekt wskazany makietą; sanki, łyżwa, rękawiczka w dyktandzie); poza zimą ich nie ma nigdzie. Choinka i pingwin zostają przez cały rok w „Przyroda” i „Zwierzęta” z etykietą zimy.
- Profil i ostatnie parametry zapisują kategorię pory roku identyfikatorem `pora-roku`; poza sezonem pasek pokazuje „Wszystkie”, a zapis zostaje nietknięty, dopóki rodzic sam nie wybierze innej kategorii.
- Mechanizm postaci pór roku działa (postać w swojej porze w liście, wybrana zostaje po końcu pory); Bałwan, Pingwin i Miś polarny wchodzą, gdy dojdą grafiki.
- Na stagingu i lokalnie porę roku wymusza `?pora=zima`; na produkcji parametr nie działa.
- PRD, słownik domeny i „Jak to działa” opisują pory roku; `npm test`, `npx astro check`, e2e zielone; wydruk próbny nowych obiektów.

### Key Discoveries:

- Zbiór dozwolonych identyfikatorów kategorii (odczyt) musi być osobny od listy wyświetlanej (pasek) — `card-settings.ts:198-199`, `CategoryChoice.tsx:22`.
- Katalog (pełny) i oferta (zależna od pory) to dwie rzeczy: walidacja kart i odczyt profili potrzebują pełnego katalogu, data zawęża tylko to, co się losuje i pokazuje.
- Progi „dość wariantów” już istnieją jako testy: ≥ 4 obiekty na rozmiar (`symmetry/templates.test.ts:47-55`), ≥ 2 warianty nonogramu i ≥ 2 obrysy dyktanda na kategorię (`object-categories.test.ts:116,142`), ≥ 2 różne karty „Skopiuj rysunek” (`copy-drawing/generate.test.ts:22-31`).
- Precedensy GH 115/118/124/198: makieta z bramką akceptacji przed kodem, mechanizm testowany osobno od rysunków, na końcu PRD i wydruk próbny.

## What We're NOT Doing

- Wiosny, lata, jesieni i wydarzeń (Święta, Walentynki, Halloween, dni świata). Tabela kalendarza w PRD zawiera cztery pory, ale tylko zima ma włączone karty; pozostałe mają pustą listę i nie pokazują kategorii.
- Pomysłu „co nie pasuje do zimy” w „Który nie pasuje”.
- Zmiany formatu zapisu profilu poza nowym dozwolonym identyfikatorem `pora-roku` (bez migracji).
- Zmiany obrazków istniejących postaci i skryptu WebP — to #343; tu tylko dopuszczamy oba formaty w nowych wierszach.
- Grafik postaci pór roku (przygotowuje właścicielka); plan tylko przygotowuje na nie miejsce.
- Wymuszania pory roku na produkcji i jakiegokolwiek wysyłania daty czy pory roku poza urządzenie.
- Zmiany liczby ani wyglądu istniejących obiektów poza dodaniem etykiety zimy do choinki i pingwina.

## Implementation Approach

1. **Nazwy i zasady przed kodem** (AGENTS.md: domain language): PRD i słownik w pierwszej fazie.
2. **Makieta przed rysunkami**: bałwan, czapka z pomponem i igloo albo rękawiczki na sznurku w połowach 4×12, 6×15, 9×24 oraz sanki, łyżwa, rękawiczka dla dyktanda; użytkowniczka zatwierdza, zanim powstanie kod szablonów.
3. **Mechanizm bez treści**: moduł pór roku, rozstrzyganie kategorii i opcjonalna pora w ustawieniach silników, z zimą jeszcze wyłączoną — pasek zostaje bez zmian, a testy sprawdzają mechanizm z wstrzykniętą tabelą.
4. **Treść i włączenie zimy kartą po karcie**: zima jest włączana na karcie dopiero w fazie, która dostarcza dla niej dość obiektów; włączenie to jeden wpis w tabeli, pilnowany testem progów.
5. **Postacie niezależnie**: mechanizm listy według pory i zachowania wybranej postaci osobno od grafik, żeby obiekty i mechanizm mogły wejść bez nich.

Decyzje projektowe (z issue i badania):

| Zagadnienie                    | Wybór                                                                                                                                                                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pora roku                      | etykieta obiektu (`seasons`), nie osobny katalog; obiekt bez zwykłej kategorii jest „wyłącznie sezonowy”                                                                                                                          |
| Identyfikator w zapisie        | `pora-roku`, zawsze w zbiorze dozwolonym przy odczycie; nazwa pory tylko w etykiecie                                                                                                                                              |
| Kto liczy „dziś”               | `currentSeason()` w przeglądarce (data urządzenia, miesiące pełne); serwer jej nie zna (`client:only`)                                                                                                                            |
| Jak silnik zna porę            | opcjonalne pole `season` w ustawieniach przekazywanych silnikom czterech kart; stan zapisu nie zawiera go nigdy, a `useCardSettings` dokłada je tylko do zwracanych ustawień; brak pola = zakres `none` (bez obiektów sezonowych) |
| Kiedy karta pokazuje kategorię | wpis w tabeli `SEASON_CATEGORY_CARDS` (pora → karty), pilnowany testem progów; nie liczy się w czasie działania                                                                                                                   |
| Wymuszenie pory                | `?pora=<id>` na hoście innym niż produkcyjny, zapamiętane w `sessionStorage`; `?pora=auto` czyści                                                                                                                                 |
| „Wszystkie” zimą               | zawiera obiekty wyłącznie zimowe (do potwierdzenia, patrz Założenia)                                                                                                                                                              |
| Postać po końcu pory           | zostaje wybrana, drukuje się, stoi w liście jako bieżący wybór; nowo wybrać jej nie można                                                                                                                                         |

## Założenia do potwierdzenia przez użytkowniczkę

Plan przyjmuje poniższe wartości domyślne (każda ma rekomendację); zmiana którejkolwiek zmienia tylko wskazaną fazę.

1. „Wszystkie” zimą zawiera obiekty wyłącznie zimowe (Faza 4).
2. Bałwan, czapka, trzeci obiekt oraz sanki, łyżwa, rękawiczka nie mają zwykłej kategorii, więc poza zimą ich nie ma (Fazy 4–5). Alternatywa: przypisać im zwykłą kategorię (np. sanki do „Kosmos i maszyny”), wtedy są cały rok.
3. „Dość wariantów” dla zimy na każdym poziomie: ≥ 4 obiekty na rozmiar szablonu, ≥ 8 różnych obrysów dyktanda, ≥ 16 poprawnych wariantów nonogramu i ≥ 4 różne karty „Skopiuj rysunek” na poziom — czyli najsłabsza zwykła kategoria dziś (Open Questions 11). Karta, która progu nie osiąga, nie dostaje wpisu w tabeli i nie pokazuje zimy (Fazy 4–5).
4. Lista postaci na pasku poza sezonem pokazuje tylko postać aktualnie wybraną na pasku; ulubiona profilu jest widoczna w oknie profilu (Faza 7). Alternatywa: pokazywać też ulubioną i ostatnio użytą w liście paska.
5. Wymuszenie pory (`?pora=`) działa na każdym hoście poza produkcyjnym (staging, localhost, e2e) i jest zapamiętane na kartę przeglądarki (Faza 3).
6. Trzeci obiekt zimowy (igloo albo rękawiczki na sznurku) wybiera makieta; jeśli żaden nie jest czytelny w połowie 4×12, zima ma cztery obiekty (choinka, pingwin, bałwan, czapka) i próg ≥ 4 jest spełniony bez niego (Faza 2).
7. Postacie pór roku wchodzą w #343 WebP 512 px, jeśli #343 jest już scalone; inaczej jako PNG, bez blokowania obiektów (Faza 8).

## Critical Implementation Details

- **Zbiór dozwolonych vs lista wyświetlana.** Odczyt kategorii (`fieldValue`) sprawdza statyczny `OBJECT_CATEGORY_IDS` z `pora-roku` przez cały rok; lista paska (`categoryChoicesFor`) jest zależna od pory i karty. `OBJECT_CATEGORY_CHOICES` zostaje bez zmian (Wszystkie + 6), żeby istniejące testy i przypięte etykiety nie drgnęły. Test: zapis z `pora-roku` + zmiana innego ustawienia + odczyt poza sezonem nadal daje `pora-roku` w magazynie.
- **Pora nigdy nie trafia do magazynu.** `cardSettingsOf`, `withCardSettings` i `normalizeCard` zachowują dodatkowe klucze (tylko odczyt `parseCard` je pomija), a zapisy (`writeLastUsedCards`, `updateProfiles`, `profileToCreate`) nie parsują danych przed zapisem — dodatkowy klucz w stanie hooka trafiłby do `localStorage`. Dlatego hook trzyma stan w kształcie zapisywanym (bez `season`), a zwraca `{ ...stan, season }` przez czystą funkcję `withSeason` z `src/lib`, także z `remember`, z `switchTo` (argument `onSwitch`, który strony przekazują do `applySettings`) i dla `newProfileCards` (to ostatnie bez `season`). Test: czysta funkcja w `node --test`, a surowy JSON w e2e (`card-settings.spec.ts:134-140` ma czytnik `stored()`), bo `src/hooks` nie ma infrastruktury testów.
- **Domyślny zakres w funkcjach bibliotecznych to `none` (fail-closed).** Brak `season` w ustawieniach lub parametrze znaczy „żadnej pory”: obiekty wyłącznie sezonowe są wykluczone, `pora-roku` rozstrzyga się do `wszystkie`. Pominięcie pory (np. po przełączeniu profilu) co najwyżej nie pokaże zimy, zamiast pokazywać bałwana w lipcu. Pełny katalog (`any`) trzeba podać jawnie: dla walidacji `copy-drawing/card.ts:55` i dla testów, które przechodzą po całym katalogu (`symmetry/templates.test.ts`, `dictation/shapes.test.ts`, testy nonogramu); `scripts/build-thumbnails.mjs` (4 miejsca) zostaje na `none`, więc ziarna miniatur nie przesuwają się o nowe szablony. Zależna od daty jest tylko warstwa strony (`currentSeason()` w hooku).
- **Postać pory roku zostaje w `CHARACTER_CHOICES` i `ALLOWED_CHARACTER_IDS` cały rok**; filtruje się tylko wyświetlaną listę. Inaczej odczyt odrzuci profil z taką ulubioną i najbliższy zapis usunie go.
- **Skrypty makiety nie wchodzą do `src/`**; zostają w folderze zmiany (jak GH 124).
- **Nowy plik testu trzeba dopisać do skryptu `test` w `package.json`** (`src/lib/test-script.test.ts:12-37` to wymusza).

## Faza 1: PRD i słownik domeny

### Overview

Nazwy i zasady pór roku w dokumentach, zanim powstanie kod. Tylko `context/`; CI pomija joby `ci`, `smoke` i `e2e` (zmiana tylko w `context/`).

### Changes Required:

#### 1. PRD — nowe wymagania i kalendarz

**File**: `context/foundation/prd.md`

**Intent**: Dodać wymagania pór roku i tabelę kalendarza oraz poprawić zdania, które zakładają stałe jedenaście postaci i alfabetyczną kolejność kategorii. Przed edycją zrobić `git fetch` i rebase na `main`: równolegle zmieniają PRD inne karty (S-36, S-37), więc numery US/FR sprawdzić ponownie.

**Contract**:

- Nowe US-31 „Rodzic widzi kategorię bieżącej pory roku” (pasek symetrii, nonogramu, dyktanda i „Skopiuj rysunek”; poza sezonem zapis wczytuje się jako „Wszystkie”, bez błędu; karta pokazuje kategorię tylko z dość wariantów na każdym poziomie) i US-32 „Postacie pór roku” (widoczne w swojej porze; wybrana zostaje po końcu pory); nowe FR-041 i FR-042 w sekcji „Katalog postaci i telefon” albo nowej „Pory roku”.
- Business Logic: nowa sekcja „Pory roku” z tabelą kalendarza (zima 1.12–koniec lutego, wiosna od 1.03, lato od 1.06, jesień od 1.09; data z urządzenia; zawsze dokładnie jedna pora), regułami (etykieta obiektu, obiekt wyłącznie sezonowy, katalog vs oferta, zasada minimum, `?pora=` poza produkcją) i listą zimy (bałwan, czapka, trzeci obiekt, sanki, łyżwa, rękawiczka; choinka i pingwin z etykietą).
- Poprawki: Success Criteria („katalogu jedenastu dostarczonych postaci”), US-03 i FR-012 („jedenaście” + postacie pór roku), akapit o postaciach w Business Logic, US-19 (kategorie zwykłe + etykieta pory), US-20 (Wszystkie, potem kategoria pory roku, potem alfabetycznie), zdanie „Sezonowa kategoria … czekają” w „Katalog szablonów obiektów”, tabela „Profil i zapamiętane ustawienia” (kategoria może być `pora-roku`), Po MVP (wydarzenia na tym samym mechanizmie; „co nie pasuje do zimy”), Open Questions 3 (prawa do postaci pór roku) i nowe pytanie o progi „dość wariantów”.

#### 2. Słownik domeny

**File**: `context/domain/glossary.md`

**Intent**: Dodać terminy z nazwą w kodzie i jak ich nie nazywać: pora roku (`SeasonId`), kategoria pory roku (id `pora-roku`), obiekt wyłącznie sezonowy, postać pory roku, katalog i oferta; poprawić „katalog 11” w wierszu postaci.

**Contract**: wiersze w istniejących tabelach „Obiekty” i „Postać i profil”, w istniejącym formacie (termin / znaczenie / nazwa w kodzie / jak nie nazywać).

### Success Criteria:

#### Automated Verification:

- Formatowanie dokumentów przechodzi: `npx prettier --check context/foundation/prd.md context/domain/glossary.md`
- PRD ma US-31, US-32, FR-041, FR-042 i sekcję „Pory roku”: `grep -c "US-31\|US-32\|FR-041\|FR-042\|### Pory roku" context/foundation/prd.md`
- W PRD nie zostało zdanie „katalogu jedenastu” bez pór roku: `grep -n "jedenastu dostarczonych postaci" context/foundation/prd.md` zwraca pusto

#### Manual Verification:

- Użytkowniczka czyta nowe US-31, US-32, tabelę kalendarza i listę zimy i potwierdza założenia 1–3 z planu

**Implementation Note**: Faza tylko dokumentowa; po niej pauza na potwierdzenie założeń.

---

## Faza 2: Makieta zimowych obiektów i kształtów

### Overview

Rysunki nowych obiektów i kształtów w folderze zmiany oraz podgląd pełnych sylwetek; bramka akceptacji przed kodem szablonów. Bez zmian w `src/`.

### Changes Required:

#### 1. Rysunki makiety

**File**: `context/changes/gh345-seasons-winter/mockup-drawings.json`

**Intent**: Lewa połowa każdego nowego obiektu szablonu w trzech rozmiarach (bałwan, czapka z pomponem, igloo albo rękawiczki na sznurku — makieta rozstrzyga, które lepiej wychodzi, albo oba do wyboru) z częściami losowanymi (np. guziki i nos bałwana, wzór i pompon czapki) oraz całe sylwetki kształtów dyktanda (sanki, łyżwa, rękawiczka) na poziomach, na których są czytelne. Format i styl: `context/archive/2026-10-30-gh124-more-symetric-shapes/mockup-drawings.json` i `…gh115-non-symetric-shapes/mockup-drawings.json`.

**Contract**: szablony — oś w ostatniej kolumnie, połowa 4×12 / 6×15 / 9×24, ≥ 3 kratki na osi w 4×12, kolory tylko `r g y b o s k n`, co najmniej dwie części z ≥ 2 wariantami, brak styku rogiem w co najmniej jednym zestawie wariantów. Igloo jest szerokie i niskie (wyjątek jak chmurka `objects/ksztalty.ts`); rękawiczki muszą być połączone (sznurek), inaczej obrys dyktanda się rozpada. Kształty dyktanda — jedna zamknięta linia, bez rozłączeń i styku rogiem (reguły `outlineProblems`).

#### 2. Sprawdzenie reguł i podgląd

**File**: `context/changes/gh345-seasons-winter/check-mockup.mts`, `render-preview.mts`, `preview.html` (lub SVG/PNG na rozmiar)

**Intent**: Skrypt sprawdza makietę regułami z `src/lib` (obrys dyktanda, symetria, jedno rozwiązanie nonogramu na przykładowych wariantach) i wypisuje liczbę błędów oraz liczbę wariantów/obrysów na rozmiar; drugi rysuje pełną sylwetkę (połowa + odbicie) w kolorach i w czerni, żeby ocena była na kształcie, nie na stringach. Wzorzec: `…gh124-more-symetric-shapes/check-mockup.mts`, `render-preview.mts`.

**Contract**: pliki w folderze zmiany, poza `src/`; wynik pomiaru (liczby wariantów) zapisany w `mockup-measure.txt` jako wejście do progów Faz 4–5.

### Success Criteria:

#### Automated Verification:

- Makieta jest poprawnym JSON: `node -e "JSON.parse(require('fs').readFileSync('context/changes/gh345-seasons-winter/mockup-drawings.json','utf8'))"`
- Skrypt sprawdzający wypisuje 0 błędów reguł dla każdego rysunku: `node --experimental-strip-types context/changes/gh345-seasons-winter/check-mockup.mts`
- Pomiar wariantów zapisany w `mockup-measure.txt`, zgodny z progami z założenia 3 albo z wyraźną uwagą, której karcie zimy brakuje wariantów

#### Manual Verification:

- Użytkowniczka zatwierdza podgląd: bałwan, czapka i wybrany trzeci obiekt są rozpoznawalne w 4×12, a sanki, łyżwa i rękawiczka w dyktandzie
- Użytkowniczka wskazuje rysunki do poprawy i rozstrzyga igloo kontra rękawiczki

**Implementation Note**: Po fazie wstrzymaj się na zatwierdzenie makiety, zanim zaczniesz Fazę 4.

---

## Faza 3: Mechanizm pór roku (zima jeszcze wyłączona)

### Overview

Moduł pór roku, rozstrzyganie kategorii, opcjonalna pora w silnikach, dynamiczna lista kategorii i zachowanie zapisu. Żadnej karty nie włączamy na zimę, więc pasek i losowanie zostają bez zmian dla rodzica; mechanizm jest testowany z wstrzykniętą tabelą.

### Changes Required:

#### 1. Moduł pór roku

**File**: `src/lib/seasons.ts` (nowy)

**Intent**: Czysta logika: pory roku z etykietą i miesiącami, `seasonOf(date)`, tabela `SEASON_CATEGORY_CARDS` (pora → karty z kategorią pory roku; wszystkie puste do Faz 4–5) i funkcje wyboru kategorii.

**Contract**: `SeasonId = "zima" | "wiosna" | "lato" | "jesien"`; `SEASONS` z `label` i miesiącami (zima 12, 1, 2; wiosna 3–5; lato 6–8; jesień 9–11); `ObjectCardId = "symetria" | "nonogram" | "dyktando" | "kopiuj"` (literały, bez importu z `card-settings.ts`, żeby nie tworzyć cyklu); `SeasonScope = SeasonId | "none" | "any"`; `seasonCategoryOffered(cardId, season, table = SEASON_CATEGORY_CARDS)`. Brak odwołań do React i do `window`.

#### 2. Pora „dziś” i wymuszenie

**File**: `src/lib/current-season.ts` (nowy), `src/lib/analytics.ts`

**Intent**: Warstwa przeglądarkowa: `currentSeason(now = new Date())` bierze porę z `seasonOf`, ale na hoście innym niż produkcyjny honoruje `?pora=<id>` zapamiętane w `sessionStorage` (`?pora=auto` czyści; wartość nieznana jest ignorowana). Logika wyboru jest czystą funkcją (adres, host, storage, data), a odczyt `window` cienkim opakowaniem. Dostęp do `window.sessionStorage` (sam odczyt właściwości może rzucić `SecurityError`, jak w `CardCatalog.astro:40-47`) i `getItem`/`setItem` są w `try/catch`; przy błędzie pora wynika z daty. To pierwsze użycie `sessionStorage` w kodzie produkcyjnym. Stała hosta produkcyjnego jest wspólna z `analytics.ts`.

**Contract**: `PRODUCTION_HOSTNAME` eksportowane z `analytics.ts` (bez zmiany zachowania `webAnalyticsBeacon`); `seasonFromEnvironment({ search, hostname, storage, now }): SeasonId`; `currentSeason(): SeasonId`.

#### 3. Identyfikatory i wybory kategorii

**File**: `src/lib/symmetry/template-format.ts`, `src/lib/symmetry/templates.ts`

**Intent**: Dodać etykietę pory do szablonu i rozstrzyganie kategorii, nie ruszając `OBJECT_CATEGORIES` ani `OBJECT_CATEGORY_CHOICES`.

**Contract**: `SymmetryTemplate.seasons?: readonly SeasonId[]`; `ObjectCategoryChoiceId = "wszystkie" | "pora-roku" | ObjectCategoryId`; `OBJECT_CATEGORY_IDS` (statyczny, z `pora-roku`); `categoryChoicesFor(cardId, season?)` → „Wszystkie”, wpis pory (id `pora-roku`, etykieta z `SEASONS`) tylko gdy `seasonCategoryOffered`, potem zwykłe alfabetycznie; `resolveCategory(category, cardId, season?)` → `{ category, scope }` (`pora-roku` poza ofertą → `wszystkie`; brak `season` → `scope: "none"`); `categoryChoicesFor` bez `season` nie ma wpisu pory; `categoryLabelFor(category, cardId, season?)`; `symmetryTemplatesFor(levelId, category, scope = "none")`: oferta szablonu = ma zwykłą kategorię albo `seasons` zawiera `scope` (dla `any` wszystko; dla `none` tylko zwykłe); `pora-roku` = szablony z `seasons` zawierającym `scope` (dla `any` z dowolną etykietą, dla `none` pusto). Ten sam kształt `scope` przyjmują `dictationShapesFor` (`dictation/shapes.ts:404-413`), `generateNonogramCard`/`nonogramVariants` (`nonogram/generate.ts:44,112`), `generateCopyDrawingCard` (`copy-drawing/generate.ts:21`); bufor `catalogFor` w `dictation/generate.ts:94` dostaje `scope` w kluczu. `copy-drawing/card.ts:55` podaje jawnie `any`.

#### 4. Ustawienia i silniki

**File**: `src/lib/card-settings.ts`, `src/lib/symmetry/engine.ts` (także kontrola wyczerpania w `:83`), `src/lib/nonogram/engine.ts`, `src/lib/dictation/engine.ts` (także `dictationVariantCount` w `:81`), `src/lib/copy-drawing/engine.ts`

**Intent**: Odczyt akceptuje `pora-roku` zawsze; silniki rozstrzygają kategorię przez `resolveCategory` i przekazują `scope` do generatora; `contentKey` dopisuje `@<scope>` tylko gdy `scope` jest porą roku (istniejące przypięte klucze się nie zmieniają).

**Contract**: `fieldValue` dla `category` sprawdza `OBJECT_CATEGORY_IDS`; `SymmetrySettings`, `NonogramSettings`, `DictationSettings`, `CopyDrawingSettings` dostają opcjonalne `season?: SeasonId` (kontekst środowiska; odczyt `parseCard` go pomija, ale zapis go nie usunie, dlatego patrz Critical Implementation Details); `withSeason(settings, season)` w `src/lib/seasons.ts`; `CardExhausted` bez zmian.

#### 5. Hook i interfejs

**File**: `src/hooks/useCardSettings.ts`, `src/components/CategoryChoice.tsx`, `SymmetryGenerator.tsx`, `NonogramGenerator.tsx`, `DictationGenerator.tsx`, `CopyDrawingGenerator.tsx`, `src/lib/card-summary.ts`, `src/lib/catalog-badges.ts` (i wywołanie w `CardCatalog.astro:40-47`), `src/components/ProfileCorner.tsx`, testy `card-summary.test.ts` i `catalog-badges.test.ts`

**Intent**: Hook odczytuje `currentSeason()` raz na wizytę i trzyma stan bez `season`; ustawienia zwracane stronom (stan początkowy, wynik `remember`, argument `onSwitch`) niosą `season` przez `withSeason`, więc strony nie wymagają zmian (siedemnaście miejsc w czterech stronach czyta je z hooka), a `persist` i `newProfileCards` dostają kształt bez `season`. `CategoryChoice` dostaje listę wyborów jako prop (z `categoryChoicesFor`), a etykieta w `failureReason` i podsumowanie profilu używają `categoryLabelFor`. Poza sezonem etykieta zapisanego `pora-roku` to „Wszystkie”.

**Contract**: `CategoryChoice` przyjmuje `choices`; `cardSummaries(profile, season?)` (używane też przez `catalog-badges.ts`); żadna ścieżka zapisu nie dostaje klucza `season`.

### Success Criteria:

#### Automated Verification:

- Nowe testy modułu i wymuszenia pory: `node --experimental-strip-types --test src/lib/seasons.test.ts src/lib/current-season.test.ts`
- Tabela pór: każdy miesiąc 1–12 daje dokładnie jedną porę; 30.11 jesień, 1.12 zima, 28/29.02 zima, 1.03 wiosna
- Wymuszenie: `?pora=zima` działa na `localhost` i hoście stagingu, nie działa na `PRODUCTION_HOSTNAME`; `?pora=auto` czyści; nieznana wartość jest ignorowana; zablokowany lub rzucający `sessionStorage` nie psuje strony, pora wynika z daty
- Zapis zachowany: `pora-roku` w profilu i ostatnich parametrach wczytuje się, po zapisie innego ustawienia nadal jest w magazynie, a `withSeason` nie zmienia kształtu zapisywanego (klucza `season` w JSON nie ma — surowy JSON sprawdza e2e w Fazie 6)
- Rozstrzyganie: przy wstrzykniętej tabeli (zima → symetria) lista paska to Wszystkie, Zima, potem zwykłe; poza zimą lub dla karty spoza tabeli bez Zimy; `pora-roku` poza ofertą rozstrzyga się do `wszystkie`
- Istniejące testy kategorii bez zmian: `npm test`
- Typy i lint: `npx astro check` oraz `npm run lint` oraz `npm run depcruise`

#### Manual Verification:

- Strona symetrii, nonogramu, dyktanda i „Skopiuj rysunek” wyglądają i działają jak przed zmianą (pasek: Wszystkie + 6 kategorii, Generuj, zmiana kategorii)

**Implementation Note**: Po automatach pauza na ręczne sprawdzenie; `/10x-impl-review` przed PR fazy.

---

## Faza 4: Obiekty zimy w szablonach i zima na symetrii, nonogramie i „Skopiuj rysunek”

### Overview

Etykieta zimy dla choinki i pingwina, nowe obiekty z zatwierdzonej makiety i włączenie zimy na trzech kartach, które mają dość wariantów.

### Changes Required:

#### 1. Etykiety i test

**File**: `src/lib/symmetry/objects/przyroda.ts` (choinka), `src/lib/symmetry/objects/zwierzeta.ts` (pingwin), `src/lib/symmetry/templates.test.ts`

**Intent**: Dopisać `seasons: ["zima"]` do trzech rozmiarów choinki i pingwina; poluzować asercję „obiekt ma kategorię” do „ma zwykłą kategorię albo porę roku” i sprawdzać zgodność `seasons` między rozmiarami, jak `categories`. Testy, które przechodzą po całym katalogu (`templates.test.ts`, testy nonogramu i `copy-drawing/card.test.ts`), podają jawnie zakres `any`, bo domyślny `none` pomija obiekty sezonowe i nie pokryłby zimowych.

**Contract**: bez zmiany rysunków ani `categories` istniejących obiektów.

#### 2. Nowe obiekty zimowe

**File**: `src/lib/symmetry/objects/zima.ts` (nowy), `src/lib/symmetry/templates.ts`

**Intent**: Bałwan, czapka z pomponem i trzeci obiekt z makiety w trzech rozmiarach, `categories: []`, `seasons: ["zima"]`, z częściami i kolorami zatwierdzonymi w Fazie 2; eksport `ZIMA: SymmetryObjectSizes` dopisany do `CATALOG` po `KSZTALTY`. `byOrder` bez zmian (rakieta, robot, truskawka pierwsze).

**Contract**: spełnia reguły karty symetrii (dotyka osi, ≥ 3 kratki na osi w 4×12, szerokość 4 / 6 / ≤ 9) i istniejące testy generatora (`symmetry/generate.test.ts:257-335`, `templates.test.ts:92-117`).

#### 3. Włączenie zimy i testy progów

**File**: `src/lib/seasons.ts`, `src/lib/object-categories.test.ts`, `src/lib/card-engines.test.ts`

**Intent**: Wpis zimy w `SEASON_CATEGORY_CARDS` dla każdej z kart `symetria`, `nonogram`, `kopiuj`, która przechodzi progi z założenia 3 (dyktando w Fazie 5). Test progów iteruje po tabeli: dla każdej pory i karty na każdym poziomie sprawdza oferowane obiekty, warianty i 40 losowań bez powtórzenia klucza, z jawną porą. Test przypiętej listy etykiet (`object-categories.test.ts:52-64`) pozostaje dla `OBJECT_CATEGORY_CHOICES`; nowa asercja dla `categoryChoicesFor("symetria", "zima")` = Wszystkie, Zima, potem zwykłe.

**Contract**: zima poza tabelą dla karty, której pomiar z Fazy 2 nie przeszedł progów; wtedy plan zapisuje to w Progress jako uwagę, bez zmiany tytułów kroków.

### Success Criteria:

#### Automated Verification:

- Testy szablonów i kategorii: `node --experimental-strip-types --test src/lib/symmetry/templates.test.ts src/lib/symmetry/generate.test.ts src/lib/object-categories.test.ts`
- Zima ma ≥ 4 obiekty w każdym rozmiarze i 40 losowań bez powtórzeń na każdym poziomie symetrii
- Nonogram w zimie: ≥ 16 poprawnych wariantów z jednym rozwiązaniem na każdym rozmiarze; „Skopiuj rysunek” ≥ 4 różne karty na poziom
- Zakres `none` i pora inna niż zima: bałwan i czapka nie występują w „Wszystkie”, a choinka i pingwin tak; zakres `any` zwraca wszystkie obiekty, a testy pełnego katalogu go używają
- Pełny zestaw: `npm test` oraz `npx astro check` oraz `npm run lint`

#### Manual Verification:

- Podgląd symetrii z `?pora=zima` na trzech poziomach: bałwan, czapka i trzeci obiekt rozpoznawalne, mieszczą się z marginesem 10 mm
- Nonogram zimowy (łatwy, średni, trudny) czytelny, bez zgadywania

**Implementation Note**: Po fazie pauza na potwierdzenie, że rysunki odpowiadają makiecie; `/10x-impl-review` przed PR.

---

## Faza 5: Kształty zimy w dyktandzie i zima na dyktandzie

### Overview

Pole `seasons` dla kształtów dyktanda, nowe kształty (sanki, łyżwa, rękawiczka) i włączenie zimy na dyktandzie.

### Changes Required:

#### 1. Pole pory i nowe kształty

**File**: `src/lib/dictation/shapes.ts`, `src/lib/dictation/shapes.test.ts`

**Intent**: Kształt dostaje opcjonalne `seasons`; asercja „ma kategorię” staje się „ma zwykłą kategorię albo porę” (`shapes.test.ts:26,174`). Sanki, łyżwa i rękawiczka (`categories: []`, `seasons: ["zima"]`) z rysunków zatwierdzonych w Fazie 2, tylko na poziomach, na których są czytelne; wariantem jest odbicie w poziomie jak dla pozostałych kształtów.

**Contract**: te same reguły obrysu co dziś (`outlineProblems`: jedna zamknięta linia, bez styku rogiem, dziury wypełnione); `dictationShapesFor(level, category, scope)` filtruje jak szablony.

#### 2. Włączenie zimy na dyktandzie

**File**: `src/lib/seasons.ts`, `src/lib/object-categories.test.ts`

**Intent**: Wpis zimy dla `dyktando`, gdy zimowy katalog (szablony zimy + kształty) daje na każdym poziomie ≥ 8 różnych obrysów; test progów obejmuje dyktando.

**Contract**: bufor `catalogFor` ma `scope` w kluczu (Faza 3), więc zima i „any” nie dzielą wpisu.

### Success Criteria:

#### Automated Verification:

- Testy dyktanda: `node --experimental-strip-types --test src/lib/dictation/shapes.test.ts src/lib/dictation/generate.test.ts src/lib/dictation/outline.test.ts src/lib/object-categories.test.ts`
- Zima w dyktandzie: ≥ 8 różnych obrysów na każdym poziomie i 40 losowań bez powtórzeń
- Każdy nowy kształt przechodzi `outlineProblems` bez błędów na swoich poziomach
- Pełny zestaw: `npm test` oraz `npx astro check` oraz `npm run lint`

#### Manual Verification:

- Dyktando zimowe na trzech poziomach: lista poleceń i kratka mieszczą się na A4 z marginesem 10 mm, obrysy są czytelne

**Implementation Note**: `/10x-impl-review` przed PR.

---

## Faza 6: „Jak to działa”, e2e i opis wymuszania na stagingu

### Overview

Zdanie dla rodzica, testy przeglądarkowe całej ścieżki i zapis dla zespołu, jak wymusić porę.

### Changes Required:

#### 1. Strona „Jak to działa”

**File**: `src/pages/how-it-works.astro`, `tests/e2e/how-it-works.spec.ts`

**Intent**: Jedno zdanie o porach roku (kategoria pory roku zimą, zapamiętanie, postacie pór roku) — nowa sekcja w tablicy `sections` albo zdanie w „Poziomy”/„Postać na karcie”; test e2e sprawdza nagłówki i frazy (`how-it-works.spec.ts:46-53`).

**Contract**: bez nowych tytułów kart; opisy rodzajów w `cards.ts` bez zmian.

#### 2. Testy przeglądarkowe

**File**: `tests/e2e/seasons.spec.ts` (nowy)

**Intent**: Scenariusze na symetrii i nonogramie: `?pora=zima` → „Zima” drugi wpis w oknie kategorii, wybór i Generuj trzy razy daje różne karty; `?pora=lato` → brak „Zima”; profil zasiany z `pora-roku` wczytuje się jako „Wszystkie” poza sezonem i po zmianie poziomu nadal ma `pora-roku` w `localStorage`; zegar `page.clock.setFixedTime` dla 5 grudnia i 5 marca potwierdza ścieżkę bez parametru; surowy JSON w `localStorage` (czytnik `stored()` z `card-settings.spec.ts:134-140`) po zmianie ustawienia i po utworzeniu profilu na tej stronie nie ma klucza `season`; po przełączeniu profilu poza sezonem „Wszystkie” nie zwraca obiektów zimowych (przez Generuj wiele razy na poziomie łatwym nie pojawia się bałwan ani czapka). Na telefonie (360 px) pasek z „Zima” nie nakłada Generuj i Drukuj.

**Contract**: `playwright.config.ts` bez zmian; nowy plik w `tests/e2e/`.

#### 3. Dokumentacja wymuszenia

**File**: `AGENTS.md`

**Intent**: Dwa zdania w „Branches and releases” lub „Tests and CI”: jak wymusić porę na stagingu i lokalnie (`?pora=zima`, `?pora=auto`, nie działa na produkcji) i jak podstawić datę w testach (jawna `scope` w testach bibliotek, `page.clock` w e2e).

**Contract**: bez zmiany reguł obowiązujących.

### Success Criteria:

#### Automated Verification:

- Nowy test e2e na wolnym porcie: `E2E_PORT=4399 npx playwright test tests/e2e/seasons.spec.ts --project=chromium --project=phone-360`
- Strona „Jak to działa”: `E2E_PORT=4399 npx playwright test tests/e2e/how-it-works.spec.ts --project=chromium`
- Pełny e2e na Chromium: `E2E_PORT=4399 npx playwright test --project=chromium --project=phone-360 --project=pixel-7 --project=tablet-768`
- `npm test` oraz `npx astro check` oraz `npm run lint` oraz `npm run depcruise`

#### Manual Verification:

- Na stagingu po scaleniu `https://…/symmetry?pora=zima` pokazuje „Zima”, a bez parametru poza grudniem–lutym jej nie ma

**Implementation Note**: Manual check możliwy dopiero po wdrożeniu na staging.

---

## Faza 7: Postacie pór roku — mechanizm

### Overview

Lista postaci filtrowana porą i zachowanie już wybranej postaci, bez żadnej nowej grafiki. Wiersze postaci dochodzą w Fazie 8.

### Changes Required:

#### 1. Katalog i lista

**File**: `src/lib/sheet/character.ts`, `src/components/ProfileCorner.tsx`

**Intent**: Wiersz katalogu dostaje opcjonalne `season`; nowa czysta funkcja zwraca postacie oferowane danej porze plus wskazaną już wybraną. `CharacterChoiceRows` używa jej zamiast gołego `CHARACTER_CHOICES.map` (`ProfileCorner.tsx:643`), z `selected` jako wybraną. `ALLOWED_CHARACTER_IDS` i odczyt zostają bez zmian (postać nie znika z dozwolonych).

**Contract**: `charactersOffered(season, keep, rows = CHARACTER_CHOICES)`; „Brak” i wiersze bez `season` zawsze; wiersz z `season` tylko gdy pasuje albo jest `keep`. Źródłem pory w komponencie jest `currentSeason()`.

#### 2. Testy

**File**: `src/lib/sheet/character.test.ts`

**Intent**: Testy na syntetycznych wierszach (bez prawdziwej grafiki): w porze jest, poza porą nie ma, a wybrana zostaje; profil z postacią pory roku wczytuje się poza porą (nie jest odrzucany i nie ginie przy zapisie); test pinujący listę jedenastu postaci zostaje dla bieżącego katalogu.

**Contract**: bez nowych plików obrazków.

### Success Criteria:

#### Automated Verification:

- Testy postaci i profilu: `node --experimental-strip-types --test src/lib/sheet/character.test.ts src/lib/child-profiles.test.ts src/lib/last-used.test.ts`
- Postać pory roku poza porą: nie ma w liście, gdy nie jest wybrana; jest, gdy jest wybrana; profil z nią przechodzi odczyt i zapis
- `npm test` oraz `npx astro check` oraz `npm run lint`

#### Manual Verification:

- Lista postaci w oknie profilu i na pasku wygląda tak jak przed zmianą (jedenaście postaci + „Brak”)

**Implementation Note**: `/10x-impl-review` przed PR.

---

## Faza 8: Postacie zimy: Bałwan, Pingwin, Miś polarny

### Overview

Wiersze trzech postaci z grafik dostarczonych przez właścicielkę. Faza czeka na grafiki i nie blokuje Faz 3–7 ani wdrożenia obiektów przed 1 grudnia.

### Changes Required:

#### 1. Grafiki i wiersze

**File**: `public/characters/balwan.webp`, `pingwin.webp`, `mis-polarny.webp` (lub PNG, zależnie od #343), `src/lib/sheet/character.ts`

**Intent**: Dodać pliki w rozmiarze zgodnym z #343 (WebP 512 px, ≤ ~25 KB) i trzy wiersze `season: "zima"` z zmierzonymi marginesami `contentLeft` / `contentRight`. Etykiety: „Bałwan”, „Pingwin”, „Miś polarny”.

**Contract**: wiersze po istniejących postaciach w kolejności katalogu; `ALLOWED_CHARACTER_IDS` rośnie o trzy; pozostałe testy postaci (pliki istnieją, marginesy > 0, dymek mieści każdą postać `speech.test.ts:50-94`) przechodzą bez zmian. Prawa do postaci: Open Questions 3.

### Success Criteria:

#### Automated Verification:

- Testy postaci i dymka: `node --experimental-strip-types --test src/lib/sheet/character.test.ts src/lib/sheet/speech.test.ts`
- Każda nowa postać ma plik w `public/characters/`, marginesy > 0 i mieści się w każdym dymku
- E2E postaci na Chromium: `E2E_PORT=4399 npx playwright test tests/e2e/character-speaks.spec.ts tests/e2e/favorite-character.spec.ts --project=chromium`
- `npm test` oraz `npx astro check` oraz `npm run lint`

#### Manual Verification:

- Zimą (`?pora=zima`) Bałwan, Pingwin i Miś polarny są na liście postaci; wybrane stoją przy poleceniu na kartach i przy starcie labiryntu
- Poza zimą nie ma ich w liście, ale profil z ulubioną zimową postacią nadal ją drukuje
- Wydruk próbny: postać ostra na zwykłej drukarce, także z Safari na iOS i Firefoxa

**Implementation Note**: Faza zaczyna się dopiero, gdy grafiki są w repo albo wskazane; kolejność względem #343 według założenia 7.

---

## Faza 9: Domknięcie — liczby w PRD i wydruk próbny

### Overview

Liczby z implementacji w PRD i wydruk próbny nowych obiektów zgodnie z lekcją o iOS.

### Changes Required:

#### 1. Liczby w dokumentach

**File**: `context/foundation/prd.md`, `context/domain/glossary.md`

**Intent**: Zaktualizować Open Questions 11 o liczby zimy (obiekty na rozmiar, warianty nonogramu, obrysy dyktanda, karty „Skopiuj rysunek”), tabelę katalogu (✓ przy obiektach zimy), liczbę obiektów w katalogu, i potwierdzone założenia; zdjąć „Założenia do potwierdzenia” rozstrzygnięte przez użytkowniczkę.

**Contract**: zdania z datą decyzji i „GitHub 345”, w stylu GH 124/198.

#### 2. Wydruk próbny

**File**: brak (czynność ręczna), wynik w `context/changes/gh345-seasons-winter/reviews/`

**Intent**: Wydruk bałwana, czapki, trzeciego obiektu i sanek/łyżwy/rękawiczki w dyktandzie i nonogramie, na papierze, z pomiarem w Safari, Chrome iOS i Brave iOS osobno (`context/foundation/lessons.md`), oraz szerokość 360 px.

**Contract**: notatka z wynikiem w folderze `reviews/`.

### Success Criteria:

#### Automated Verification:

- Formatowanie PRD: `npx prettier --check context/foundation/prd.md context/domain/glossary.md`
- Pełny zestaw przed scaleniem: `npm test` oraz `npx astro check` oraz `npm run lint` oraz `npm run build`

#### Manual Verification:

- Wydruk próbny nowych obiektów jest czytelny i mieści się na jednej stronie A4 z marginesem 10 mm w Safari, Chrome iOS i Brave iOS
- Użytkowniczka potwierdza listę zimy i wartości progów
- Wydanie przed 1 grudnia wg `.github/PULL_REQUEST_TEMPLATE/release.md`: staging przetestowany z `?pora=zima`, PR `main` → `prod` z tytułem „Wydanie RRRR-MM-DD” scalony merge commitem i oznaczony tagiem; ostatni PR fazy scalony do `main` najpóźniej w tygodniu poprzedzającym wydanie

**Implementation Note**: Po wydruku zamknąć Open Questions 11 dla zimy; kandydat do `/10x-lesson`: zbiór dozwolonych identyfikatorów zapisu musi być niezależny od oferty zależnej od daty.

---

## Testing Strategy

### Unit Tests:

- Moduł pór: miesiące i granice (30.11, 1.12, 28.02, 29.02, 1.03), jedna pora na datę, wymuszenie z adresu na hostach (localhost, staging, produkcja), `?pora=auto`, wartość nieznana.
- Rozstrzyganie kategorii: lista paska, `pora-roku` poza ofertą, etykieta, `scope` w kluczu `contentKey` tylko gdy ≠ `any`.
- Zapis: `pora-roku` przeżywa zapis innego ustawienia i odczyt poza sezonem; klucz `season` nigdy w magazynie.
- Katalog: zwykła kategoria albo pora, zgodność `seasons` między rozmiarami, oferta „Wszystkie” w zimie i poza nią, progi zimy na kartach z tabeli, walidacja „Skopiuj rysunek” na pełnym katalogu.
- Postacie: `charactersOffered` i przetrwanie profilu z postacią pory roku.

### Integration Tests:

- E2E `seasons.spec.ts` na Chromium i telefonie: pasek z „Zima”, losowanie, brak poza sezonem, zapis zachowany, `page.clock`.

### Manual Testing Steps:

1. Staging z `?pora=zima`: symetria, nonogram, dyktando, „Skopiuj rysunek” — kategoria „Zima” zaraz po „Wszystkie”, Generuj trzy razy daje różne karty.
2. Ten sam profil z kategorią „Zima” po `?pora=lato`: pasek „Wszystkie”, po zmianie poziomu i powrocie `?pora=zima` znowu „Zima”.
3. Wydruk próbny nowych obiektów (Faza 9).

## Performance Considerations

Wszystkie wybory pory są czystymi funkcjami na małych tablicach; `currentSeason()` czytane raz na wizytę. Katalog dyktanda jest buforowany po `level:category:scope`, więc pierwszy Generuj w zimie liczy jeden dodatkowy katalog (limit 5 s z PRD, sprawdzany istniejącymi testami czasu `card-engines.test.ts`). Sprawdzenie wszystkich wariantów trudnego nonogramu trwało 1,5–6,7 s (próg testu 15 s, OQ 11); dodatkowe obiekty zimy wydłużają je proporcjonalnie, więc test progów używa tego samego limitu.

## Migration Notes

Brak migracji danych. Jedyna zmiana formatu to nowa dozwolona wartość `pora-roku` pola `category`; starsza wersja aplikacji (np. karta przeglądarki otwarta przed wdrożeniem) odczyta ją jako „Wszystkie” bez błędu (`card-settings.ts:198-199`), ale jej następny zapis przepisze tę kategorię na „Wszystkie” (tak działa każdy zapis, patrz research), więc jednorazowo można stracić wybór „Zima”. Wycofanie: usunięcie wpisu zimy z `SEASON_CATEGORY_CARDS` wyłącza kategorię na karcie jedną zmianą, a obiekty wyłącznie sezonowe znikają same, bo przestają mieć aktywną porę. Postacie pór roku wchodzą do `ALLOWED_CHARACTER_IDS` dopiero w Fazie 8; wcześniej profil z taką postacią nie istnieje.

## References

- Related research: `context/changes/gh345-seasons-winter/research.md`
- Issue: [GitHub #345](https://github.com/drpc1/printo-kids/issues/345); powiązane: [#343](https://github.com/drpc1/printo-kids/issues/343) (WebP postaci)
- Precedensy: `context/archive/2026-10-30-gh124-more-symetric-shapes/plan.md`, `…gh115-non-symetric-shapes/plan.md`, `…gh118-car-bus/plan.md`, `…gh198-shape-category/plan.md`
- Kategorie: `src/lib/symmetry/templates.ts:45-62`, `src/lib/card-settings.ts:198-199`, `src/lib/object-categories.test.ts:52-171`
- Postacie: `src/lib/sheet/character.ts:3-116`, `src/components/ProfileCorner.tsx:599-707`, `src/lib/child-profiles.ts:292-295`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: PRD i słownik domeny

#### Automated

- [ ] 1.1 Formatowanie dokumentów przechodzi: `npx prettier --check context/foundation/prd.md context/domain/glossary.md`
- [ ] 1.2 PRD ma US-31, US-32, FR-041, FR-042 i sekcję „Pory roku”: `grep -c "US-31\|US-32\|FR-041\|FR-042\|### Pory roku" context/foundation/prd.md`
- [ ] 1.3 W PRD nie zostało zdanie „katalogu jedenastu” bez pór roku: `grep -n "jedenastu dostarczonych postaci" context/foundation/prd.md` zwraca pusto

#### Manual

- [ ] 1.4 Użytkowniczka czyta nowe US-31, US-32, tabelę kalendarza i listę zimy i potwierdza założenia 1–3 z planu

### Phase 2: Makieta zimowych obiektów i kształtów

#### Automated

- [ ] 2.1 Makieta jest poprawnym JSON: `node -e "JSON.parse(require('fs').readFileSync('context/changes/gh345-seasons-winter/mockup-drawings.json','utf8'))"`
- [ ] 2.2 Skrypt sprawdzający wypisuje 0 błędów reguł dla każdego rysunku: `node --experimental-strip-types context/changes/gh345-seasons-winter/check-mockup.mts`
- [ ] 2.3 Pomiar wariantów zapisany w `mockup-measure.txt`, zgodny z progami z założenia 3 albo z wyraźną uwagą, której karcie zimy brakuje wariantów

#### Manual

- [ ] 2.4 Użytkowniczka zatwierdza podgląd: bałwan, czapka i wybrany trzeci obiekt są rozpoznawalne w 4×12, a sanki, łyżwa i rękawiczka w dyktandzie
- [ ] 2.5 Użytkowniczka wskazuje rysunki do poprawy i rozstrzyga igloo kontra rękawiczki

### Phase 3: Mechanizm pór roku (zima jeszcze wyłączona)

#### Automated

- [ ] 3.1 Nowe testy modułu i wymuszenia pory: `node --experimental-strip-types --test src/lib/seasons.test.ts src/lib/current-season.test.ts`
- [ ] 3.2 Tabela pór: każdy miesiąc 1–12 daje dokładnie jedną porę; 30.11 jesień, 1.12 zima, 28/29.02 zima, 1.03 wiosna
- [ ] 3.3 Wymuszenie: `?pora=zima` działa na `localhost` i hoście stagingu, nie działa na `PRODUCTION_HOSTNAME`; `?pora=auto` czyści; nieznana wartość jest ignorowana; zablokowany lub rzucający `sessionStorage` nie psuje strony, pora wynika z daty
- [ ] 3.4 Zapis zachowany: `pora-roku` w profilu i ostatnich parametrach wczytuje się, po zapisie innego ustawienia nadal jest w magazynie, a `withSeason` nie zmienia kształtu zapisywanego (klucza `season` w JSON nie ma — surowy JSON sprawdza e2e w Fazie 6)
- [ ] 3.5 Rozstrzyganie: przy wstrzykniętej tabeli (zima → symetria) lista paska to Wszystkie, Zima, potem zwykłe; poza zimą lub dla karty spoza tabeli bez Zimy; `pora-roku` poza ofertą rozstrzyga się do `wszystkie`
- [ ] 3.6 Istniejące testy kategorii bez zmian: `npm test`
- [ ] 3.7 Typy i lint: `npx astro check` oraz `npm run lint` oraz `npm run depcruise`

#### Manual

- [ ] 3.8 Strona symetrii, nonogramu, dyktanda i „Skopiuj rysunek” wyglądają i działają jak przed zmianą (pasek: Wszystkie + 6 kategorii, Generuj, zmiana kategorii)

### Phase 4: Obiekty zimy w szablonach i zima na symetrii, nonogramie i „Skopiuj rysunek”

#### Automated

- [ ] 4.1 Testy szablonów i kategorii: `node --experimental-strip-types --test src/lib/symmetry/templates.test.ts src/lib/symmetry/generate.test.ts src/lib/object-categories.test.ts`
- [ ] 4.2 Zima ma ≥ 4 obiekty w każdym rozmiarze i 40 losowań bez powtórzeń na każdym poziomie symetrii
- [ ] 4.3 Nonogram w zimie: ≥ 16 poprawnych wariantów z jednym rozwiązaniem na każdym rozmiarze; „Skopiuj rysunek” ≥ 4 różne karty na poziom
- [ ] 4.4 Zakres `none` i pora inna niż zima: bałwan i czapka nie występują w „Wszystkie”, a choinka i pingwin tak; zakres `any` zwraca wszystkie obiekty, a testy pełnego katalogu go używają
- [ ] 4.5 Pełny zestaw: `npm test` oraz `npx astro check` oraz `npm run lint`

#### Manual

- [ ] 4.6 Podgląd symetrii z `?pora=zima` na trzech poziomach: bałwan, czapka i trzeci obiekt rozpoznawalne, mieszczą się z marginesem 10 mm
- [ ] 4.7 Nonogram zimowy (łatwy, średni, trudny) czytelny, bez zgadywania

### Phase 5: Kształty zimy w dyktandzie i zima na dyktandzie

#### Automated

- [ ] 5.1 Testy dyktanda: `node --experimental-strip-types --test src/lib/dictation/shapes.test.ts src/lib/dictation/generate.test.ts src/lib/dictation/outline.test.ts src/lib/object-categories.test.ts`
- [ ] 5.2 Zima w dyktandzie: ≥ 8 różnych obrysów na każdym poziomie i 40 losowań bez powtórzeń
- [ ] 5.3 Każdy nowy kształt przechodzi `outlineProblems` bez błędów na swoich poziomach
- [ ] 5.4 Pełny zestaw: `npm test` oraz `npx astro check` oraz `npm run lint`

#### Manual

- [ ] 5.5 Dyktando zimowe na trzech poziomach: lista poleceń i kratka mieszczą się na A4 z marginesem 10 mm, obrysy są czytelne

### Phase 6: „Jak to działa”, e2e i opis wymuszania na stagingu

#### Automated

- [ ] 6.1 Nowy test e2e na wolnym porcie: `E2E_PORT=4399 npx playwright test tests/e2e/seasons.spec.ts --project=chromium --project=phone-360`
- [ ] 6.2 Strona „Jak to działa”: `E2E_PORT=4399 npx playwright test tests/e2e/how-it-works.spec.ts --project=chromium`
- [ ] 6.3 Pełny e2e na Chromium: `E2E_PORT=4399 npx playwright test --project=chromium --project=phone-360 --project=pixel-7 --project=tablet-768`
- [ ] 6.4 `npm test` oraz `npx astro check` oraz `npm run lint` oraz `npm run depcruise`

#### Manual

- [ ] 6.5 Na stagingu po scaleniu `https://…/symmetry?pora=zima` pokazuje „Zima”, a bez parametru poza grudniem–lutym jej nie ma

### Phase 7: Postacie pór roku — mechanizm

#### Automated

- [ ] 7.1 Testy postaci i profilu: `node --experimental-strip-types --test src/lib/sheet/character.test.ts src/lib/child-profiles.test.ts src/lib/last-used.test.ts`
- [ ] 7.2 Postać pory roku poza porą: nie ma w liście, gdy nie jest wybrana; jest, gdy jest wybrana; profil z nią przechodzi odczyt i zapis
- [ ] 7.3 `npm test` oraz `npx astro check` oraz `npm run lint`

#### Manual

- [ ] 7.4 Lista postaci w oknie profilu i na pasku wygląda tak jak przed zmianą (jedenaście postaci + „Brak”)

### Phase 8: Postacie zimy: Bałwan, Pingwin, Miś polarny

#### Automated

- [ ] 8.1 Testy postaci i dymka: `node --experimental-strip-types --test src/lib/sheet/character.test.ts src/lib/sheet/speech.test.ts`
- [ ] 8.2 Każda nowa postać ma plik w `public/characters/`, marginesy > 0 i mieści się w każdym dymku
- [ ] 8.3 E2E postaci na Chromium: `E2E_PORT=4399 npx playwright test tests/e2e/character-speaks.spec.ts tests/e2e/favorite-character.spec.ts --project=chromium`
- [ ] 8.4 `npm test` oraz `npx astro check` oraz `npm run lint`

#### Manual

- [ ] 8.5 Zimą (`?pora=zima`) Bałwan, Pingwin i Miś polarny są na liście postaci; wybrane stoją przy poleceniu na kartach i przy starcie labiryntu
- [ ] 8.6 Poza zimą nie ma ich w liście, ale profil z ulubioną zimową postacią nadal ją drukuje
- [ ] 8.7 Wydruk próbny: postać ostra na zwykłej drukarce, także z Safari na iOS i Firefoxa

### Phase 9: Domknięcie — liczby w PRD i wydruk próbny

#### Automated

- [ ] 9.1 Formatowanie PRD: `npx prettier --check context/foundation/prd.md context/domain/glossary.md`
- [ ] 9.2 Pełny zestaw przed scaleniem: `npm test` oraz `npx astro check` oraz `npm run lint` oraz `npm run build`

#### Manual

- [ ] 9.3 Wydruk próbny nowych obiektów jest czytelny i mieści się na jednej stronie A4 z marginesem 10 mm w Safari, Chrome iOS i Brave iOS
- [ ] 9.4 Użytkowniczka potwierdza listę zimy i wartości progów
- [ ] 9.5 Wydanie przed 1 grudnia wg `.github/PULL_REQUEST_TEMPLATE/release.md`: staging przetestowany z `?pora=zima`, PR `main` → `prod` z tytułem „Wydanie RRRR-MM-DD” scalony merge commitem i oznaczony tagiem; ostatni PR fazy scalony do `main` najpóźniej w tygodniu poprzedzającym wydanie
