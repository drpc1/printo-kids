# Wersja angielska (S-72, GitHub 700) — plan wdrożenia

## Overview

Rodzic przełącza PrintoKids na angielski (en-GB) i widzi po angielsku cały interfejs, każdy z 16 rodzajów kart w druku A4 oraz widok gry z głośnikiem. Wszystkie teksty przechodzą do słownika F-04. Tłumaczenie robi Claude, a sprawdza je użytkowniczka. Angielski zostaje „w przygotowaniu” (404 na produkcji) do ostatniej fazy, która przełącza flagę. Polski działa i drukuje się jak dziś, z wyjątkiem poprawek druku, które użytkowniczka zatwierdzi w fazie 3.

Decyzje z rozmowy planistycznej 2026-12-21 są w tabeli brief'u (`plan-brief.md`). Decyzje F-04 obowiązują bez zmian (`context/changes/i18n-foundation/decisions.md`), z jedną poprawką z researchu: domyślna waluta zmienia się w `card-settings.ts`, a nie w silniku pieniędzy.

## Current State Analysis

Na podstawie `research.md` (commit 6b0457be):

- Mechanizm jest, słownik prawie pusty. `t()` z parametrami i formami mnogimi (`src/i18n/t.ts:16-19`, `message.ts`), test kompletności (`messages-check.ts`), `useLanguage()` dla wysp, `Astro.locals.language` dla stron. Słownik ma 6 kluczy (`messages/pl.ts:5-12`).
- Polski tekst jest w 144 z 323 plików `src` (bez testów). Na ekranie jest ok. 400 napisów w ok. 105 plikach, a do tego kilkadziesiąt napisów drukowanych.
- Tekst siedzi w danych domeny: poziomy, tryby i polecenia w `src/lib/<karta>/levels.ts` i `sheet.ts`, katalog w `cards.ts`, postacie w `sheet/character.ts`, waluty w `money/currencies.ts`. Żaden z przejrzanych modułów nie dostaje języka.
- Druk szacuje szerokość tekstu z liczby znaków: dymek `× 0,52` (`sheet/speech.ts:24,67`), polecenie bez postaci `× 0,5` (`plain-instruction.ts:20`). Dymek niczego nie sprawdza w trakcie działania, a polecenie bez postaci rzuca błąd. Czcionka dymka to `system-ui` (`SpeechBand.tsx:56`).
- Już dziś po polsku według tego szacunku wychodzą poza limit:
  - szlaczki Poziom 3: 175,5 mm przy limicie ≤ 158,9 mm;
  - labirynt liczbowy Poziom 1: 167,7 mm;
  - napis „Meta” na Poziomie 6 labiryntu: koniec ok. 203,7 mm, za marginesem (`maze/levels.ts:104`, `sheet/layout.ts:72-76`).
- Miniatury `public/thumbnails/*.svg` mają polskie polecenia wpisane przez `scripts/build-thumbnails.mjs`.
- GBP nie istnieje. Waluta potrzebuje id, `PIECES`, `SPECS`, przyrostka w `colors.ts:4` i PNG w `public/money/`, które dla EUR i USD wycina z makiet `scripts/money-cut-images.mjs`.
- Głośnik: 10 widoków gry ma `language: "pl"` obok polskiej stałej. Mock e2e rozpoznaje głośnik po polskiej nazwie (`speech-mock.ts:42,45`).
- Stan „w przygotowaniu” pinują `languages.test.ts`, `language-route.test.ts`, `language-switch.test.ts`, `language-head.test.ts`, `language.spec.ts:115`, `play-speaker.spec.ts:212-230` i `release.md:21,30`.

## Desired End State

- Na `/en/…` każdy widoczny tekst jest po angielsku: katalog, „How it works”, pasek, poziomy, profil, okna, komunikaty, widok gry i nazwy dostępne.
- Każdy rodzaj karty drukuje się po angielsku na jednej stronie A4 z marginesem 10 mm. Polecenia, ramki i podpisy mieszczą się w regułach zatwierdzonych w fazie 3.
- Katalog pokazuje angielskie miniatury, a kolejność kart, umiejętności i kategorii idzie za angielskim alfabetem.
- „Kto ma więcej” na `/en/` domyślnie liczy funty (£1, £2, £5, £10, £20, £50). Waluta zapisana w profilu albo w ostatnich parametrach wygrywa.
- Głośnik na `/en/` czyta angielskie zdanie angielskim głosem (najpierw en-GB). Bez angielskiego głosu przycisku nie ma.
- Test kompletności jest zielony, a każdy tekst aplikacji jest kluczem słownika. Testy dopasowania druku obejmują oba języki i wszystkie karty.
- Angielski działa na produkcji: przełącznik, `hreflang`, brak 404. Dokumenty opisują stan po S-72 bez historii.
- Sprawdzenie: `npm test`, `npx astro check`, `npm run lint`, `npm run build`, e2e (polskie i nowa warstwa angielska), smoke, próbne wydruki 16 kart po angielsku i przegląd użytkowniczki.

### Key Discoveries:

- `t()` wymaga parametrów zgodnych z polskim tekstem (`message.ts:21-29`), więc szablony z imieniem, poziomem i kategorią przechodzą bez ryzyka zgubienia parametru.
- `money/engine.ts:30-49` to `knownBad()`. Domyślna waluta to `DEFAULTS.pieniadze.currency` (`card-settings.ts:192`), a `contentKey` karty pieniędzy zawiera walutę (`money/engine.ts:69`).
- `card-settings.test.ts:174` oczekuje, że nieznane `"gbp"` zamieni się na „pln”. Po dodaniu GBP ta asercja się zmienia.
- `scripts/money-cut-images.mjs` wycina monety i banknoty z makiet JPG (białe naklejki, przerywana linia cięcia), więc GBP idzie tą samą drogą.
- `catalogBadges` woła `cardSummaries(DEFAULT_LANGUAGE, …)` (`catalog-badges.ts:35`), a skrypt katalogu nie zna języka.
- Pola paska, druku i mowy tej samej karty leżą w jednym obiekcie (`clock/levels.ts:108-128`, `coding/levels.ts:140-150`, `number-maze/levels.ts`).

## What We're NOT Doing

- Języków DE, ES, PT i FR (S-73–S-76).
- Dat świąt w UK. Okna postaci wydarzeń zostają polskie w obu językach, a nazwy się tłumaczą. Dla dat UK powstaje nowa pozycja roadmapy w fazie 7.
- Angielskiego US i papieru Letter.
- Nagranych poleceń (S-77).
- Zmiany id kart, poziomów, kategorii, postaci i walut. Zostają polskie, bo są w profilach i ostatnich parametrach.
- Zmiany reguły dymka albo polecenia z góry. Każdą zmianę układu druku wybiera użytkowniczka w fazie 3, przypadek po przypadku.
- Tłumaczenia przez osobę z zewnątrz. Tłumaczy Claude, sprawdza użytkowniczka.
- Kopii 77 polskich specyfikacji e2e po angielsku.
- Zmiany porównania imion profili przy duplikatach (`child-profiles.ts:54-55`). Sortowanie listy imion idzie już za językiem strony.
- Mapy strony i opisu `<meta name="description">`.

