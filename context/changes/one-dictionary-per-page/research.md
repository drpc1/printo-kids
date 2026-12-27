---
date: 2026-12-27T12:32:50+01:00
researcher: Claude Code
git_commit: 0af6b6b4bec89d1a06b9cdc57f4b8933cd0fc539
branch: claude/awesome-wing-9b6f3e
repository: printo-kids
topic: "Jak wysyłać do przeglądarki tylko słownik języka strony"
tags: [research, i18n, bundle, astro, cloudflare]
status: complete
last_updated: 2026-12-27
last_updated_by: Claude Code
last_updated_note: "Pomiar po wdrożeniu"
---

# Research: jak wysyłać do przeglądarki tylko słownik języka strony

## Pytanie

Jak sprawić, żeby strona pobierała tylko teksty swojego języka, a `t()` zostało synchroniczne w komponentach, modułach układu, testach Node i skryptach? Które z 2–3 rozwiązań wybrać?

## Podsumowanie

- Polecam **słownik wpisany w stronę przez serwer**: mały skrypt w `<head>` podaje teksty jednego języka, a `t()` w przeglądarce czyta je stamtąd. Prototyp w kopii poza repo przeszedł build i sprawdzone testy e2e.
- `/maze` spada z 177 792 do 165 604 B gzip (HTML i JS razem), czyli o 6,9%. `/how-it-works` spada ze 124 165 do 111 513 B, czyli o 10,2%.
- Koszt: teksty (ok. 5,6 KB gzip) idą z każdą odsłoną, bo HTML nie jest trzymany w pamięci przeglądarki. Dziś ok. 17,8 KB słowników pobiera się raz i zostaje w pamięci podręcznej. Od czwartej odsłony z rzędu suma jest więc większa niż dziś przy czterech językach.
- Wariant bez tego kosztu to osobny plik z tekstami, o jeden adres i jedno żądanie więcej. Przejście na niego później zmienia tylko `Layout.astro` i dodaje endpoint.

## Ustalenia

### Skąd się biorą wszystkie języki

- `src/i18n/t.ts:3-9` importuje statycznie cztery słowniki do `MESSAGES`, a `t()` (`src/i18n/t.ts:13-17`) wybiera język w czasie działania, więc bundler nie może nic wyciąć.
- Cały tekst trafia do jednego wspólnego pliku `paths.*.js` (69 047 B). Tylko w nim był niemiecki tekst próbny po `npm run build`.
- Jeden słownik ma 361 kluczy, 16,4–17,3 KB surowo i 5,3–5,7 KB gzip.
- Słowniki stron (`src/i18n/page-text.ts`) są tylko na serwerze, pilnuje tego reguła `page-texts-only-on-server`.

### Kto woła `t()` w przeglądarce

- Wszystkie wyspy w `src/pages/` są `client:only="react"` (17 stron kart i katalogu oraz przełącznik w `how-it-works.astro:70`). Serwer nie renderuje ich tekstu, więc **nie ma hydratacji, która mogłaby się różnić**.
- `src/components/CardCatalog.astro:128-134` ma dodatkowo zwykły `<script>`, który woła `t()` obok wyspy profilu.
- Język w przeglądarce pochodzi z `<html lang>` (`src/hooks/useLanguage.ts:8-11`). Serwer bierze go z `Astro.locals.language` (`src/middleware.ts:15`). Adres bez prefiksu daje polski.
- Każde z 309 wywołań w `src` (poza testami) ma postać `t(language, …)`. Wyjątkiem są dwa domyślne parametry `t(DEFAULT_LANGUAGE, "dialog.close")` w `src/components/ui/dialog.tsx:44` i `:139`. Liczą się też wtedy, gdy przycisku zamykania nie ma (`src/components/PlayLeaveDialog.tsx:26`), więc strona angielska prosi o polski tekst. Na prototypie zepsuło to 24 testy `english-play`. Po usunięciu tych domyślnych wartości przeszły wszystkie 24, tak jak na obecnym kodzie.
- Przełącznik (`src/components/LanguageSwitch.tsx`) prowadzi zwykłym linkiem i ładuje całą stronę, a nazwy języków bierze z rejestru, nie ze słowników.

### Jak rozdzielić przeglądarkę od serwera

- `imports` w `package.json` z warunkami rozwiązuje jeden alias na dwa pliki. Node bierze `default`, Vite dla przeglądarki bierze `browser`.
- Wtyczka Cloudflare też ustawia `browser` dla workera (`node_modules/@cloudflare/vite-plugin/dist/index.mjs:43704`), więc `workerd` musi stać przed `browser`. W prototypie serwer miał wszystkie słowniki, a pliki przeglądarki żadnego.
- TypeScript i dependency-cruiser wybierają `default`. Prototyp nie miał błędów typów poza dwoma importami `MESSAGES` w testach i błędem, który jest już w `main` (niżej), a depcruise nie zgłosił naruszeń.

## Porównanie

