# Fundament wielojęzyczności (F-04) — plan wdrożenia

## Overview

F-04 dodaje mechanizm, przez który pójdzie każdy kolejny język. Składa się z pięciu części:

- rejestr języków (PL, EN);
- własne pliki tłumaczeń z czerwonym testem kompletności;
- adresy `/pl/…` i `/en/…` z `lang`, `hreflang` i canonical (staging dalej `noindex`);
- przełącznik obok rogu profilu, którego wybór pamięta tylko urządzenie;
- głośnik wybierający głos dla języka polecenia.

Dowodem jest mały wycinek bez druku: stopka, przycisk „Wszystkie karty” i nazwa dostępna głośnika. Wyciąganie reszty polskich tekstów należy do S-72. Polski działa bez zmian, a e2e i druk A4 zostają zielone.

Decyzje z rozmowy są w `decisions.md`, a stan kodu w `research.md`.

## Current State Analysis

- Nie ma mechanizmu języka: brak `i18n` w `astro.config.mjs:10-24`, brak biblioteki, brak `Intl.*`.
- `Layout.astro:11` ma domyślne `lang = "en"`, a każda z 18 stron podaje `lang="pl"`. W `<head>` nie ma `hreflang` ani canonical (`Layout.astro:20-27`).
- Strony są statyczne. Adresy kart pochodzą z `CARD_KINDS[].href` (`src/lib/cards.ts:34-190`), a czytają je `CardCatalog.astro:52`, `how-it-works.astro:104` i `card-summary.ts:46,51` (dalej `ProfileCorner.tsx`). Twarde linki: `href="/"` w `GeneratorShell.astro:17` i `how-it-works.astro:65` oraz `href="/how-it-works"` w `SiteFooter.astro:9`.
- `src/middleware.ts:5-10` nadaje `X-Robots-Tag` na stagingu dla każdej ścieżki. Produkcja nie ma `ENVIRONMENT` (`wrangler.jsonc:17-24`), a host produkcji rozpoznaje `src/lib/analytics.ts:1`.
- Astro 7.3.2: middleware ma `next(rewritePayload)` (`node_modules/astro/dist/types/public/common.d.ts:98`).
- Pamięć urządzenia to małe moduły na klucz z wstrzykiwanym `storage` (wzorzec: `src/lib/active-profile.ts`). Wyspy czytające pamięć są `client:only`.
- Głośnik: `pickPolishVoice` (`src/lib/play/speech-voice.ts:9-46`), hook `src/hooks/useInstructionSpeech.ts:18-117`, przycisk `PlaySpeakButton.tsx:14` (nazwa dostępna wpisana na sztywno), widoczność `PlayShell.tsx:227-236`.
- `npm test` ma jawną listę plików, pilnowaną przez `src/lib/test-script.test.ts:27-37`.
- E2E: ok. 40 asercji `toHaveURL(/\/maze$/)` i podobnych (`catalog.spec.ts` i inne). Pasują także do `/pl/maze`, bo kotwica jest tylko na końcu. Playwright działa domyślnie z locale en-US.

## Desired End State

- `/pl/maze` i `/en/maze` (każda strona) odpowiadają 200:
  - z `<html lang="pl">` albo `<html lang="en-GB">`;
  - z `<link rel="alternate" hreflang>` dla każdego dostępnego języka i `x-default`;
  - z canonical na adres z prefiksem.
- `/`, `/maze` i inne adresy bez prefiksu pokazują polską stronę z canonical na `/pl/…`. Gdy urządzenie pamięta `en`, przenoszą od razu na `/en/…`.
- Na hoście produkcji `/en/…` daje 404, przełącznik nie pokazuje angielskiego, a `hreflang` wymienia tylko `pl`.
- Przełącznik obok rogu profilu przenosi na tę samą stronę w drugim języku i zapisuje wybór w `localStorage` (`printo-kids:language`).
- Na `/en/…` po angielsku są: stopka, przycisk „Wszystkie karty” i nazwa dostępna głośnika. Reszta jest po polsku do S-72.
- Brak klucza w `en` daje czerwone `npx astro check` i `npm test`.
- Głośnik wybiera głos dla języka zdania polecenia (dziś `pl`). Bez takiego głosu przycisku nie ma.
- Polski: wszystkie e2e, smoke i druk A4 (jedna strona, margines 10 mm) są zielone bez zmian w oczekiwanych tekstach.
- AGENTS.md, PRD, `prd-index.md` i słownik mówią o głosie języka polecenia, nie o „polskim głosie”, i opisują zasady wersji językowych jako regułę obowiązującą.

### Key Discoveries:

- Język musi wynikać z adresu. `localStorage` nie dociera do tekstu renderowanego przez Astro, a ciasteczko wysyłałoby wybór na serwer (`research.md`, „Zapis na urządzeniu”).
- `toHaveURL` z kotwicą `$` przeżywa prefiks `/pl/`, ale `page.goto("/maze")` musi dalej dawać polską stronę bez przekierowania. Stąd adres bez prefiksu jako polski alias, a nie 301.
- `robotsHeader` działa dla każdej ścieżki, więc wystarczy złożyć middleware, nie zmieniać reguły.