## Implementation Approach

**Klucze w danych, tekst przy renderze.**

- Moduły domeny trzymają id i klucz słownika zamiast polskiego napisu. Komponent albo strona woła `t(language, key)`.
- Funkcje, które składają zdanie, dostają `language` jako pierwszy argument. Dotyczy to `failureReason`, opisu poziomu waluty, opisu sudoku, `cardPageTitle`, `cardsInCatalogOrder`, `cardSummaries`, kolejności kategorii i miniatury karty.
- Silniki, `contentKey`, profile i zapis ustawień się nie zmieniają.

**Słownik z modułów obszarów.**

- `src/i18n/messages/pl.ts` i `en.ts` składają się z modułów obszarów: `messages/pl/catalog.ts`, `…/levels.ts`, `…/profile.ts`, `…/sheet.ts`, `…/play.ts` i ich odpowiedniki `en/`.
- Polski moduł jest źródłem typu, a test kompletności widzi złożony słownik.
- Przedrostek klucza mówi, gdzie tekst jest:
  - `sheet.<karta>.<pole>`: drukowane na kartce; głośnik może je czytać (np. `sheet.clock.mode.dorysuj.instruction`);
  - `speech.<karta>.<pole>`: tylko mówione, czyli zdania ekranowe (np. `speech.money.instruction`);
  - każdy inny przedrostek: tylko ekran (np. `clock.mode.dorysuj.label` na pasku).
- Faza 7 rozpoznaje po przedrostku, co się drukuje i co się mówi.

**Kolejność alfabetyczna.** `localeCompare(…, tag języka)` w miejscu sortowania, z tagiem z rejestru (`en-GB`).

**Fazy i e2e.** Każda faza ma własny PR do `main`, `/10x-impl-review` przed PR (pamięć użytkowniczki) i swój plik e2e na `/en/`. Polskie e2e muszą zostać zielone po każdej fazie.

## Critical Implementation Details

- **Polskie teksty bez zmian (poza fazą 3).** E2E szukają polskich nazw dostępnych, więc każdy przeniesiony polski tekst musi w `pl` mieć dokładnie dzisiejszą treść, także cudzysłowy „” i wielokropek. Zmiana polskiego zdania jest dozwolona tylko z decyzji fazy 3 i wtedy razem z testami, które je pinują.
- **Waluta domyślna a zapis.** Domyślna waluta zależy od języka strony tylko wtedy, gdy profil i ostatnie parametry nie mają waluty. `parseCard` uzupełnia dziś brakujące pole stałą (`card-settings.ts:273-281`). Język musi więc dojść do miejsca, które uzupełnia domyślną wartość (`defaultCardSettings` / `cardSettingsOf` dostają `language`), a nie do silnika. Zapisane „pln” zostaje „pln” na `/en/`.
- **Flaga na końcu.** `inProduction: true` dla `en` i odwrócenie testów stanu „w przygotowaniu” wchodzą dopiero w fazie 7. Wydanie `main` → `prod` w trakcie S-72 nie pokazuje angielskiego.

## Phase 1: Katalog, strony i „Jak to działa”

### Overview

Wszystko, co renderuje Astro na serwerze: strona główna z katalogiem, 16 stron kart (nagłówek, opis, `<title>`) i „How it works”. Kolejność kart i umiejętności według języka strony.

### Changes Required:

#### 1. Moduły słownika

**File**: `src/i18n/messages/pl.ts`, `src/i18n/messages/en.ts`, nowe `src/i18n/messages/pl/*.ts` i `en/*.ts`

**Intent**: Rozbić słownik na moduły obszarów, zanim urośnie do kilkuset kluczy. 6 dzisiejszych kluczy przechodzi do modułu `common`.

**Contract**: `pl` = złożenie modułów `as const satisfies Dictionary`. Typ `Messages` i `MessageKey` bez zmian dla wołających. `en` musi spełniać `Messages`. Test kompletności (`messages.test.ts`) dalej porównuje złożone słowniki.

#### 2. Katalog i karty

**File**: `src/lib/cards.ts`, `src/components/CardCatalog.astro`, `src/lib/catalog-badges.ts`

**Intent**:

- Tytuły, opisy, umiejętności, `ON_SCREEN_TAG` i `ON_SCREEN_SWITCH` przechodzą do słownika.
- Kolejność kart i chipów umiejętności idzie za alfabetem języka strony.
- Plakietki i nazwa dostępna miniatury (`${title}, ${badge}`) w skrypcie katalogu biorą język z `<html lang>`.

**Contract**:

- `CARD_KINDS[]` trzyma id i klucze zamiast `title` i `description`.
- `cardTitle(language, id)`, `cardPageTitle(language, id)`, `cardsInCatalogOrder(language)` (`localeCompare` z tagiem języka) i `cardSkillLabels(language, …)`.
- Chipy sortują się po przetłumaczonej etykiecie. Komentarz `cards.ts:1-5` o „Polish alphabetical” przechodzi na regułę języka strony.
- `catalogBadges(language, …)` zamiast `DEFAULT_LANGUAGE`.
- Wywołujący: `CardCatalog.astro:52`, `how-it-works.astro:9`, `card-summary.ts:45`.

#### 3. Strony kart i strona główna

**File**: `src/pages/*.astro` (16 stron kart, `index.astro`), `src/components/GeneratorShell.astro`

**Intent**: Opis „Wygeneruj … i wydrukuj …” i podtytuł strony głównej z klucza. Strona karty podaje id karty, a nie polski tekst.

**Contract**: Klucz `page.<karta>.description` i `page.home.subtitle`. `<title>` z `cardPageTitle(language, id)`.

#### 4. „Jak to działa”

**File**: `src/pages/how-it-works.astro`

**Intent**: Wszystkie nagłówki, wiersze i akapity z klucza.

**Contract**:

- `:20` to jeden klucz z parametrami `{tag}`, `{switch}` i `{titles}`. Lista tytułów łączy się przecinkami w obu językach (odstępstwo z fazy 1, przegląd F3): polski e2e `how-it-works.spec.ts` pinuje listę bez „i”, a polski tekst się nie zmienia. „and” / „i” przed ostatnim tytułem (`Intl.ListFormat(tag, { type: "conjunction" })`) to decyzja z przeglądu tłumaczenia w fazie 7, razem z testem.
- `:19` o polskim głosie przechodzi na „głos języka strony”.
- `:49-50` (odmienione nazwy postaci i świąt) to osobny akapit w każdym języku. Nie składa się go z etykiet.
- `:75` „Wszystkie karty” bierze `t(language, "nav.allCards")`.
- „Otwórz {title}” to klucz z parametrem.