|                                  | 1. Słownik w stronie (zalecany)            | 2. Osobny plik z adresem na język                                            | 3. `import()` słownika przed startem                     | 4. Osobny build na język                    |
| -------------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------- |
| Jak                              | Skrypt w `<head>` z tekstami języka strony | Blokujący `<script src>` w `<head>` z endpointu Astro, adres z haszem treści | `top-level await` w `t.ts` albo czekanie w każdej wyspie | Wtyczka powiela pliki JS dla każdego języka |
| `t()` synchroniczne              | tak                                        | tak                                                                          | nie samo z siebie                                        | tak                                         |
| Miganie                          | nie                                        | nie                                                                          | nie, ale wyspy pojawiają się później                     | nie                                         |
| Dodatkowe żądania                | 0                                          | 1 na pierwszą odsłonę                                                        | 1, dopiero po pobraniu JS                                | 0                                           |
| Pierwsza odsłona                 | ok. 5,6 KB                                 | ok. 5,6 KB                                                                   | ok. 5,6 KB                                               | ok. 5,6 KB                                  |
| Następne odsłony                 | ok. 5,6 KB każda                           | 0                                                                            | 0                                                        | 0                                           |
| Nowy język powiększa inne strony | nie                                        | nie                                                                          | nie                                                      | nie                                         |
| Co dochodzi                      | alias i kilka linii w `Layout.astro`       | to samo i endpoint z zasadami pamięci podręcznej                             | obsługa czekania w wyspach i skrypcie katalogu           | własna wtyczka i kilka zestawów plików      |
| Wynik                            | działa na prototypie                       | nie prototypowany                                                            | odrzucony                                                | odrzucony                                   |

Dlaczego odpada 3: Safari przed wersją 27 ma błąd, gdy kilka modułów naraz importuje moduł z `top-level await` ([WebKit 242740](https://bugs.webkit.org/show_bug.cgi?id=242740); numer wersji z poprawką pochodzi z [opracowania wtórnego](https://ppc.land/safari-drops-its-old-javascript-module-loader-to-fix-top-level-await/)). Katalog robi dokładnie to: skrypt i wyspa startują równolegle. Zwykły moduł `<script>` też nie wystarcza, bo wyspa `client:only` startuje, zanim strona wczyta się do końca (`node_modules/astro/dist/runtime/server/astro-island.js:37`).

## Pomiar

Build produkcyjny, `npm run preview`, bajty gzip. JS to skrypty z HTML i ich statyczne importy. Skrypt: `measure-page.mts`.

| Strona          | HTML przed | JS przed | Razem przed | HTML po |   JS po | Razem po | Zmiana |
| --------------- | ---------: | -------: | ----------: | ------: | ------: | -------: | -----: |
| `/maze`         |      3 577 |  174 215 |     177 792 |   9 192 | 156 412 |  165 604 |  −6,9% |
| `/en/maze`      |      3 433 |  174 215 |     177 648 |   8 701 | 156 412 |  165 113 |  −7,1% |
| `/how-it-works` |     10 494 |  113 671 |     124 165 |  15 644 |  95 869 |  111 513 | −10,2% |
| `/`             |      5 280 |  164 390 |     169 670 |  10 846 | 146 587 |  157 433 |  −7,2% |

„Po” to prototyp wariantu 1 sprzed poprawki `dialog.tsx`. Wcześniejsze pomiary języków (174 329 B) liczyły tylko JS i nie obejmowały HTML.

## Ograniczenia

- Prototyp sprawdził Chromium: `english-play`, `play-speaker` i `sudoku-on-screen` na `phone-360` (24 przeszły, 44 pominięte przez warunki testów) oraz `language`, `english-catalog`, `dialog-close`, `german` na `chromium` (22 przeszły). Pełne e2e i Safari nie były uruchamiane.
- Wpływ kolejnego języka nie był mierzony, tylko wynika z budowy: pliki przeglądarki nie zawierają żadnego słownika. Pomiar z próbnym językiem jest w planie.

## Znalezione obok

`main` ma czerwone `ci` od scalenia PR 766 po PR 761: `src/lib/plain-instruction-cards.test.ts:22` nie ma wpisu `es`, więc padają `npm test` i `npx astro check`. To nie należy do tej zmiany, ale trzeba to naprawić przed jej bramkami.

## Pomiar po wdrożeniu

Ta sama metoda, `measure-page.mts`, bajty gzip (HTML i JS razem). Stan po zmianie w kodzie z fazy 1.

| Strona             |   Przed |      Po | Zmiana |
| ------------------ | ------: | ------: | -----: |
| `/maze`            | 177 792 | 165 607 |  −6,9% |
| `/en/maze`         | 177 648 | 165 116 |  −7,1% |
| `/de/maze`         | 177 694 | 165 580 |  −6,8% |
| `/how-it-works`    | 124 165 | 111 521 | −10,2% |
| `/en/how-it-works` | 123 483 | 110 715 | −10,3% |
| `/`                | 169 670 | 157 434 |  −7,2% |
| `/money`           | 191 186 | 178 973 |  −6,4% |
| `/sudoku`          | 191 802 | 179 610 |  −6,4% |

Żaden plik w `dist/client/_astro` nie zawiera tekstu ze słowników. Jedyny wspólny napis, „Domy i budowle”, jest nazwą w `src/lib/odd-one-out/icons.ts` i był tam wcześniej.

### Kolejny język

Próbny piąty język (kopia angielskiego pod `fr`, w kopii poza repo) w rejestrze i w obu słownikach, bajty gzip razem:

| Strona             | Cztery języki | Pięć języków | Różnica |
| ------------------ | ------------: | -----------: | ------: |
| `/maze`            |       165 607 |      165 642 |     +35 |
| `/en/maze`         |       165 116 |      165 148 |     +32 |
| `/de/maze`         |       165 580 |      165 612 |     +32 |
| `/how-it-works`    |       111 521 |      111 557 |     +36 |
| `/en/how-it-works` |       110 715 |      110 748 |     +33 |
| `/`                |       157 434 |      157 474 |     +40 |

To wpis w rejestrze, wiersz przełącznika i `hreflang`. Wcześniej język dokładał ok. 4 KB każdej stronie.