## What We're NOT Doing

- Wyciągania reszty polskich tekstów (katalog, paski, poziomy, „Jak to działa”, okna, polecenia na kartkach, postacie, zdania ekranowe). To S-72.
- Tłumaczeń DE, ES, PT, FR i ich wariantów (S-73–S-76).
- Waluty GBP, zmiany domyślnej waluty i twardego `currency: "pln"` w silniku (S-72; reguła jest w `decisions.md`).
- Tłumaczenia pory dnia, `Intl.PluralRules` w kartach i sortowania katalogu po języku (S-72; reguły w `decisions.md`).
- Żadnej zmiany układu druku ani rozmiaru czcionki. Reguła dla długich tłumaczeń jest odłożona do S-72 (`decisions.md`, „Odłożone”).
- Wykrywania języka przeglądarki, banera z propozycją języka i ciasteczka.
- Przetłumaczonych ścieżek (`/de/labyrinth`). Część karty w adresie jest wspólna.
- Starych polskich adresów z prefiksem (`/en/labirynt`): takich linków nigdy nie było, więc dają 404. `/labirynt` → `/maze` działa jak dziś (przekierowanie z `astro.config.mjs` działa przed middleware, a po rewrite już nie: `core/pages/handler.js:50-51`).
- Mapy strony i `site` w `astro.config.mjs`. Absolutne adresy `hreflang` biorą `Astro.url.origin`.
- Nagranych poleceń (S-77) i tablicy kobiecych imion głosów angielskich poza minimum potrzebnym w teście.

## Implementation Approach

Język żyje w trzech warstwach:

1. **Rejestr i słowniki** (`src/i18n/`): czyste moduły TS testowane `node --test`, bez zależności od Astro.
2. **Serwer**: middleware odczytuje prefiks z adresu, ustawia `locals.language` i robi rewrite na stronę bez prefiksu. Strony się nie kopiują. Layout bierze język z `locals`.
3. **Przeglądarka**: wyspy czytają język z `<html lang>` hookiem `useLanguage`, przełącznik zapisuje wybór w `localStorage`, a skrypt w `<head>` adresów bez prefiksu przenosi na zapamiętany język.

Linki budują się jedną funkcją `localizedPath(language, path)`. `CARD_KINDS[].href` zostaje gołą ścieżką.

## Critical Implementation Details

- **Kolejność w middleware.** Najpierw język i rewrite (`next("/maze")`), potem nagłówek `X-Robots-Tag` na odpowiedzi zwróconej przez `next`. Język niedostępny na tym hoście (np. `en` na produkcji) nie przechodzi do rewrite: middleware woła samo `next()`, a Astro renderuje swoją stronę 404 z treścią, bo strony `/en/…` nie ma (`fetch-state.js:744-748`). Nie zwracaj `new Response(null, { status: 404 })`: Astro uruchamia wtedy middleware drugi raz na ścieżce błędu (`core/errors/default-handler.js:65-76`) i zostaje pusta odpowiedź. Middleware musi więc dać ten sam wynik przy ponownym uruchomieniu. Nieznany pierwszy segment (`/xx/maze`) to zwykła ścieżka bez strony, więc też 404. `/pl`, `/pl/`, `/en` i `/en/` to strona główna.
- **Skrypt przeniesienia w `<head>`** działa tylko na adresie bez prefiksu i przed pierwszym malowaniem (inline, bez `defer`). Czyta klucz w try/catch, akceptuje tylko języki dostępne na tym hoście (lista wpisana przez serwer) i robi `location.replace` z zachowaniem ścieżki, zapytania i `#`. Przy `pl`, braku wpisu albo zablokowanej pamięci nie robi nic, więc e2e z pustą pamięcią zostaje na `/maze`. To nie jest skrypt zewnętrzny: jest `is:inline` jak beacon w `Layout.astro:30`.
- **Jedno źródło listy dostępnych języków.** Middleware, `<head>`, skrypt przeniesienia i przełącznik biorą ją z tej samej funkcji `availableLanguages(hostname)`, żeby produkcja nie miała `hreflang` ani przełącznika do 404.

## Phase 1: Rejestr języków i tłumaczenia

### Overview

Struktura tłumaczeń z testem kompletności i moduł pamięci wyboru. Nic jeszcze nie jest widoczne w UI.

### Changes Required:

#### 1. Rejestr języków

**File**: `src/i18n/languages.ts`

**Intent**: Jedno miejsce z listą języków, ich tagami, rodzimymi nazwami i tym, czy są gotowe na produkcję; S-72 przełącza tu `en` na gotowy.

**Contract**: `LANGUAGES` z `id` (`"pl" | "en"`, typ `LanguageId`), `tag` (`"pl"`, `"en-GB"`), `hreflang` (`"pl"`, `"en"`), `nativeName` („Polski”, „English”) i `inProduction` (`pl: true`, `en: false`). `DEFAULT_LANGUAGE = "pl"`. Funkcje:

- `isLanguageId(value)`;
- `availableLanguages(hostname)`: na hoście produkcji tylko `inProduction`, gdzie indziej wszystkie. Host produkcji z nowego `src/lib/production-host.ts` (`PRODUCTION_HOSTNAME`), który importuje też `analytics.ts` zamiast własnej stałej.