#### 5. Adres formularza opinii

**File**: `src/components/SiteFooter.astro`, moduł `common` słownika

**Intent**: Link „Share feedback” na `/en/` ma prowadzić do formularza w języku strony. Angielski formularz przygotowuje użytkowniczka; do tego czasu klucz `en` wskazuje obecny formularz.

**Contract**: `FEEDBACK_FORM_URL` zastępuje klucz `footer.feedbackUrl` per język. Test kompletności pilnuje, że `en` go ma.

#### 6. E2E katalogu po angielsku

**File**: `tests/e2e/english-catalog.spec.ts` (nowy)

**Intent**: Na `/en/` katalog ma angielskie tytuły w kolejności angielskiego alfabetu, chipy po angielsku, a link prowadzi do `/en/<karta>` z angielskim nagłówkiem i `<title>`. Na `/en/how-it-works` są angielskie nagłówki. Polskie `catalog.spec.ts` i `how-it-works.spec.ts` bez zmian.

**Contract**: Wzorzec `language.spec.ts` (te same projekty Playwright).

### Success Criteria:

#### Automated Verification:

- Test kompletności i testy katalogu przechodzą: `npm test`
- Typy i Astro: `npx astro check`
- Lint i reguły zależności: `npm run lint` i `npm run depcruise`
- Build: `npm run build`
- Polskie e2e katalogu i „Jak to działa” oraz nowy `english-catalog.spec.ts` przechodzą: `npx playwright test catalog how-it-works english-catalog language`
- Smoke zielony: `npm run smoke` (na `npm run preview`)

#### Manual Verification:

- `/en/` i `/en/how-it-works` czytają się naturalnie po angielsku na telefonie 360 px i na komputerze, a nazwy kart mieszczą się pod miniaturami.
- Polski katalog wygląda jak przed zmianą.

**Implementation Note**: Po zielonej weryfikacji automatycznej poczekaj na potwierdzenie ręczne użytkowniczki przed fazą 2.

---

## Phase 2: Strona karty, pasek, poziomy i profil

### Overview

Wyspy React strony generatora: Generuj i Drukuj, ponowny druk, komunikaty, kontrolki paska, wszystkie poziomy, tryby, kategorie i waluty (etykiety, bez GBP), róg profilu, nazwy postaci i podsumowanie profilu.

### Changes Required:

#### 1. Strona karty i okna

**File**: `src/components/CardPage.tsx`, `GenerateButton.tsx`, `ReprintDialog.tsx`, `RememberedNote.tsx`, `src/hooks/useCardSettings.ts`, `src/components/ui/dialog.tsx`, generatory z „Pokaż rozwiązanie” (`Dictation`, `MathCrossword`, `Nonogram`)

**Intent**: Napisy i nazwy dostępne z `t(useLanguage(), …)`.

**Contract**:

- „Zapamiętane dla {name}” to klucz z parametrem.
- „Zamknij” w `ui/dialog.tsx` bierze tekst przez prop z domyślną wartością z klucza. Komponent shadcn nie importuje hooka.
- `aria-label` arkuszy (17 miejsc, zwykle tytuł karty) to `cardTitle(language, id)`.

#### 2. `failureReason`

**File**: `src/lib/sheet-state.ts` i 16 generatorów

**Intent**: Zdanie o braku nowych kart składa się w języku strony, z etykietami poziomu i kategorii w tym języku.

**Contract**: `failureReason(language, failure, { levelLabel, categoryLabel? })`. Szablony to klucze z parametrami. Cudzysłowy są częścią tekstu każdego języka („…” po polsku, ‘…’ po angielsku).

#### 3. Pasek

**File**: `LevelChoice.tsx`, `SudokuChoice.tsx`, `CategoryChoice.tsx`, `ClockModeChoice.tsx`, `CodingModeChoice.tsx`, `SudokuSymbolsChoice.tsx`, `SettingToggle` z etykietami „Kolory”, „Linie”, „24 h”, `CharacterChoiceControl.tsx`, `MoneyGenerator.tsx` („Waluta”), `SudokuGenerator.tsx` („Rozmiar”)

**Intent**: Etykiety, nazwy dostępne i tytuły okien paska z klucza.

**Contract**: Szablony `${label}: ${barLabel}` to klucz `bar.choiceName` z parametrami `{label}` i `{value}`. `Ustaw jako ulubioną {name}` to klucz z parametrem.

#### 4. Poziomy, tryby, kategorie, waluty

**File**: `src/lib/*/levels.ts` (16 kart), `nonogram/sizes.ts`, `card-levels.ts`, `symmetry/template-format.ts`, `symmetry/templates.ts`, `money/currencies.ts`, `money/levels.ts`, `sudoku/levels.ts`

**Intent**: `label`, `description` i `typicalAge` stają się kluczami. Opisy składane w kodzie przechodzą na szablony słownika z formami mnogimi:

- `money/levels.ts:64-89`: lista nominałów przez `Intl.ListFormat`, znak waluty według szablonu języka;
- `sudoku/levels.ts:43-48`: liczba mnoga przez `Intl.PluralRules`;
- `card-levels.ts:57,71-75`: nagłówek waluty bez `charAt().toUpperCase()`, z osobnym kluczem.

**Contract**:

- Pola drukowane i mówione (`instruction`, `instructionGrouped`, `screenInstruction`) zostają w tej fazie polskimi stałymi. Przechodzą w fazach 4 i 6.
- `OBJECT_CATEGORY_CHOICES` staje się funkcją `objectCategoryChoices(language)`, sortowaną po tłumaczeniu (sezonowe dalej pierwsze).
- „Poziom {n}” to jeden klucz z parametrem.
- Test `t("pl", …, { count: 22 })` i `t("en", …)` na prawdziwym kluczu mnogim (follow-up F-04, F4 z fazy 1).

#### 5. Profil i postacie

**File**: `src/components/ProfileCorner.tsx`, `src/lib/card-summary.ts`, `src/lib/sheet/character.ts`, `src/hooks/useBarCharacter.ts`, `src/lib/child-profiles.ts`

**Intent**: Napisy profilu, etykiety postaci (40 plus „Brak” i „Własny obrazek”) i teksty podsumowania z klucza. Lista imion sortuje się według języka strony.

**Contract**:

- `CHARACTER_CHOICES[]` trzyma klucz etykiety. Id postaci się nie zmienia.
- `cardSummaries(language, …)` tłumaczy też teksty (dziś tylko adresy).
- `sortProfiles(language, …)`.
- Podsumowanie ukrywa znak waluty, gdy jest walutą domyślną języka strony (dziś „pln”, `card-summary.ts:119`). W tej fazie domyślna jest dalej „pln”; regułę językową dokłada faza 5.

#### 6. E2E strony karty po angielsku

**File**: `tests/e2e/english-card-page.spec.ts` (nowy)

