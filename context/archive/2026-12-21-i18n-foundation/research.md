---
date: 2026-12-21T00:00:00+01:00
researcher: Claude (Opus 5.5)
git_commit: b585cd3e75c4731e4413632bda67094948d2dd8f
branch: claude/i18n-foundation-73fdc2
repository: drpc1/printo-kids
topic: "F-04 i18n-foundation: co w kodzie trzeba ruszyć, żeby aplikacja miała wybór języka, adresy per język, strukturę tłumaczeń z testem kompletności i jeden wycinek jako dowód"
tags: [research, i18n, routing, layout, speech, storage, F-04]
status: complete
last_updated: 2026-12-21
last_updated_by: Claude (Opus 5.5)
---

# Research: fundament wielojęzyczności (F-04, GitHub 699)

**Git Commit**: b585cd3e · **Branch**: claude/i18n-foundation-73fdc2 · **Repository**: drpc1/printo-kids

## Research Question

Jak dziś działają adresy, `<head>`, indeksowanie, zapis na urządzeniu, teksty, reguły zależne od języka i głośnik, żeby zaplanować minimalny fundament: wybór języka zapamiętany na urządzeniu, osobne adresy z `lang` i `hreflang` (staging dalej `noindex`), strukturę tłumaczeń z czerwonym testem kompletności i jeden wycinek aplikacji jako dowód. Polski bez zmian, e2e i druk A4 zielone.

## Summary

- Nie ma żadnego mechanizmu języka: brak `i18n` w `astro.config.mjs` (`astro.config.mjs:10-24`), brak biblioteki i18n w `package.json`, brak `Intl.*` i `toLocaleString` w `src`. Polski jest wpisany na sztywno w pięciu wywołaniach sortowania i zmiany wielkości liter (`src/lib/cards.ts:195`, `src/lib/child-profiles.ts:54-55,251`, `src/lib/symmetry/templates.ts:79`).
- Jest jeden layout `src/layouts/Layout.astro`. Ma propsy `title` i `lang` z domyślnym `lang = "en"` (`Layout.astro:11`), a każda z 18 stron podaje `lang="pl"` sama (np. `src/pages/maze.astro:8`). W `<head>` nie ma opisu, canonical ani `hreflang` (`Layout.astro:20-27`).
- 18 stron to statyczne pliki `.astro` bez tras dynamicznych. 16 adresów kart pochodzi z jednego źródła: `CARD_KINDS[].href` w `src/lib/cards.ts:34-190`. Poza tym są trzy twarde linki: `href="/"` w `GeneratorShell.astro:17` i `how-it-works.astro:65` oraz `href="/how-it-works"` w `SiteFooter.astro:9`.
- `noindex` na stagingu nadaje middleware dla każdej odpowiedzi (`src/middleware.ts:5-10`, `src/lib/robots.ts:1-3`, zmienna `ENVIRONMENT` z `wrangler.jsonc`). Ścieżka adresu nie ma na to wpływu, więc nowe adresy `/en/...` dostaną nagłówek bez zmian.
- Astro 7.3.2 (z `node_modules` głównego checkoutu) ma `context.rewrite()` w middleware i `i18n.routing: "manual"` (`node_modules/astro/dist/core/config/schemas/base.d.ts:281`). Prefiks języka da się więc obsłużyć w middleware bez kopiowania 18 stron.
- Na urządzeniu zapisują się cztery klucze `localStorage`, każdy z własnym małym modułem, wstrzykiwanym `storage` i try/catch (`src/lib/active-profile.ts:1-29` to wzorzec dla surowego napisu). Nie ma ciasteczek. Wyspy czytające pamięć są `client:only`, więc tekst Astro renderowany na serwerze nie zna wyboru z `localStorage`. Język musi więc wynikać z adresu.
- Polski tekst jest w ok. 144–170 plikach `src` (szacunek z grepa polskich znaków, z komentarzami). Najmniejszy wycinek dowodowy to stopka i przycisk „Wszystkie karty”: 3 napisy plus jeden powtórzony, renderowane w Astro i niedrukowane (`SiteFooter.astro:8-14`, `GeneratorShell.astro:16-19,106`).
- Głośnik dopuszcza tylko głos polski: `pickPolishVoice` (`src/lib/play/speech-voice.ts:9-46`). Bez głosu przycisku nie ma (`src/components/PlayShell.tsx:227-236`). Nazwa dostępna „Przeczytaj polecenie” jest wpisana na sztywno (`src/components/PlaySpeakButton.tsx:14`).
- Reguły kart zależne od języka są skupione w kilku miejscach:
  - waluta: domyślne `pln` (`src/lib/money/currencies.ts:16`) i twarde `currency: "pln"` w silniku (`src/lib/money/engine.ts:31,49`);
  - pora dnia zegara: polskie słowa (`src/lib/clock/levels.ts:143-154`), format `7:30` (`src/lib/clock/card.ts:49-52`), domyślnie 12 h (`src/lib/card-settings.ts:197`);
  - odmiana: jedyna reguła liczby mnogiej jest w `src/lib/sudoku/levels.ts:43-48`, a w pieniądzach jest wybór liczby pojedynczej i mnogiej (`src/lib/money/levels.ts:83-84`);
  - dyktando i kodowanie używają strzałek i cyfr, bez liter (`src/lib/dictation/sheet.ts:34-44`).