#### 2. Słowniki i `t()`

**File**: `src/i18n/messages/pl.ts`, `src/i18n/messages/en.ts`, `src/i18n/t.ts`

**Intent**: Polski jest źródłem kluczy. Angielski musi mieć ten sam kształt, więc brak klucza psuje typ. `t()` podstawia nazwane parametry i wybiera formę liczby mnogiej.

**Contract**:

- `pl.ts` eksportuje obiekt `as const` z kluczami wycinka:
  - `footer.howItWorks`, `footer.feedback`, `footer.opensInNewTab`;
  - `nav.allCards`;
  - `play.readInstruction`;
  - `language.switchLabel` (nazwa dostępna grupy przełącznika).
- `Messages` to typ kluczy z napisami. `en.ts` jest `satisfies Messages`.
- Wiadomość z liczbą mnogą to obiekt form `Intl.LDMLPluralRule → string`, wybierany przez `new Intl.PluralRules(tag).select(n)`.
- `t(language, key, params?)`. Parametr w napisie to `{name}`.
- Polskie wartości są dokładnie dzisiejszymi napisami (e2e ich szukają).

#### 3. Test kompletności

**File**: `src/i18n/messages.test.ts`

**Intent**: Czerwony test, gdy któryś język z `LANGUAGES` nie ma klucza, ma klucz nadmiarowy, ma pusty napis, gubi parametr `{x}` albo nie ma formy liczby mnogiej wymaganej przez `Intl.PluralRules` swojego tagu. Ten test jest zabezpieczeniem także dla plików, których nie pilnuje typ (np. gdy ktoś doda język do rejestru, a nie doda słownika).

**Contract**: Pętla po `LANGUAGES`, porównanie z `pl`. Jeden przypadek celowo psuje kopię słownika i sprawdza, że funkcja porównująca zwraca brakujący klucz (żywotność testu). Wycinek nie ma tekstu z liczbą mnogą, więc formy liczby mnogiej i ich wybór w `t()` sprawdza słownik-próbka istniejący tylko w teście (np. `pl`: „1 pole”, „2 pola”, „5 pól”, `en`: „1 field”, „2 fields”), bez dodawania klucza do aplikacji.

#### 4. Pamięć wyboru języka

**File**: `src/lib/language-choice.ts` (+ `language-choice.test.ts`)

**Intent**: Wybór języka zostaje na urządzeniu, zapisany tak jak aktywny profil.

**Contract**:

- Klucz `printo-kids:language`, surowy napis.
- `readLanguageChoice(storage)` zwraca `LanguageId | null` (nieznany, pusty albo wyjątek daje `null`).
- `writeLanguageChoice(storage, id)` zwraca `boolean`.
- Wstrzykiwany `storage` jak w `active-profile.ts`.

#### 5. Lista testów

**File**: `package.json`

**Intent**: Nowe testy muszą być na liście `test`, inaczej `test-script.test.ts` jest czerwony.

**Contract**: Dopisane `src/i18n/messages.test.ts`, `src/i18n/languages.test.ts` i `src/lib/language-choice.test.ts`.

### Success Criteria:

#### Automated Verification:

- `npm test` przechodzi, w tym nowe testy kompletności, rejestru i pamięci wyboru
- Usunięcie jednego klucza z `en.ts` daje błąd `npx astro check` i czerwony `messages.test.ts` (sprawdzone i cofnięte)
- `npm run lint` i `npm run depcruise` przechodzą

**Implementation Note**: Po zielonej weryfikacji automatycznej zatrzymaj się na potwierdzenie przed kolejną fazą. Przed PR fazy `/10x-impl-review`.

---

## Phase 2: Adresy i `<head>`

### Overview

Prefiks języka w adresie, polski alias bez prefiksu z przeniesieniem, `lang`, `hreflang` i canonical, linki z prefiksem i bramka produkcji.

### Changes Required:

#### 1. Middleware języka

**File**: `src/middleware.ts`, `src/lib/language-route.ts` (+ test)

**Intent**: Adres `/<język>/…` dostępnego języka obsługuje ta sama strona co adres bez prefiksu, z językiem w `locals`. Adres bez prefiksu to polski alias. Reguła rozbioru ścieżki jest czystą funkcją testowaną w `node --test`.

**Contract**:

- `parseLanguagePath(pathname, available)` zwraca `{ language, rest, prefixed }` albo `{ notFound: true }` dla prefiksu języka znanego, ale niedostępnego. Nieznany pierwszy segment to zwykła ścieżka.
- Middleware ustawia `context.locals.language` i `context.locals.languagePrefixed`, a przy prefiksie woła `next(rest)`. Potem jak dziś dokłada `X-Robots-Tag`.
- `App.Locals` dostaje typy w nowym `src/env.d.ts`. `locals` się tylko zmienia, nie podmienia (Astro rzuca `LocalsReassigned`); `locals` przechodzą przez rewrite, a `next(ścieżka)` nie uruchamia middleware drugi raz (`core/middleware/astro-middleware.js:22-33`).