**Intent**: Na `/en/maze`, `/en/money` i `/en/clock` są „Generate” i „Print”, angielskie etykiety paska i opisy poziomów, okno ponownego druku i komunikat o zapamiętaniu. Róg profilu tworzy profil po angielsku. Na katalogu `/en/` z profilem, który pamięta ustawienia, plakietka miniatury i jej nazwa dostępna (`${title}, ${badge}`) są całe po angielsku, także „domyślne” (`UNUSED_DETAIL` w `card-summary.ts`; przegląd fazy 1, F6). Na telefonie 360 px pasek się nie nakłada.

**Contract**: `language.spec.ts:115` („Generuj” po polsku na `/en/maze`) zmienia się w tej fazie na „Generate”, bo to już nie jest stan docelowy.

### Success Criteria:

#### Automated Verification:

- `npm test` (w tym test liczby mnogiej `pl` i `en` przez `t()`)
- `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- Pełne polskie e2e na projektach CI: `npx playwright test --project=chromium --project=phone-360 --project=pixel-7 --project=tablet-768`
- `english-card-page.spec.ts` i `language.spec.ts` przechodzą
- Rozmiar paczki strony karty (np. `/maze`) z `npm run build` przed fazą i po niej zapisany w PR; wyraźny wzrost uruchamia decyzję z Performance Considerations

#### Manual Verification:

- Na `/en/` pasek, opisy poziomów, okna i profil czytają się naturalnie, a na telefonie 360 px etykiety paska nie łamią układu.
- Polska strona karty wygląda jak przed zmianą.

**Implementation Note**: Faza może wejść dwoma PR-ami bez zmiany numeracji Progress: 2a (§1–4, strona karty, pasek, poziomy) i 2b (§5–6, profil, postacie, e2e). Każdy PR ma `/10x-impl-review`. Po zielonej weryfikacji automatycznej poczekaj na potwierdzenie ręczne przed fazą 3.

---

## Phase 3: Druk: pomiar i warianty

### Overview

Przygotowanie decyzji użytkowniczki o druku. Angielskie wersje robocze wszystkich tekstów drukowanych trafiają do słownika (jeszcze nieużywane przez arkusze). Raport mierzy każdy tekst w każdym języku przy każdej szerokości postaci. Dla każdego przekroczenia jest podgląd wariantów. **Faza kończy się zatrzymaniem i zapisem decyzji, nie kodem druku.**

### Changes Required:

#### 1. Teksty drukowane w słowniku

**File**: `src/i18n/messages/pl/sheet.ts`, `src/i18n/messages/en/sheet.ts`

**Intent**: Klucz dla każdego tekstu z kartki:

- polecenie każdej karty, poziomu i trybu;
- „Użyj:”, „Start” i „Meta” (Start/Finish);
- słowa pory dnia;
- linie `INSTRUCTION_LINES` „Kto ma więcej” i „Który nie pasuje”.

Polski ma dzisiejszą treść. Angielski to wersja robocza Claude'a, pisana od razu pod dzisiejsze limity tam, gdzie się da.

**Contract**: Klucze `sheet.<karta>.<pole>`. Nic w arkuszach jeszcze ich nie czyta.

#### 2. Raport dopasowania

**File**: `scripts/print-fit-report.mjs` (nowy), wynik `context/changes/english-version/print-fit/report.md`

**Intent**: Dla każdego tekstu drukowanego, języka i szerokości miejsca (postać o najwęższym i najszerszym marginesie, własny obrazek, bez postaci) policzyć szacowaną szerokość tą samą funkcją co układ (`estimatedTextWidth`, `layoutSpeechBand`, `layoutPlainInstruction`) i porównać z limitem. Raport wymienia każde przekroczenie i każdy zapas mniejszy niż 3 mm.

**Contract**:

- Raport obejmuje dwa polskie przekroczenia (szlaczki Poziom 3, labirynt liczbowy Poziom 1).
- Obejmuje etykiety labiryntu przy kolumnie 0 i ostatniej na Poziomie 6, liczone względem marginesu 10 mm, a nie brzegu strony.
- Obejmuje słowo pory dnia względem sąsiedniej tarczy w trybie Połącz.
- Uruchomienie: `node --experimental-strip-types scripts/print-fit-report.mjs`.

#### 3. Podgląd wariantów

**File**: `scripts/print-fit-report.mjs`, wynik `context/changes/english-version/print-fit/index.html` i SVG obok

**Intent**: Dla każdego przekroczenia narysować w skali A4 górę karty (pas z postacią i dymkiem albo linię polecenia, a dla labiryntu i zegara fragment z etykietą) w kilku wariantach obok siebie:

- (a) krótszy tekst;
- (b) podział na dwa zdania;
- (c) mniejsza czcionka tylko tej linii;
- (d) łamanie w zdaniu;
- (e) dla etykiet: przesunięcie do marginesu albo wyrównanie do brzegu.

Rysunek używa tych samych funkcji układu co `build-thumbnails.mjs`.

**Contract**: Pliki podglądu są artefaktem zmiany, nie trafiają do `public/`. Strona `index.html` otwiera się w przeglądarce bez serwera.

#### 4. Decyzje

**File**: `context/changes/english-version/decisions.md` (nowy)

**Intent**: Po przeglądzie podglądu użytkowniczka wybiera wariant dla każdego przypadku. Wybór zapisuje się w tabeli: przypadek, język, wariant, ostateczny tekst. Bez tej tabeli faza 4 nie zaczyna kodu druku.

**Contract**: Każdy wiersz wskazuje klucz słownika albo element układu, którego dotyczy.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npx astro check`, `npm run lint` (nowe klucze nie łamią kompletności)
- Raport i podgląd generują się bez błędu: `node --experimental-strip-types scripts/print-fit-report.mjs`

#### Manual Verification:

- Użytkowniczka przejrzała `print-fit/index.html` i wybrała wariant dla każdego przypadku z raportu.
- `decisions.md` ma wiersz dla każdego przekroczenia i każdego zapasu poniżej 3 mm z raportu.

**Implementation Note**: Ta faza kończy się na decyzjach. Nie zaczynaj fazy 4, dopóki `decisions.md` nie jest zatwierdzony.

---

## Phase 4: Druk po angielsku i miniatury

### Overview

Arkusze 16 kart czytają tekst ze słownika w języku strony, zgodnie z decyzjami fazy 3. Test dopasowania obejmuje wszystkie karty i oba języki. Miniatury katalogu mają zestaw dla każdego języka.

### Changes Required:

#### 1. Polecenia w arkuszach

**File**: `src/lib/<karta>/sheet.ts`, `src/lib/clock/levels.ts`, `coding/levels.ts`, `number-maze/levels.ts`, `pattern-lines/sheet.ts`, `src/lib/sheet/card-instructions.ts`, komponenty `*Sheet.tsx` i generatory z `<CharacterInstruction>`

**Intent**: Polskie stałe tekstów drukowanych zastępuje klucz, a komponent arkusza podaje `t(useLanguage(), key)`. Decyzje fazy 3 wchodzą w tekst albo w układ.