## Detailed Findings

### Adresy i strony

- `output: "server"` (`astro.config.mjs:11`). Przekierowania to `/labirynt`, `/symetria`, `/sekwencje` i `/dyktando` (`astro.config.mjs:12-17`), a smoke sprawdza dla nich 301 (`scripts/smoke.mjs:76-99`).
- Strony: `/`, `/how-it-works` i 16 stron kart. Każda strona karty ma ok. 8 linii: `Layout` + `GeneratorShell` z polskim opisem wpisanym w stronę (`src/pages/maze.astro:7-11`).
- `cardPageTitle(id)` zwraca `PrintoKids - <tytuł>` (`src/lib/cards.ts:206`). Tytuły, opisy, umiejętności (`cards.ts:6-12`) i `ON_SCREEN_TAG`/`ON_SCREEN_SWITCH` (`cards.ts:216-217`) są w tym samym pliku.
- `kind.href` czytają trzy miejsca: `CardCatalog.astro:52`, `how-it-works.astro:104` i `card-summary.ts:46,51` (dalej `ProfileCorner.tsx:594,614`). Przy prefiksie języka to są trzy punkty, które muszą dostać adres z prefiksem. `card-summary.test.ts` pinuje gołe adresy (`:43,110,143`).
- `trailingSlash` nie jest ustawiony, więc obowiązuje domyślne `"ignore"`. `site` też nie jest ustawiony, a `@astrojs/sitemap` jest wpięty (`astro.config.mjs:18`). Wniosek, nie sprawdzony buildem: bez `site` mapa strony się nie generuje. Nie ma `public/robots.txt`.
- `PlayShell.tsx:125,130` robi `pushState` tylko ze stanem i bez zmiany adresu, więc prefiks go nie dotyczy.

### Indeksowanie i analityka

- `X-Robots-Tag: noindex, nofollow` dostaje każda odpowiedź, gdy `ENVIRONMENT === "staging"` (`src/middleware.ts:7-8`, `src/lib/robots.ts:1-3`, test `src/lib/robots.test.ts`). Nowy middleware języka trzeba złożyć z tym (`sequence()` albo jedna funkcja), a nie go zastąpić.
- Beacon analityki zależy od hosta i środowiska, nie od ścieżki (`src/lib/analytics.ts:11-17`), więc `/en/` go nie zmienia.

### Testy zależne od adresu i polskiego tekstu

