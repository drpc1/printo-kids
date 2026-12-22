# Wersja angielska (S-72) — Plan Brief

> Full plan: `context/changes/english-version/plan.md`
> Research: `context/changes/english-version/research.md`
> Decyzje o języku z F-04: `context/changes/i18n-foundation/decisions.md`

## What & Why

Rodzic z Wielkiej Brytanii albo spoza Polski ma używać PrintoKids po angielsku:

- interfejs;
- każdy z 16 rodzajów kart na kartce A4;
- widok gry z głośnikiem.

To gwiazda przewodnia M-9 (GitHub 700). Angielski jako pierwszy pełny język ustala wzorzec dla DE, ES, PT i FR.

## Starting Point

F-04 dał mechanizm: adresy `/pl/` i `/en/`, słownik z `t()` i testem kompletności, przełącznik i wybór głosu. Ze słownika korzysta na razie 6 tekstów. Reszta polskiego tekstu siedzi w danych domeny (`src/lib/<karta>/levels.ts`, `sheet.ts`, `cards.ts`, `character.ts`): ok. 400 napisów na ekranie i kilkadziesiąt drukowanych w ok. 105 plikach. Na produkcji angielski daje 404.

## Desired End State

Na `/en/…` wszystko jest po angielsku, a każda karta drukuje się po angielsku na jednej stronie A4 z marginesem 10 mm. Katalog ma angielskie miniatury i angielską kolejność. „Kto ma więcej” domyślnie liczy funty. Głośnik czyta angielskie zdanie brytyjskim głosem. Angielski jest włączony na produkcji, a polska wersja działa jak dziś.

## Key Decisions Made

| Decision              | Choice                                                                                                 | Why (1 sentence)                                                                | Source               |
| --------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | -------------------- |
| Język w `src/lib`     | dane trzymają id i klucz, tekst daje `t()` przy renderze; funkcje składające zdania dostają `language` | silniki, `contentKey` i profile bez zmian, każdy tekst pod testem kompletności  | Plan (użytkowniczka) |
| Wydanie               | 7 faz, każda z PR i `/10x-impl-review`; flaga `inProduction` dopiero w fazie 7                         | małe PR-y, a wydanie `main` → `prod` w trakcie nie pokaże półangielskiej strony | Plan (użytkowniczka) |
| Długie teksty na A4   | decyzja przypadek po przypadku po raporcie i podglądzie wariantów (faza 3)                             | użytkowniczka chce najpierw zobaczyć problemy i wygląd rozwiązań                | Plan (użytkowniczka) |
| Polskie przekroczenia | szlaczki P3, labirynt liczbowy P1 i Start/Meta labiryntu P6 wchodzą do tego samego raportu             | to te same limity, a decyzja dotyczy obu języków                                | Research + Plan      |
| Miniatury             | komplet `public/thumbnails/<język>/*.svg` z `build-thumbnails.mjs`                                     | miniatura pokazuje prawdziwą kartę w języku strony                              | Plan (użytkowniczka) |
| Obrazki GBP           | makieta użytkowniczki wycinana `money-cut-images.mjs`, jak EUR i USD; prawo ocenia użytkowniczka       | ten sam wygląd i proces co pozostałe waluty                                     | Plan (użytkowniczka) |
| Domyślna waluta       | według języka w `card-settings.ts` (en → GBP), zapisana wygrywa; `knownBad()` w silniku bez zmian      | `money/engine.ts:31,49` to dane testu, nie domyślna waluta                      | Research             |
| Przegląd tłumaczenia  | tłumaczy Claude, sprawdza użytkowniczka na arkuszu PL/EN i na stagingu                                 | bez czekania na osobę z zewnątrz                                                | Plan (użytkowniczka) |
| Święta w UK           | okna zostają polskie, nazwy przetłumaczone; daty UK jako nowa pozycja roadmapy                         | S-72 nie rośnie o kalendarz świąt                                               | Plan (użytkowniczka) |
| E2E                   | cienka warstwa `english-*.spec.ts` na każdą fazę; 77 polskich specyfikacji zostaje                     | pokrywa każdy obszar bez podwajania CI                                          | Plan (użytkowniczka) |
| Id                    | id kart, poziomów, kategorii, postaci i walut zostają polskie                                          | są zapisane w profilach i ostatnich parametrach                                 | F-04 + Plan          |
| Sortowanie            | katalog, umiejętności, kategorie i imiona profili według alfabetu języka strony                        | reguła F-04; porównanie duplikatów imion bez zmian                              | F-04 + Plan          |

## Scope

**In scope:**