#### 2. Layout: `lang`, `hreflang`, canonical, skrypt przeniesienia

**File**: `src/layouts/Layout.astro`, `src/lib/language-head.ts` (+ test)

**Intent**: Strona sama wie, w jakim jest języku. Wyszukiwarka widzi wersje językowe, a adres bez prefiksu wskazuje na `/pl/…` i przenosi na zapamiętany język.

**Contract**:

- Prop `lang` znika z `Layout`. Język bierze się z `Astro.locals.language`, a `<html lang>` dostaje `tag` języka.
- `rest` to `Astro.url.pathname`: po rewrite Astro pokazuje już ścieżkę bez prefiksu (`core/rewrites/handler.js:25-33`), a na aliasie to ta sama ścieżka. Oryginalny adres jest w `Astro.originPathname`, ale nie jest potrzebny, bo język i to, czy był prefiks, są w `locals`.
- `languageHead(language, rest, origin, available)` zwraca canonical (`origin + /<język> + rest`) i listę `alternate` (każdy dostępny język oraz `x-default` → `/pl…`).
- Na adresie bez prefiksu Layout wstawia skrypt `is:inline` z listą dostępnych języków (bez danych użytkownika).
- 18 stron przestaje podawać `lang="pl"`.

#### 3. Linki z prefiksem

**File**: `src/i18n/paths.ts` (+ test), `src/components/CardCatalog.astro`, `src/pages/how-it-works.astro`, `src/components/GeneratorShell.astro`, `src/components/SiteFooter.astro`, `src/lib/card-summary.ts` i jego użycie w `ProfileCorner.tsx`

**Intent**: Każdy link wewnętrzny prowadzi do tej samej strony w bieżącym języku, z prefiksem także dla polskiego.

**Contract**:

- `localizedPath(language, path)`: `("pl", "/maze") → "/pl/maze"`, `("pl", "/") → "/pl/"`, `("en", "/") → "/en/"`. Strona główna zawsze ze slashem na końcu: siedem asercji `toHaveURL(/\/$/)` (`catalog.spec.ts:68,90,106,229,267,612`, `how-it-works.spec.ts:41`) przechodzi tylko z `/pl/`.
- `CARD_KINDS[].href` zostaje bez prefiksu.
- `card-summary` dostaje język parametrem, a `card-summary.test.ts` oczekuje `/pl/maze` i podobnych.
- Jedyna oczekiwana zmiana e2e: `how-it-works.spec.ts:163` (`toHaveAttribute("href", /^\/[a-z-]+$/)`) przechodzi na `/^\/pl\/[a-z-]+$/`. `catalog.spec.ts:474-483` otwiera adresy z katalogu, więc `/pl/<karta>` musi dać prawdziwą stronę.
- W Astro język pochodzi z `Astro.locals`, w React z `useLanguage()` (faza 3) albo z propsa. W tej fazie React dostaje `pl` stałą `DEFAULT_LANGUAGE` i przechodzi na hook w fazie 3.

#### 4. Smoke

**File**: `scripts/smoke.mjs`

**Intent**: HTTP sprawdza nowe adresy, a stare przypadki zostają bez zmian.

**Contract**: Nowe sprawdzenia:

- `/pl/` i `/pl/maze` dają 200 z polskim zdaniem i `lang="pl"`;
- `/en/maze` daje 200 z `lang="en-GB"`, bo smoke nie biegnie na hoście produkcji;
- `/xx/maze` daje 404 ze stroną z treścią (nie pustą odpowiedź);
- `/maze` ma `rel="canonical"` na `/pl/maze`.

Linki katalogu (`a[data-card-title]`) prowadzą teraz do `/pl/…` i dalej muszą dać „i wydrukuj”.

### Success Criteria:

#### Automated Verification:

- `npm test` przechodzi z testami `language-route`, `language-head`, `paths` i zaktualizowanym `card-summary.test.ts`
- `npx astro check`, `npm run lint`, `npm run depcruise` i `npm run build` przechodzą
- `npm run smoke` przechodzi na lokalnym `npm run preview` (nowe i stare przypadki)
- Pełne e2e Chromium przechodzi z jedną wymienioną zmianą (`how-it-works.spec.ts:163`), bez innych zmian oczekiwanych adresów i tekstów

#### Manual Verification:

- Na lokalnym podglądzie `/en/maze` pokazuje kartę z `lang="en-GB"`, a w źródle strony są `hreflang` `pl`, `en` i `x-default`
- Po wpisaniu `en` do `printo-kids:language` adres `/maze` od razu przenosi na `/en/maze`, a `/pl/maze` zostaje po polsku

**Implementation Note**: Po zielonej weryfikacji automatycznej zatrzymaj się na ręczne potwierdzenie. Przed PR fazy `/10x-impl-review`.

---

## Phase 3: Przełącznik i wycinek dowodowy

### Overview

Rodzic przełącza język obok rogu profilu, a stopka, „Wszystkie karty” i nazwa dostępna głośnika idą z tłumaczeń.

### Changes Required:

#### 1. Język w wyspach

**File**: `src/hooks/useLanguage.ts`

**Intent**: Wyspy znają język strony bez nowego propsa na 16 stronach.