- Smoke odwiedza `/` i 6 stron kart oraz `/how-it-works`, za każdym razem z dokładnym polskim zdaniem (`scripts/smoke.mjs:5-11,27-75`). Każdy link katalogu `a[data-card-title]` musi dać stronę z „i wydrukuj” (`:100-116`).
- E2E ma 76–77 specyfikacji w `tests/e2e`. Około 40 asercji `toHaveURL` jest zakotwiczonych `$` na gołych ścieżkach (najwięcej w `catalog.spec.ts:38-612`). `catalog.spec.ts:472,482` pinuje tytuły. Żaden test nie sprawdza `<html lang>`.
- `play-speaker.spec.ts:194,217,286` sprawdza `lang: "pl-PL"` wypowiedzi. Mock głosów jest w `tests/e2e/speech-mock.ts`.
- Polskie nazwy dostępne w selektorach: „Generuj” pojawia się w 71 plikach, „Drukuj” w 34, „Jak to działa” w 12, „Wszystkie karty” w 3.
- `npm test` ma jawną listę plików (`package.json:36`). `src/lib/test-script.test.ts:27-37` jest czerwony, gdy plik testu pod `src` albo `scripts` nie jest na liście. Każdy nowy test trzeba więc dopisać do `package.json`.

### Zapis na urządzeniu

| Klucz                        | Moduł                                   | Kształt                                                |
| ---------------------------- | --------------------------------------- | ------------------------------------------------------ |
| `printo-kids:active-profile` | `src/lib/active-profile.ts:1-29`        | surowy napis, pusty albo wyjątek daje `null`           |
| `printo-kids:last-used`      | `src/lib/last-used.ts:3-58`             | JSON `{character, cards}`, walidacja listą dozwolonych |
| `printo-kids:child-profiles` | `src/lib/child-profiles.ts:6-80`        | JSON `{profiles}`                                      |
| `printo-kids:own-image`      | `src/lib/sheet/own-image-store.ts:4-34` | JSON `{href}` z regexem data-URL                       |

- Konwencja: wstrzykiwany interfejs `getItem`/`setItem`, try/catch, a zablokowana pamięć daje wartość domyślną albo `false`. Nie ma wspólnego pomocnika.
- Nie ma `document.cookie` ani `Astro.cookies`. Wyspy React czytające pamięć są `client:only` (`src/lib/sheet/print-contract.test.ts:185,209`).
- Wniosek: wybór z `localStorage` nie zmieni tekstu wyrenderowanego przez Astro na serwerze. Serwer zna język tylko z adresu albo z ciasteczka. Ciasteczko wysyła się do serwera aplikacji, co jest nowym przepływem danych względem zasady „zostaje na urządzeniu”.

### Teksty

- Szacunek z grepa: w `src` jest 311 plików `.ts/.tsx/.astro` poza testami. Polskie znaki ma 170 z nich, w literałach 144 (ok. 819 linii). Napisy bez polskich znaków („Generuj”, „Logika”) nie są w tej liczbie.
- Obszary i reprezentatywne pliki:
  - katalog: `index.astro:15`, `CardCatalog.astro:16,18`;
  - karty: `cards.ts`;
  - „Jak to działa”: `how-it-works.astro:14-70`;
  - poziomy: `src/lib/*/levels.ts`, `card-summary.ts:36,216,221`;
  - profil: `ProfileCorner.tsx`, `RememberedNote.tsx`;
  - okna: `ReprintDialog.tsx:31-38`, `PlayLeaveDialog.tsx:25-33`;
  - pasek: `GenerateButton.tsx:30`, `CardPage.tsx:15,206,217`;
  - polecenia drukowane: `src/lib/<karta>/sheet.ts`, `src/lib/sheet/card-instructions.ts`;
  - zdania ekranowe: `screenInstruction` w `money/sheet.ts:57`, `odd-one-out/sheet.ts:43`, `size-order/sheet.ts:25`, `coding/levels.ts:130-171`, `number-maze/levels.ts:28-121`;
  - postacie: `src/lib/sheet/character.ts:30-132`;
  - podpisy obrazków: `src/lib/shadows/pictures/*.data.ts`.