- wszystkie teksty ekranu, druku i głośnika w słowniku z angielskim;
- GBP;
- pora dnia, odmiana i sortowanie według języka;
- miniatury dla każdego języka;
- poprawki z przeglądu F-04: `data-speaker`, `{text, language}`, `pickVoice`;
- warstwa e2e po angielsku;
- arkusz przeglądu tłumaczenia;
- włączenie na produkcji;
- AGENTS.md, PRD, indeks, słownik domeny, test-plan, lista wydania.

**Out of scope:**

- DE, ES, PT, FR;
- daty świąt w UK;
- angielski US i papier Letter;
- nagrania (S-77);
- zmiana id;
- zmiana reguły druku bez decyzji z fazy 3;
- tłumacz z zewnątrz;
- kopie polskich e2e;
- mapa strony.

## Architecture / Approach

`src/i18n/messages/{pl,en}.ts` składa się z modułów obszarów (`catalog`, `levels`, `profile`, `sheet`, `play`…). Klucze nazywają miejsce tekstu, np. `clock.mode.dorysuj.label` na pasku i `clock.mode.dorysuj.instruction` w druku i głośniku. Strony Astro biorą język z `Astro.locals.language`, a wyspy z `useLanguage()`. Moduły domeny podają klucze, a komponent woła `t()`. Funkcje, które składają zdanie, dostają `language`: `failureReason`, opis waluty, `cardsInCatalogOrder`, `cardSummaries`, `thumbnailOf`. Testy dopasowania druku przechodzą przez `LANGUAGES`, więc nowy język od razu pokazuje, co się nie mieści.

## Phases at a Glance

| Phase                                    | What it delivers                                                          | Key risk                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 1. Katalog, strony i „Jak to działa”     | moduły słownika, katalog, strony kart, `<title>`, kolejność według języka | polskie e2e pinują dokładne teksty i kolejność              |
| 2. Strona karty, pasek, poziomy i profil | wyspy generatora, poziomy, kategorie, profil, postacie, odmiana           | największa faza (ok. 60 plików), etykiety EN na telefonie   |
| 3. Druk: pomiar i warianty               | angielskie teksty druku, raport dopasowania, podgląd wariantów, decyzje   | szacunek szerokości to nie prawdziwa czcionka (`system-ui`) |
| 4. Druk po angielsku i miniatury         | arkusze z `t()`, testy dopasowania dla obu języków, miniatury `en`        | próbne wydruki w każdej przeglądarce iOS                    |
| 5. Waluta GBP                            | funty z makiety, domyślna waluta według języka                            | czeka na makietę i ocenę prawną banknotów                   |
| 6. Widok gry i głośnik                   | gra po angielsku, angielskie zdania i głos, mock po `data-speaker`        | różne głosy na iOS i Androidzie                             |
| 7. Przegląd, e2e i włączenie             | arkusz przeglądu, 16 kart w e2e, flaga na produkcji, dokumenty            | przegląd użytkowniczki blokuje przełączenie                 |

**Prerequisites:** F-04 w `main` (jest, PR #726); makieta `context/ideas/waluty/makieta-gbp.jpg` przed fazą 5; `npm i --no-save sharp` do wycięcia obrazków.
**Estimated effort:** ok. 7–9 sesji. Faza 2 może potrzebować dwóch sesji, a fazy 3 i 7 mają przerwy na decyzje i przegląd użytkowniczki.

## Open Risks & Assumptions

- Szacunek szerokości (0,5 / 0,52 × rozmiar) różni się od prawdziwej czcionki `system-ui` na danym systemie. Raport fazy 3 i testy łapią tylko szacunek, więc wydruki w fazie 4 są konieczne.
- Słownik obu języków trafia do paczek wysp. Jeśli build pokaże wyraźny wzrost, dochodzi ładowanie tylko języka strony (ocena po fazie 2).
- Obrazki banknotów Bank of England mogą wymagać zgody albo zmiany wyglądu. Bez nich faza 5 i włączenie (faza 7) czekają.
- Zmienione polskie zdania z fazy 3 zmieniają też testy i e2e, które je pinują.

## Success Criteria (Summary)

- Rodzic na `/en/` nie widzi polskiego tekstu w interfejsie, w druku żadnej z 16 kart ani w głośniku.
- Każda karta drukuje się po angielsku na jednej stronie A4 z marginesem 10 mm, a testy dopasowania są zielone dla obu języków.
- Angielski działa na produkcji, a polska wersja wygląda, drukuje się i czyta jak dziś, poza zatwierdzonymi poprawkami druku.