**Contract**: `useLanguage(): LanguageId` czyta `document.documentElement.lang`, mapuje tag na `LanguageId`, a nieznany tag daje `DEFAULT_LANGUAGE`. Wyspy są `client:only`, więc DOM jest dostępny przy pierwszym renderze.

#### 2. Przełącznik języka

**File**: `src/components/LanguageSwitch.tsx`, `src/components/ProfileCorner.tsx`, `src/components/CatalogProfileCorner.tsx`, `src/pages/how-it-works.astro`

**Intent**: Rodzic widzi obok rogu profilu przycisk drugiego języka. Wybór przenosi na tę samą stronę w innym języku i zapisuje się na urządzeniu.

**Contract**:

- Jeden przycisk-link 44 × 44 px z kodem drugiego języka („EN” na `/pl/…`, „PL” na `/en/…`) i nazwą dostępną w tamtym języku („English”, „Polski”, `lang` na elemencie). Przy trzecim języku (S-73) staje się małą listą; to nie jest zakres F-04.
- Kliknięcie robi `writeLanguageChoice`, potem idzie pod `localizedPath(drugi, ścieżka bez prefiksu)` z zachowaniem zapytania.
- Drugi język z `availableLanguages(location.hostname)`. Przy jednym dostępnym języku (produkcja) przycisku nie ma.
- Stoi na lewo od przycisku rogu profilu w jednym wierszu. Dziś róg to goły przycisk `absolute top-4 right-4 … sm:pointer-fine:fixed` (`ProfileCorner.tsx:325-337`) w kolumnie flex `CardPage.tsx:164-177`. Klasy pozycji (`absolute`, `top-4`, `right-4`, `z-40`, `sm:pointer-fine:fixed`, `print:hidden`) przechodzą na wspólny wiersz z `items-start`, żeby róg nie rozciągał się w pionie. Róg z najdłuższym imieniem (`max-w-48`) przesuwa się wtedy o 52 px w lewo i na 360 px nie wchodzi na „Wszystkie karty” (x 16–72).
- Muszą zostać zielone bez zmian: `phone-layout.spec.ts` (nachodzenie na Generuj i Drukuj, :362-374 nagłówek, :376-391 „Wszystkie karty”, :336-351 wysokość rogu 44–48 px na dotyku) oraz `catalog.spec.ts:441-451` i `:636-649`.
- Na „Jak to działa” (bez rogu) stoi w tym samym miejscu jako wyspa.
- Klasy przez `cn()`, kolory tylko z tokenów ról.

#### 3. Wycinek z tłumaczeń

**File**: `src/components/SiteFooter.astro`, `src/components/GeneratorShell.astro`, `src/components/PlaySpeakButton.tsx`

**Intent**: Dowód obu ścieżek, Astro (serwer) i React (wyspa). Na `/en/…` te napisy są po angielsku, na `/pl/…` dokładnie jak dziś.

**Contract**:

- Stopka i `title`/`aria-label` przycisku „Wszystkie karty” biorą `t(Astro.locals.language, …)`.
- `PlaySpeakButton` bierze `t(useLanguage(), "play.readInstruction")`.
- `ProfileCorner` podaje `profileCardGroups` język z `useLanguage()` zamiast `DEFAULT_LANGUAGE` (faza 2), żeby linki podsumowania profilu na `/en/…` prowadziły na `/en/…`.
- Nagłówek strony „Jak to działa” zostaje polski do S-72; współdzieli napis ze stopką, więc w S-72 przejdzie na ten sam klucz.

#### 4. E2E wersji językowych

**File**: `tests/e2e/language.spec.ts` (nowy)

**Intent**: Przeglądarka potwierdza, że cały mechanizm działa razem i nie psuje polskiego.

**Contract**: Przypadki:

- `/pl/` i `/en/` mają właściwe `lang` i `hreflang`;
- przełącznik z `/pl/maze` przenosi na `/en/maze` i stopka jest po angielsku;
- po powrocie na `/maze` strona przenosi na `/en/maze`, a po wyborze „Polski” `/maze` zostaje;
- zablokowany `localStorage` nie psuje strony;
- link podsumowania profilu na `/en/` zaczyna się od `/en/`;
- przycisk języka i róg profilu z najdłuższym imieniem nie nachodzą na siebie ani na przycisk „Wszystkie karty” na `phone-360` i `pixel-7`;
- przełącznik nie drukuje się (`emulateMedia print`).

### Success Criteria:

#### Automated Verification:

- `npm test`, `npx astro check`, `npm run lint`, `npm run depcruise` i `npm run build` przechodzą
- Nowy `language.spec.ts` przechodzi na wszystkich projektach Chromium
- Pełne e2e Chromium przechodzi; spec telefonów bez zmian oczekiwań

#### Manual Verification:

- Na telefonie (360 px) przełącznik obok rogu profilu da się stuknąć i nie zasłania Generuj ani Drukuj
- Na `/en/maze` stopka i podpowiedź „Wszystkie karty” są po angielsku, a reszta po polsku zgodnie z zakresem F-04

**Implementation Note**: Po zielonej weryfikacji automatycznej zatrzymaj się na ręczne potwierdzenie. Przed PR fazy `/10x-impl-review`.