- Długość polecenia na A4 liczy `src/lib/sheet/plain-instruction.ts`, a dymek `src/lib/sheet/speech.ts` (test `speech.test.ts`). To miejsce, gdzie dłuższy tekst innego języka wpływa na druk. F-04 tego nie rusza, bo wycinek dowodowy się nie drukuje.

### Kandydaci na wycinek dowodowy

| Wycinek                                        | Napisy           | Render         | Druk                 | Ryzyko dla testów                                                                                |
| ---------------------------------------------- | ---------------- | -------------- | -------------------- | ------------------------------------------------------------------------------------------------ |
| A: stopka + „Wszystkie karty”                  | 3 + 1 powtórzony | Astro (serwer) | `print:hidden`       | nazwy dostępne po polsku się nie zmieniają; `how-it-works.spec.ts:197,201`                       |
| B: nagłówek katalogu + chipy                   | ok. 10           | Astro + skrypt | brak                 | etykiety umiejętności są związane z polskim sortowaniem (`cards.ts:195`, `cards.test.ts:22,109`) |
| C: pasek Generuj/Drukuj i okno ponownego druku | ok. 9            | React          | obok przepływu druku | 71 i 34 pliki e2e                                                                                |

Wycinek A jest najtańszy i nie dotyka druku. Do udowodnienia ścieżki React wystarczy jeden napis wyspy, nazwa dostępna głośnika „Przeczytaj polecenie” (`PlaySpeakButton.tsx:14`): dotyka głośnika, który i tak dostaje parametr języka.

### Głośnik

- `pickPolishVoice` (`speech-voice.ts:35-46`):
  - bierze głosy z `lang` zaczynającym się od `pl`, także `pl_PL` (`:9-11`);
  - najpierw lokalne, bez nich sieciowe;
  - w tej puli wygrywa najniższa ranga płci z polskich imion (`:18-27`).
- `useInstructionSpeech` (`src/hooks/useInstructionSpeech.ts`):
  - `available` liczy przez `useSyncExternalStore(subscribeVoices, hasPolishVoice, () => false)` (`:62`);
  - przy każdym stuknięciu wybiera głos od nowa i ustawia `utterance.lang = voice.lang` (`:99-100`).
- Testy:
  - `src/lib/play/speech-voice.test.ts` (reguły);
  - `tests/e2e/play-speaker.spec.ts:252` (bez polskiego głosu nie ma przycisku), `:283` (sam głos sieciowy).
- Do parametryzacji:
  - `pickVoice(voices, language)` z prefiksem BCP-47 i tablicą imion kobiecych per język;
  - hook dostaje `language` i robi z niego domknięcie dla `getSnapshot`.
- Wcześniejsze ustalenie z badania głośnika (`context/archive/2026-12-20-gh683-glosnik-polecenia/research.md:98-103`): samo `lang` nie wybiera głosu, a Safari i Chrome na Androidzie potrafią czytać polski angielskim głosem. Głos trzeba więc wybrać jawnie, co dotyczy każdego języka.

### Reguły kart zależne od języka (stan dziś)

- **Pieniądze:**
  - waluty `pln`/`eur`/`usd` (`money/currencies.ts:2`), domyślna `pln` (`:16`, `card-settings.ts:25,291`);
  - silnik ma na sztywno `currency: "pln"` (`money/engine.ts:31,49`);
  - kwoty są tylko całe, bez groszy (`currencies.ts:37-41`);
  - na monetach i banknotach złotych jest sama liczba, a € i $ mają znak (`MoneyPile.tsx:22-24`);
  - opisy poziomów składają polskie frazy (`money/levels.ts:64-89`).