**Contract**:

- `card-instructions.ts` dostaje `language`. `allPlainInstructions(language)` zwraca polecenia danego języka.
- Jeśli faza 3 wybrała zmianę układu (np. mniejszą czcionkę), dotyczy ona `speech.ts` albo `plain-instruction.ts` jako reguła z testem, a nie wyjątek dla jednej karty.
- Zmienione polskie zdania (jeśli wybrane) zmieniają się razem z testami, które je pinują (`screen-instructions.test.ts`, `plain-instruction*.test.ts`, `*/layout.test.ts`, e2e z tym tekstem).

#### 2. Zegar, etykiety, ramki

**File**: `src/lib/clock/levels.ts`, `clock/card.ts`, `clock/layout.ts`, `ClockSheet.tsx`, `src/lib/sheet/layout.ts`, `WorksheetGenerator.tsx`, `number-maze/layout.ts`, `CodingDrawings.tsx`, `sudoku/shape-list.ts`, `money/sheet.ts`, `odd-one-out/sheet.ts`

**Intent**:

- `PartOfDay` dostaje neutralne id (`morning`, `afternoon`, `evening`, `night`), a słowo przychodzi z klucza przy renderze.
- „Start”, „Meta”/„Finish”, „Użyj:”/„Use:” i linie polecenia „Kto ma więcej” i „Który nie pasuje” idą z klucza.
- Etykiety labiryntu trzymają się marginesu według decyzji fazy 3.

**Contract**: `partOfDay(hour)` zwraca id. Układ zegara mierzy słowo języka strony. Test `sheet/layout.test.ts:187-197` sprawdza margines 10 mm na prawdziwym tekście etykiety, nie na stałych 4 literach.

#### 3. Testy dopasowania dla obu języków

**File**: `src/lib/sheet/speech.test.ts`, `src/lib/plain-instruction-cards.test.ts`, `src/lib/clock/layout.test.ts`, `src/lib/size-order/layout.test.ts`

**Intent**: Każdy test dopasowania przechodzi przez `LANGUAGES`. Test dymka obejmuje polecenie każdej karty z postacią, każdego poziomu i trybu oraz każdą szerokość postaci łącznie z własnym obrazkiem.

**Contract**: Przypadek dostaje nazwę `<język> <karta> <poziom/tryb> <postać>`, więc nowy język (S-73) od razu pokazuje, co się nie mieści.

#### 4. Miniatury dla każdego języka

**File**: `scripts/build-thumbnails.mjs`, `public/thumbnails/<język>/*.svg`, `src/lib/cards.ts`, `CardCatalog.astro`

**Intent**: Skrypt buduje komplet miniatur dla każdego języka z rejestru, z tych samych ziaren co dziś. Katalog bierze zestaw języka strony.

**Contract**:

- Dzisiejsze pliki przechodzą do `public/thumbnails/pl/` (`git mv`).
- `thumbnailOf(language, id)` zwraca `/thumbnails/<język>/<plik>`.
- Test sprawdza, że każdy język ma plik dla każdej karty.

#### 5. E2E druku po angielsku

**File**: `tests/e2e/english-print.spec.ts` (nowy)

**Intent**: Na `/en/<karta>` dla każdej z 16 kart po Generate polecenie na arkuszu jest po angielsku. Pod `emulateMedia({ media: "print" })` arkusz ma wymiary A4 jak w `print-margins.spec.ts`. Katalog `/en/` ładuje angielskie miniatury.

**Contract**: Jeden spec z pętlą po `CARD_KINDS`.

### Success Criteria:

#### Automated Verification:

- `npm test` (testy dopasowania dla `pl` i `en`, komplet miniatur)
- `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- `npm run thumbnails` daje te same polskie pliki co przed zmianą (poza zmianami z decyzji fazy 3): `git diff --stat public/thumbnails/pl`
- Polskie e2e na projektach CI i `english-print.spec.ts` przechodzą
- Smoke zielony

#### Manual Verification:

- Próbny wydruk 16 kart po angielsku (z postacią i bez, jedna z własnym obrazkiem) w Chrome na komputerze: jedna strona A4, margines 10 mm, tekst w dymku i w linii.
- Wydruk 3 kart z najciaśniejszym tekstem z raportu w Safari, Chrome iOS i Brave iOS (lekcja „Mierz wartości druku w każdej przeglądarce iOS osobno”).
- Polskie karty zmienione decyzją fazy 3 wyglądają tak, jak w wybranym wariancie.

**Implementation Note**: Po zielonej weryfikacji automatycznej poczekaj na potwierdzenie wydruków. Następna jest faza 5, a jeśli makiety GBP jeszcze nie ma, faza 6 (podaj numer jawnie: `/10x-implement english-version phase 6`).

---

## Phase 5: Waluta GBP

### Overview

Funty na karcie „Kto ma więcej”: monety £1, £2 i banknoty £5, £10, £20, £50 w kolorze i w czerni. Na `/en/` są domyślną walutą, gdy profil i ostatnie parametry nie mają zapisanej waluty.

**Prerequisite**: makieta `context/ideas/waluty/makieta-gbp.jpg` od użytkowniczki (jak `makieta-eur.jpg`). Prawo do wizerunku banknotów (Bank of England) ocenia użytkowniczka przed merge, z wpisem w PR. Do tego czasu faza czeka. Fazy 6 i 7 do kroku przełączenia flagi mogą iść przed nią.

### Changes Required:

#### 1. Dane waluty

**File**: `src/lib/money/currencies.ts`, `src/lib/money/levels.ts`, `src/lib/money/colors.ts`, `src/lib/card-settings.ts`

**Intent**: GBP jako czwarta waluta z nominałami i poziomami. Domyślna waluta zależy od języka strony (pl → PLN, en → GBP).

**Contract**:

- `MoneyCurrencyId` z `"gbp"`. `PIECES.gbp`: monety 1 i 2, banknoty 5, 10, 20 i 50. `SPECS.gbp`: trudny kończy się na 50. Przyrostek `gbp`.
- `defaultMoneyCurrency(language)` daje domyślną walutę języka. `defaultCardSettings(language, cardId)` i `cardSettingsOf(language, …)` uzupełniają brakującą walutę walutą języka, a zapisana wygrywa.
- `knownBad()` w `money/engine.ts` zostaje z „pln”. To dane testu.
- Opis poziomu stawia znak według szablonu języka („£5”, „5 zł”).
- Kolejność na pasku zaczyna się od waluty domyślnej języka strony.

#### 2. Obrazki

**File**: `scripts/money-cut-images.mjs`, `public/money/*gbp.png`

**Intent**: Wyciąć 6 PNG z makiety tym samym skryptem (nowy wpis w `SHEETS`).

**Contract**:

- `colors.test.ts` wymaga pliku dla każdego nominału, kwadratowej monety i banknotu ok. 2:1.
- Rysunek w czerni dostaje znak £ jak euro (`MoneyPile.tsx:23`).
- Plakietkę wartości (`MoneyPile.tsx:57`) dostaje tylko wtedy, gdy cyfry na banknotach znikają w druku tak jak na dolarach. Ocena na próbnym wydruku.

#### 3. Podsumowanie i testy

**File**: `src/lib/card-summary.ts`, `src/lib/card-settings.test.ts`, `src/lib/money/*.test.ts`, `src/lib/card-engines.test.ts`, `tests/e2e/english-money.spec.ts` (nowy)

**Intent**:

- Podsumowanie ukrywa znak domyślnej waluty języka strony.
- `card-settings.test.ts:174` zamienia przypadek nieznanej waluty na inny napis niż `"gbp"`. `:177` sprawdza stary profil bez waluty w obu językach.
- E2E: na `/en/money` bez profilu karta ma funty. Po wyborze „zł” na `/pl/money` ten sam profil na `/en/money` ma złote.

**Contract**: Pętle testów po `MONEY_CURRENCY_IDS` obejmują GBP same.

### Success Criteria:

#### Automated Verification:

- `npm test` (waluty, poziomy, obrazki, ustawienia, silniki)
- `npx astro check`, `npm run lint`, `npm run build`
- `money.spec.ts` (polski, domyślnie złote) i `english-money.spec.ts` przechodzą

#### Manual Verification:

- Próbny wydruk „Kto ma więcej” w funtach na każdym poziomie, w kolorze i bez: nominały rozpoznawalne, jedna strona A4.
- Użytkowniczka potwierdza w PR, że obrazki banknotów można opublikować.

**Implementation Note**: Po zielonej weryfikacji automatycznej poczekaj na potwierdzenie ręczne. Faza 6 mogła już przejść wcześniej; faza 7 wymaga zmergowanej fazy 5 tylko przed krokiem przełączenia flagi (§4).

---

## Phase 6: Widok gry i głośnik

### Overview

Widok gry 10 kart po angielsku (tytuły, przyciski, okna, nazwy dostępne pól i symboli) i głośnik czytający angielskie zdanie angielskim głosem.

### Changes Required:

#### 1. Teksty widoku gry

**File**: `PlayLeaveDialog.tsx`, `PlayExitButton.tsx`, `DigitKeypad.tsx`, 10 `*Play.tsx`, 10 `*PlayBoard.tsx`, `src/lib/sudoku/shapes.ts`, `SequencePlayBoard.tsx`, „Rozwiąż na ekranie” w `CardPage.tsx`

**Intent**: Wszystkie napisy i nazwy dostępne z klucza.

**Contract**:

- „{title} na ekranie” to jeden klucz z parametrem.
- Nazwy kształtów sekwencji i sudoku są jednym zestawem kluczy (`shape.<id>`).
- Szablony pozycji pól to klucze z parametrami.
- „Start” i „Meta” na planszy labiryntu liczbowego oraz „Start” kodowania biorą te same klucze co druk z fazy 4.

#### 2. Zdanie i język głośnika

**File**: 10 `*Play.tsx`, `src/lib/money/sheet.ts`, `odd-one-out/sheet.ts`, `size-order/sheet.ts`, `number-maze/levels.ts`, `coding/levels.ts`, `src/components/PlayShell.tsx`

**Intent**:

- `screenInstruction` przechodzi do słownika jako klucze `speech.<karta>.…` (tylko mówione), a pola czytane z kartki zostają kluczami `sheet.*` z fazy 3.
- Każdy widok podaje `speech: { text, language }` z jednego źródła: tekst z `t(language, key)`, język strony. Znika `language: "pl"` obok stałej (follow-up F-04, F6).
- Zdania labiryntu liczbowego po angielsku piszą liczby słowami („one, two, three”), bez cyfr i wielokropka, jak reguła zdania ekranowego w słowniku domeny.

**Contract**: Typ `speech` w `PlayShell` bez zmian. `screen-instructions.test.ts` sprawdza oba języki: głośnik czyta pole z kartki albo zdanie ekranowe tego języka.

#### 3. Wybór głosu

**File**: `src/lib/play/speech-voice.ts`, `src/lib/play/speech-voice.test.ts`

**Intent**: Kolejność głosu z F-04 bez zmian (urządzenie, region tagu, kobiecy, pierwszy). Dochodzi lista kobiecych imion angielskich: Libby, Sonia, Hazel, Serena, „Google UK English Female” i pozostałe z tabeli planu F-04. Poprawki z przeglądu F-04:

- tag języka z `tagOf` (bez martwego `?? language`);
- region porównywany po podtagu regionu, więc „en-Latn-GB” liczy się jak en-GB.

**Contract**: `pickVoice(voices, language)` bez zmiany sygnatury. Test przypadku „en-Latn-GB”.

#### 4. E2E i mock

**File**: `src/components/PlaySpeakButton.tsx`, `tests/e2e/speech-mock.ts`, `tests/e2e/play-speaker.spec.ts`, `tests/e2e/english-play.spec.ts` (nowy)

**Intent**:

- Głośnik dostaje `data-speaker`, a mock rozpoznaje go po tym atrybucie zamiast polskiej nazwy (follow-up F-04, F4).
- `play-speaker.spec.ts:212-230` przechodzi na stan docelowy: `/en/sudoku` czyta angielskie zdanie głosem en-GB, a bez angielskiego głosu nie ma przycisku.
- `english-play.spec.ts`: widok gry każdej z 10 kart na `/en/` otwiera się, ma angielskie nazwy przycisków, okno „Game in progress” i angielską nazwę dostępną głośnika; telefon 360 px.

**Contract**: `TOOL_SELECTOR` i `expectSpeakerClear` po `data-speaker`.

### Success Criteria:

#### Automated Verification:

- `npm test` (zdania ekranowe obu języków, wybór głosu)
- `npx astro check`, `npm run lint`, `npm run build`
- Polskie e2e gry na projektach CI, `play-speaker.spec.ts` i `english-play.spec.ts` przechodzą

#### Manual Verification:

- Na iPhonie i Androidzie głośnik na `/en/<karta>` czyta po angielsku brytyjskim głosem, drugie stuknięcie przerywa.
- Na polskiej stronie głośnik czyta jak przed zmianą.

**Implementation Note**: Po zielonej weryfikacji automatycznej poczekaj na potwierdzenie ręczne przed fazą 7.

---

## Phase 7: Przegląd, e2e i włączenie na produkcji

### Overview

Przegląd całego tłumaczenia przez użytkowniczkę, ostatnia warstwa testów i włączenie angielskiego na produkcji razem z dokumentami.

### Changes Required:

#### 1. Arkusz przeglądu

**File**: `scripts/translation-review.mjs` (nowy), wynik `context/changes/english-version/translation-review.md`

**Intent**: Z obu słowników zbudować tabelę dla użytkowniczki: klucz, polski, angielski, gdzie widać (ekran, druk, głośnik, według przedrostka klucza) i stronę, na której go znaleźć. Poprawki z przeglądu wchodzą do `en/*.ts`, a arkusz buduje się od nowa.

**Contract**: Arkusz jest artefaktem zmiany. Uruchomienie: `node --experimental-strip-types scripts/translation-review.mjs`.

#### 2. Brakujące teksty

**File**: wynik grepa polskich znaków w `src` poza `src/i18n/messages/pl/`

**Intent**: Grep polskich znaków i znanych polskich słów bez znaków („Generuj”, „Poziom”, „Brak”) w `src` (bez testów i bez `messages/pl`) zostawia tylko komentarze, id i dane, które nie są tekstem dla rodzica. Każde trafienie, które jest tekstem, przechodzi do słownika.

**Contract**: Lista wyjątków (komentarz, id) zapisuje się w `translation-review.md`.

#### 3. Przejście 16 kart i smoke

**File**: `tests/e2e/english-cards.spec.ts` (nowy), `scripts/smoke.mjs`

**Intent**: Dla każdej karty na `/en/<karta>`: Generate, zmiana poziomu, Print (okno ponownego druku po drugim Print), angielskie polecenie i brak polskich znaków w tekście strony. Smoke sprawdza angielskie zdanie na `/en/` i na każdej stronie karty z katalogu `/en/`.

**Contract**: Sprawdzenie braku polskich znaków obejmuje widoczny tekst i nazwy dostępne, a pomija imię profilu i imiona postaci wpisane przez rodzica.

#### 4. Włączenie

**File**: `src/i18n/languages.ts`, `src/i18n/languages.test.ts`, `src/lib/language-route.test.ts`, `src/lib/language-switch.test.ts`, `src/lib/language-head.test.ts`, `tests/e2e/language.spec.ts`

**Intent**: `en.inProduction: true`, czyli angielski na produkcji. Testy stanu „w przygotowaniu” sprawdzają mechanizm na sztucznym języku testowym albo przechodzą na stan „oba języki na produkcji”. Przed zmianą flagi faza 6 jest zmergowana: angielskie akapity o głośniku na „How it works” (`howItWorks.onScreen.speaker`, `howItWorks.data.speaker`) opisują angielski głos i angielskie polecenie, a do fazy 6 na `/en/` czyta polski głos (przegląd fazy 1, F2).

**Contract**: Mechanizm `inProduction` zostaje dla S-73–S-76, więc test bramki nie znika, tylko przestaje używać `en` jako przykładu.

#### 5. Dokumenty

**File**: `AGENTS.md`, `context/foundation/prd.md`, `context/foundation/prd-index.md`, `context/domain/glossary.md`, `context/foundation/test-plan.md`, `.github/PULL_REQUEST_TEMPLATE/release.md`, `context/foundation/roadmap.md`

**Intent**: Reguły po S-72 bez historii (AGENTS.md, „Writing to the PRD”):

- `AGENTS.md:8-9`: zdania „until S-72” i „today English” przechodzą na stan po S-72.
- `prd.md:1649,1697-1704`: bullety „od S-72” stają się regułą. `:454` i `:66` dostają GBP i domyślną walutę według języka.
- `prd-index.md:21`, `glossary.md:204,213`: język w przygotowaniu bez angielskiego. W słowniku domeny wiersze o kluczach słownika i o GBP.
- `test-plan.md`: ryzyka kompletności tłumaczeń i dopasowania druku w każdym języku. Ryzyko 25 przechodzi na stan po S-72.
- `release.md:21,30`: głośnik na `/en/sudoku` czyta po angielsku, a produkcja `/en/maze` działa z przełącznikiem.
- `roadmap.md`: nowa pozycja „Okna świąt w UK” w „Po tym kamieniu”. Status S-72 zmienia `/10x-archive`.

**Contract**: Dane i numery GitHub zostają w folderze zmiany. PRD ma najwyżej „(decyzja 2026-12-21, GitHub 700)”.

### Success Criteria:

#### Automated Verification:

- `npm test`, `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build`
- Pełne e2e na projektach CI z `english-cards.spec.ts`
- Smoke zielony na `npm run preview`
- Grep polskich znaków w `src` poza słownikiem zgadza się z listą wyjątków w `translation-review.md`

#### Manual Verification:

- Użytkowniczka przejrzała `translation-review.md` i angielską wersję na stagingu, a jej poprawki są w słowniku.
- Staging na telefonie i komputerze według listy wydania: każda karta po angielsku, przełącznik, profil, głośnik.
- Po wydaniu: produkcja `/en/` i `/en/maze` działają, przełącznik jest widoczny, `hreflang` ma `pl` i `en`.

**Implementation Note**: Przełączenie flagi wchodzi dopiero po przeglądzie użytkowniczki. Faza 5 (GBP) musi być wcześniej zmergowana, bo `/en/money` ma domyślnie funty.

---

## Testing Strategy

### Unit Tests:

- Test kompletności: każdy klucz `pl` ma `en`, z tymi samymi parametrami i formami mnogimi `en-GB`.
- `t()` z liczbą mnogą w `pl` i `en` na prawdziwym kluczu.
- Sortowanie: `cardsInCatalogOrder`, umiejętności, kategorie i imiona w `pl` i `en`.
- Dopasowanie druku: dymek i polecenie bez postaci dla każdej karty, poziomu, trybu, języka i szerokości postaci. Słowo pory dnia i etykiety labiryntu względem marginesu.
- Waluta: domyślna według języka, zapisana wygrywa, nieznana wraca do domyślnej języka.
- Głos: en-GB przed en-*, „en-Latn-GB”, brak angielskiego głosu.
- Każdy nowy plik testu dopisany do `package.json` (`test-script.test.ts`).

### Integration Tests:

- `english-catalog`, `english-card-page`, `english-print`, `english-money`, `english-play` i `english-cards` na projektach CI.
- Polskie 77 specyfikacji bez zmian, poza miejscami zmienionymi decyzjami fazy 3.

### Manual Testing Steps:

1. Przełącz na EN obok rogu profilu i przejdź katalog, „How it works” i trzy karty na telefonie 360 px.
2. Wydrukuj każdą kartę po angielsku z postacią, bez postaci i z własnym obrazkiem; sprawdź jedną stronę A4 i dymek.
3. Na `/en/money` bez profilu sprawdź funty; z profilem zapisanym na „zł” sprawdź złote.
4. Na iPhonie i Androidzie stuknij głośnik w widoku gry po angielsku.
5. Przełącz na PL i sprawdź, że polska wersja wygląda jak przed S-72.

## Performance Considerations

Słownik rośnie do kilkuset kluczy w obu językach i trafia do paczek wysp, które go importują. Każda wyspa importuje dziś `t.ts` z oboma słownikami. Jeśli build pokaże wyraźny wzrost paczki strony karty (porównanie `npm run build` przed i po fazie 2), plan dopuszcza ładowanie tylko słownika języka strony. Ocena na liczbach z buildu, nie z góry.

Teksty, które czyta tylko markup `.astro` (zdanie pod nagłówkiem, opisy kart, „Jak to działa”), są od fazy 1 w słowniku stron (`src/i18n/messages/pl-pages.ts`, `pageText()`), który nie trafia do przeglądarki (reguła depcruise `page-texts-only-on-server`). Nowy tekst bez użycia w wyspie idzie tam (przegląd fazy 1, F1). Punkt odniesienia fazy 2: wspólny fragment `paths.*.js` 3 656 B, gzip 1 532 B.

## Migration Notes

- Profile i ostatnie parametry się nie zmieniają: id zostają polskie, a domyślna waluta uzupełnia tylko brakujące pole.
- Miniatury przenoszą się do `public/thumbnails/pl/`. Stare adresy `/thumbnails/*.svg` przestają istnieć, ale czyta je tylko katalog (`cards.ts`).

## References

- Research: `context/changes/english-version/research.md`
- Decyzje o języku F-04: `context/changes/i18n-foundation/decisions.md`
- Plan F-04 i follow-upy: `context/changes/i18n-foundation/plan.md`, `follow-ups/review-fixes.md`
- Waluty z makiet: `context/archive/2026-11-09-gh324-waluty-eur-usd/plan.md`, `scripts/money-cut-images.mjs`
- Lekcja druku iOS: `context/foundation/lessons.md`
- GitHub 700

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Katalog, strony i „Jak to działa”

#### Automated

- [x] 1.1 Test kompletności i testy katalogu przechodzą: `npm test` — 6288991a
- [x] 1.2 Typy i Astro: `npx astro check` — 6288991a
- [x] 1.3 Lint i reguły zależności: `npm run lint` i `npm run depcruise` — 6288991a
- [x] 1.4 Build: `npm run build` — 6288991a
- [x] 1.5 Polskie e2e katalogu i „Jak to działa” oraz nowy `english-catalog.spec.ts` przechodzą — 6288991a
- [x] 1.6 Smoke zielony — 6288991a

#### Manual

- [x] 1.7 `/en/` i `/en/how-it-works` czytają się naturalnie na telefonie 360 px i komputerze, nazwy kart mieszczą się pod miniaturami — 6288991a
- [x] 1.8 Polski katalog wygląda jak przed zmianą — 6288991a

### Phase 2: Strona karty, pasek, poziomy i profil

#### Automated

- [x] 2.1 `npm test` (w tym test liczby mnogiej `pl` i `en` przez `t()`) — 32fda77a
- [x] 2.2 `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build` — 32fda77a
- [x] 2.3 Pełne polskie e2e na projektach CI — 32fda77a
- [x] 2.4 `english-card-page.spec.ts` i `language.spec.ts` przechodzą — 32fda77a
- [x] 2.7 Rozmiar paczki strony karty z `npm run build` przed i po fazie zapisany w PR — 32fda77a

#### Manual

- [x] 2.5 Na `/en/` pasek, opisy poziomów, okna i profil czytają się naturalnie, telefon 360 px bez łamania układu — 32fda77a
- [x] 2.6 Polska strona karty wygląda jak przed zmianą — 32fda77a

### Phase 3: Druk: pomiar i warianty

#### Automated

- [x] 3.1 `npm test`, `npx astro check`, `npm run lint` (nowe klucze nie łamią kompletności) — 6fb1284b
- [x] 3.2 Raport i podgląd generują się bez błędu — 6fb1284b

#### Manual

- [x] 3.3 Użytkowniczka przejrzała `print-fit/index.html` i wybrała wariant dla każdego przypadku — 6fb1284b
- [x] 3.4 `decisions.md` ma wiersz dla każdego przekroczenia i zapasu poniżej 3 mm — 6fb1284b

### Phase 4: Druk po angielsku i miniatury

#### Automated

- [x] 4.1 `npm test` (testy dopasowania dla `pl` i `en`, komplet miniatur) — 660f0c7e
- [x] 4.2 `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build` — 660f0c7e
- [x] 4.3 `npm run thumbnails` daje te same polskie pliki (poza decyzjami fazy 3) — 660f0c7e
- [x] 4.4 Polskie e2e na projektach CI i `english-print.spec.ts` przechodzą — 660f0c7e
- [x] 4.5 Smoke zielony — 660f0c7e

#### Manual

- [ ] 4.6 Próbny wydruk 16 kart po angielsku w Chrome: jedna strona A4, margines 10 mm, tekst w dymku i linii
- [ ] 4.7 Wydruk 3 najciaśniejszych kart w Safari, Chrome iOS i Brave iOS
- [ ] 4.8 Polskie karty zmienione decyzją fazy 3 wyglądają jak wybrany wariant

### Phase 5: Waluta GBP

#### Automated

- [x] 5.1 `npm test` (waluty, poziomy, obrazki, ustawienia, silniki) — aa5163ac
- [x] 5.2 `npx astro check`, `npm run lint`, `npm run build` — aa5163ac
- [x] 5.3 `money.spec.ts` i `english-money.spec.ts` przechodzą — aa5163ac

#### Manual

- [ ] 5.4 Próbny wydruk „Kto ma więcej” w funtach na każdym poziomie, w kolorze i bez
- [x] 5.5 Użytkowniczka potwierdza w PR, że obrazki banknotów można opublikować — aa5163ac

### Phase 6: Widok gry i głośnik

#### Automated

- [x] 6.1 `npm test` (zdania ekranowe obu języków, wybór głosu) — 7da9de3e
- [x] 6.2 `npx astro check`, `npm run lint`, `npm run build` — 7da9de3e
- [x] 6.3 Polskie e2e gry, `play-speaker.spec.ts` i `english-play.spec.ts` przechodzą — 7da9de3e

#### Manual

- [x] 6.4 Na iPhonie i Androidzie głośnik na `/en/<karta>` czyta po angielsku, drugie stuknięcie przerywa
- [x] 6.5 Na polskiej stronie głośnik czyta jak przed zmianą

### Phase 7: Przegląd, e2e i włączenie na produkcji

#### Automated

- [x] 7.1 `npm test`, `npx astro check`, `npm run lint`, `npm run depcruise`, `npm run build` — fe162887
- [x] 7.2 Pełne e2e na projektach CI z `english-cards.spec.ts` — fe162887
- [x] 7.3 Smoke zielony na `npm run preview` — fe162887
- [x] 7.4 Grep polskich znaków w `src` poza słownikiem zgadza się z listą wyjątków — 319e4b94

#### Manual

- [ ] 7.5 Użytkowniczka przejrzała `translation-review.md` i staging, poprawki są w słowniku
- [ ] 7.6 Staging na telefonie i komputerze według listy wydania
- [ ] 7.7 Po wydaniu produkcja `/en/` i `/en/maze` działają z przełącznikiem i `hreflang`