---

## Phase 4: Język głosu głośnika

### Overview

`pickPolishVoice` zastępuje wybór głosu dla języka zdania polecenia.

### Changes Required:

#### 1. Wybór głosu

**File**: `src/lib/play/speech-voice.ts` (+ `speech-voice.test.ts`)

**Intent**: Ta sama reguła co dziś (najpierw lokalny, bez niego sieciowy, w obu najpierw kobiecy), tylko dla podanego języka.

**Contract**:

- `pickVoice(voices, language)` zwraca `VoiceLike | null`. Dopasowanie po pierwszym podtagu tagu języka (`pl`, `en`), z `_` jak dziś.
- Dla `en-GB` głos `en-GB` wygrywa z innymi `en-*` w tej samej puli.
- Kobiece i męskie imiona to tabela per język. Polska jest jak dziś, angielska minimalna (np. Libby, Sonia, Hazel, Serena, „Google UK English Female”), a jej rozbudowa idzie w S-72.
- Testy dzisiejszych przypadków przechodzą na `pickVoice(voices, "pl")` bez zmiany oczekiwań. Dochodzą przypadki `en`: brak głosu `en` daje `null`, a angielski głos nie jest wybierany dla `pl`.

#### 2. Hook i powłoka

**File**: `src/hooks/useInstructionSpeech.ts`, `src/components/PlayShell.tsx`

**Intent**: Głos wybiera się dla języka tekstu polecenia, nie strony. Dzięki temu do S-72 polskie zdanie na `/en/…` czyta polski głos.

**Contract**:

- Prop `speech` w `PlayShell` dostaje `language: LanguageId`. W F-04 wszyscy wywołujący podają `"pl"`, a S-72 poda język tłumaczenia.
- Hook przyjmuje język i buduje `getSnapshot` jako domknięcie dla tego języka (`useSyncExternalStore`).
- `utterance.lang = voice.lang` jak dziś.
- Bez głosu danego języka przycisku nie ma.

#### 3. E2E głośnika

**File**: `tests/e2e/play-speaker.spec.ts`, `tests/e2e/speech-mock.ts`

**Intent**: Dzisiejsze przypadki zostają, a dochodzi jeden językowy.

**Contract**: Mock przyjmuje listę głosów z językami. Nowy przypadek: na `/en/sudoku` z samym polskim głosem głośnik jest i czyta `lang: "pl-PL"`, a z samym angielskim głosem go nie ma. Na `/en/…` głośnik nazywa się „Read the instruction” (faza 3), więc test szuka go po `t("en", "play.readInstruction")`, a nie po `SPEAKER` z `speech-mock.ts`.

### Success Criteria:

#### Automated Verification:

- `npm test` przechodzi, w tym `speech-voice.test.ts` z przypadkami `pl` i `en`
- `play-speaker.spec.ts` przechodzi na projekcie `chromium` (spec pomija pozostałe), z nowym przypadkiem językowym
- `npx astro check`, `npm run lint` i `npm run depcruise` przechodzą

#### Manual Verification:

- Na prawdziwym telefonie głośnik na `/pl/sudoku` i `/en/sudoku` czyta polecenie polskim głosem, drugie stuknięcie przerywa

**Implementation Note**: Po zielonej weryfikacji automatycznej zatrzymaj się na ręczne potwierdzenie. Przed PR fazy `/10x-impl-review`.

---

## Phase 5: Dokumenty i regresja

### Overview

Reguła „polski głos” staje się regułą języka polecenia, zasady wersji językowych trafiają do PRD jako reguła obowiązująca, a polska wersja przechodzi pełną regresję z drukiem.

### Changes Required:

#### 1. AGENTS.md

**File**: `AGENTS.md`

**Intent**: Twarde zasady mówią o głosie języka polecenia i o wyborze języka, który zostaje na urządzeniu.

**Contract**:

- Linia 8 (głośnik): „with a network voice (when the device has no local voice for the instruction's language)”.
- Linia 7 dopisuje, że wybór języka jest danymi na urządzeniu i nie idzie nigdzie.
- W „Structure and conventions” jedna linia: teksty interfejsu przez `t()` z `src/i18n/`, polski jest źródłem kluczy, a nowy język wymaga wszystkich kluczy (test kompletności).

#### 2. PRD i indeks

**File**: `context/foundation/prd.md` (sekcje z grepa: US ekranu ok. :775, FR-064 ok. :1111, NFR ok. :1134, BL „Karty na ekranie” ok. :1645), `context/foundation/prd-index.md`

**Intent**: PRD mówi o głosie języka polecenia i ma krótką sekcję o wersjach językowych z regułami z `decisions.md`, bez historii.

**Contract**:

- Zdania o „polskim głosie” są przepisane na „głos języka polecenia”.
- Nowy FR (kolejny numer) i sekcja BL „Wersje językowe”: adresy z prefiksem i polski alias, wybór na urządzeniu, język w przygotowaniu niewidoczny na produkcji, reguły waluty, zegara, odmiany i kolejności oraz głos.
- Kolejność alfabetyczna (wiersze ok. :176, :224, :401, :527) brzmi „alfabetycznie w języku strony”.
- Na końcu tylko krótkie odwołanie „(decyzja 2026-12-21, GitHub 699)”.
- `prd-index.md`: zasada o głośniku (:20) przepisana, nowa linia zasady o języku i wiersz w „Tematy przekrojowe”.

#### 3. Słownik

**File**: `context/domain/glossary.md`

**Intent**: Wiersz „Głośnik” mówi o głosie języka polecenia i `pickVoice`. Pojęcia F-04 dodane w planowaniu dostają nazwy z kodu, jakie faktycznie powstały.

**Contract**: Wiersz „Głośnik” i sekcja „Wersje językowe” zgodne z kodem. „Głośnik”: głos języka polecenia przez `pickVoice`, kolejność: najpierw z urządzenia, potem w puli region tagu (en-GB przed innymi en-*), potem kobiecy, potem pierwszy z listy (decyzja 2026-12-21); nazwa dostępna przycisku idzie za językiem strony.

#### 4. Pozostałe dokumenty z regułą polskiego głosu

**File**: `context/foundation/test-plan.md` (ryzyko 25, ok. :63), `context/foundation/roadmap.md` (ok. :77), `.github/PULL_REQUEST_TEMPLATE/release.md` (linia głośnika)

**Intent**: Żaden dokument w mocy nie opisuje starej reguły „tylko polski głos” ani `pickPolishVoice`.

**Contract**: Test-plan i roadmapa mówią o głosie języka polecenia i `pickVoice`. Lista wydania sprawdza głośnik także na `/en/sudoku` (polski głos czyta polskie polecenie).

#### 5. Regresja

**Intent**: Dowód, że polski działa bez zmian.

**Contract**: Pełne e2e Chromium, smoke i ręczny druk A4 polskich kart.

### Success Criteria:

#### Automated Verification:

- Grep `polsk` i `pickPolishVoice` w `AGENTS.md`, `prd-index.md`, `prd.md`, `test-plan.md`, `roadmap.md` i wierszu „Głośnik” słownika nie znajduje reguły „polskiego głosu”
- Pełny job `ci` lokalnie: `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, `npm run build`
- `npm run smoke` i pełne e2e Chromium przechodzą

#### Manual Verification:

- Druk z `/pl/maze`, `/pl/sudoku` i `/pl/shadows` (Chrome i Safari): jedna strona A4, margines 10 mm, bez przełącznika na kartce
- Staging po wdrożeniu: `/en/maze` działa i zwraca `X-Robots-Tag: noindex`
- Produkcja po wydaniu: `/en/maze` daje 404, przełącznika nie ma, a w `<head>` jest tylko `hreflang` `pl` i `x-default`

**Implementation Note**: Ostatnia faza. Przed PR `/10x-impl-review`, a ręczne punkty o stagingu i produkcji odhacza się po wdrożeniach.

---

„Pełne e2e Chromium” w kryteriach to `npx playwright test` na projektach `chromium`, `phone-360`, `pixel-7`, `tablet-768`, z `E2E_PORT` na wolnym porcie (`playwright.config.ts` inaczej użyje serwera z innego checkoutu). „Spec telefonów” to `phone-settings-rows` i `phone-toggle-align`. „Prawdziwy telefon” to iPhone albo Android.

## Testing Strategy

### Unit Tests:

- Kompletność słowników: klucze, puste napisy, parametry, formy liczby mnogiej per tag; żywotność na zepsutej kopii.
- `availableLanguages`: host produkcji i inne hosty.
- `parseLanguagePath`:
  - `/`, `/pl`, `/pl/`, `/en/maze`, `/en/maze/`, `/xx/maze`;
  - `/en/maze` przy niedostępnym `en`;
  - `/plmaze` (nie jest prefiksem).
- `languageHead`: canonical, `alternate` i `x-default` dla aliasu i dla prefiksu.
- `localizedPath` i `card-summary` z prefiksem.
- `language-choice`: nieznana wartość, pusta wartość, wyjątek pamięci.
- `pickVoice`: dzisiejsze przypadki dla `pl` bez zmian oraz `en`, `en-GB` przed `en-US` i brak głosu.

### Integration Tests:

- `language.spec.ts` (faza 3) i nowy przypadek w `play-speaker.spec.ts` (faza 4).
- Smoke z nowymi adresami (faza 2).
- Pełne dzisiejsze e2e jako regresja polskiego po każdej fazie od 2.

### Manual Testing Steps:

1. Otwórz `/maze` z pustą pamięcią: polska karta, adres bez zmian.
2. Przełącz na English: adres `/en/maze`, stopka po angielsku.
3. Otwórz `/`: od razu `/en/`. Przełącz na Polski, otwórz `/`: zostaje polski.
4. Wydrukuj `/pl/maze` i `/en/maze`: jedna strona A4, bez przełącznika.
5. Telefon 360 px: przełącznik, róg profilu i „Wszystkie karty” bez nachodzenia.

## Performance Considerations

Rewrite w middleware to jedno dodatkowe dopasowanie ścieżki na żądanie. Skrypt przeniesienia ma kilka linii, działa przed malowaniem i tylko na adresach bez prefiksu.

## Migration Notes

- Nie ma migracji danych. Nowy klucz `printo-kids:language` jest opcjonalny, a jego brak oznacza polski.
- Stare linki (`/maze`, `/labirynt`) działają dalej jako polski alias.
- Wycofanie fazy 2 przywraca same adresy bez prefiksu.

## References

- Research: `context/changes/i18n-foundation/research.md`
- Decyzje: `context/changes/i18n-foundation/decisions.md`
- Issue: GitHub drpc1/printo-kids#699; roadmapa F-04 i S-72 w `context/foundation/roadmap.md`
- Wzorzec pamięci: `src/lib/active-profile.ts`
- Wzorzec rozpoznania hosta produkcji: `src/lib/analytics.ts:1-17`
- Badanie głośnika: `context/archive/2026-12-20-gh683-glosnik-polecenia/research.md`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Rejestr języków i tłumaczenia

#### Automated

- [x] 1.1 `npm test` przechodzi, w tym nowe testy kompletności, rejestru i pamięci wyboru — 916ee57d
- [x] 1.2 Usunięcie jednego klucza z `en.ts` daje błąd `npx astro check` i czerwony `messages.test.ts` (sprawdzone i cofnięte) — 916ee57d
- [x] 1.3 `npm run lint` i `npm run depcruise` przechodzą — 916ee57d

### Phase 2: Adresy i `<head>`

#### Automated

- [x] 2.1 `npm test` przechodzi z testami `language-route`, `language-head`, `paths` i zaktualizowanym `card-summary.test.ts` — 28c7e586
- [x] 2.2 `npx astro check`, `npm run lint`, `npm run depcruise` i `npm run build` przechodzą — 28c7e586
- [x] 2.3 `npm run smoke` przechodzi na lokalnym `npm run preview` (nowe i stare przypadki) — 28c7e586
- [x] 2.4 Pełne e2e Chromium przechodzi z jedną wymienioną zmianą (`how-it-works.spec.ts:163`), bez innych zmian oczekiwanych adresów i tekstów — 28c7e586

#### Manual

- [x] 2.5 Na lokalnym podglądzie `/en/maze` pokazuje kartę z `lang="en-GB"`, a w źródle strony są `hreflang` `pl`, `en` i `x-default` — 28c7e586
- [x] 2.6 Po wpisaniu `en` do `printo-kids:language` adres `/maze` od razu przenosi na `/en/maze`, a `/pl/maze` zostaje po polsku — 28c7e586

### Phase 3: Przełącznik i wycinek dowodowy

#### Automated

- [x] 3.1 `npm test`, `npx astro check`, `npm run lint`, `npm run depcruise` i `npm run build` przechodzą — 4f7833f4
- [x] 3.2 Nowy `language.spec.ts` przechodzi na wszystkich projektach Chromium — 4f7833f4
- [x] 3.3 Pełne e2e Chromium przechodzi; spec telefonów bez zmian oczekiwań — 4f7833f4

#### Manual

- [x] 3.4 Na telefonie (360 px) przełącznik obok rogu profilu da się stuknąć i nie zasłania Generuj ani Drukuj — 4f7833f4
- [x] 3.5 Na `/en/maze` stopka i podpowiedź „Wszystkie karty” są po angielsku, a reszta po polsku zgodnie z zakresem F-04 — 4f7833f4

### Phase 4: Język głosu głośnika

#### Automated

- [x] 4.1 `npm test` przechodzi, w tym `speech-voice.test.ts` z przypadkami `pl` i `en` — 37d21528
- [x] 4.2 `play-speaker.spec.ts` przechodzi na projekcie `chromium` (spec pomija pozostałe), z nowym przypadkiem językowym — 37d21528
- [x] 4.3 `npx astro check`, `npm run lint` i `npm run depcruise` przechodzą — 37d21528

#### Manual

- [x] 4.4 Na prawdziwym telefonie głośnik na `/pl/sudoku` i `/en/sudoku` czyta polecenie polskim głosem, drugie stuknięcie przerywa

### Phase 5: Dokumenty i regresja

#### Automated

- [x] 5.1 Grep `polsk` i `pickPolishVoice` w `AGENTS.md`, `prd-index.md`, `prd.md`, `test-plan.md`, `roadmap.md` i wierszu „Głośnik” słownika nie znajduje reguły „polskiego głosu” — 8383aee4
- [x] 5.2 Pełny job `ci` lokalnie: `npm run lint`, `npm run depcruise`, `npm test`, `npx astro check`, `npm run build` — 8383aee4
- [x] 5.3 `npm run smoke` i pełne e2e Chromium przechodzą — 8383aee4

#### Manual

- [ ] 5.4 Druk z `/pl/maze`, `/pl/sudoku` i `/pl/shadows` (Chrome i Safari): jedna strona A4, margines 10 mm, bez przełącznika na kartce
- [x] 5.5 Staging po wdrożeniu: `/en/maze` działa i zwraca `X-Robots-Tag: noindex`
- [ ] 5.6 Produkcja po wydaniu: `/en/maze` daje 404, przełącznika nie ma, a w `<head>` jest tylko `hreflang` `pl` i `x-default`