- **Zegar:**
  - przełącznik 24 h jest domyślnie wyłączony (`card-settings.ts:197`), a bez niego godziny to 1–12 (`clock/levels.ts:162-163`);
  - pora dnia to polskie słowa i zakresy godzin (`clock/levels.ts:143-154`, `clock/card.ts:54-62`), a jej wysokość rezerwuje układ (`clock/layout.ts:182-234`);
  - format to `7:30` / `19:05` (`clock/card.ts:49-52`);
  - nie ma AM/PM.
- **Dyktando i kodowanie:** strzałki i cyfry, np. `3 →` (`dictation/sheet.ts:34-44`, `coding/levels.ts:90,141`). Treść karty nie zależy od języka, zależy tylko polecenie i opisy poziomów.
- **Odmiana:**
  - liczba mnoga pól w sudoku (`sudoku/levels.ts:43-48`) i moneta/monety w pieniądzach (`money/levels.ts:83-84`);
  - wiek jest wpisany gotowymi odmienionymi napisami („3 lata”, „5 lat”) w `maze`, `sequence`, `symmetry` i `dictation` `levels.ts`.
- **Kolejność alfabetyczna:** katalog, profile, kategorie i wiersze „Jak to działa” sortują się po polsku (miejsca wyżej). PRD mówi o tym w wierszach 176, 224, 401 i 527 (grep).

### Dokumenty z regułą „tylko polski”

- `AGENTS.md:8`: głos sieciowy, „when the device has no local Polish one”.
- `context/foundation/prd-index.md:20`: „polskim głosem przeglądarki”.
- `context/domain/glossary.md`, wiersz „Głośnik”: „polskim głosem przeglądarki… bez polskiego głosu go nie ma”.
- `context/foundation/prd.md` (grep): wiersze 775, 1111 (FR-064), 1134 (NFR) i 1645 (BL „Karty na ekranie”) o polskim głosie, a 176, 224, 401 i 527 o polskiej kolejności alfabetycznej.

## Historical Context (from prior changes)

- `context/archive/2026-10-27-english-card-urls/change.md`: adresy kart przeszły na angielskie (`/maze`…) ze starymi polskimi jako przekierowania, a „napisy na kartach zostają po polsku”. Adresy kart są więc już neutralne językowo i nadają się pod prefiks.
- `context/archive/2026-10-31-s32-how-does-it-work/plan.md:35`: „bez wersji językowych poza polską”. Ta decyzja przestaje obowiązywać w M-9.
- `context/archive/2026-12-20-gh683-glosnik-polecenia/research.md:98-103`: głos wybiera się jawnie, samo `lang` nie wystarcza.
- Notatka pamięci użytkowniczki (2026-12-16) mówi, że pierwszy język to angielski UK i międzynarodowy na A4, a US i format Letter później; płatności idą osobnym, późniejszym kamieniem. Notatka pamięci jest kontekstem rozmów, a nie artefaktem repo, więc plan traktuje ją jako przesłankę do potwierdzenia.
- Komentarz w issue 699 (owner): francuski jest szóstym językiem, wariant z Francji, ze spacją przed `:` `?` `!`, cudzysłowami « » i formatem liczb i walut.

## Related Research

- `context/archive/2026-12-20-gh683-glosnik-polecenia/research.md`

## Open Questions

- Czy Astro bez `site` pomija mapę strony: wniosek nie sprawdzony buildem, ważny dla `hreflang` i absolutnych adresów `alternate`.
- `context.rewrite()` na adapterze Cloudflare z `output: "server"`: API jest w typach Astro 7.3.2, a działanie z workerd plan sprawdza pierwszym krokiem (test smoke `/en/` i `/en/maze`).
- Worktree nie ma własnego `node_modules`. Wersje odczytano z głównego checkoutu (`../../../node_modules`).
