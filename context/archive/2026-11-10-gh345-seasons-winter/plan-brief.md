# Pory roku na kartach i postaciach: mechanizm i zima — Plan Brief

> Full plan: `context/changes/gh345-seasons-winter/plan.md`
> Research: `context/changes/gh345-seasons-winter/research.md`
> Issue: [GitHub #345](https://github.com/drpc1/printo-kids/issues/345)

## What & Why

Karty z katalogu szablonów (symetria, nonogram, dyktando, „Skopiuj rysunek”) dostają kategorię bieżącej pory roku zaraz po „Wszystkie”, a lista postaci postacie pór roku widoczne tylko w swojej porze. Pierwszy krok to mechanizm i zima, gotowe przed 1 grudnia 2026; wiosna, lato i jesień dojdą później tym samym mechanizmem, po jednej przed startem. Wydarzenia (Święta, Halloween, Walentynki) są poza zakresem.

## Starting Point

Kategorie to statyczna lista sześciu wpisów, która jest też zbiorem dozwolonych wartości przy odczycie z profilu. Nic w `src/` nie czyta daty ani parametrów adresu, przeglądarka nie wie, czy to staging, a obiekt bez zwykłej kategorii łamie dziś testy. Postacie to stałe jedenaście PNG 1024 px; profil z nieznaną postacią jest odrzucany i znika przy zapisie.

## Desired End State

Od 1.12 do końca lutego pasek ma „Zima” (drugi wpis) na czterech kartach; bałwan, czapka, trzeci obiekt oraz sanki, łyżwa i rękawiczka w dyktandzie są zimą w „Wszystkie” i w „Zima”, poza zimą ich nie ma. Zapis `pora-roku` przeżywa cały rok, a poza sezonem pasek pokazuje „Wszystkie”. Na stagingu `?pora=zima` wymusza porę. Postacie pór roku działają jako mechanizm; Bałwan, Pingwin i Miś polarny wchodzą po dostarczeniu grafik.

## Key Decisions Made

| Decision                  | Choice                                                                                                        | Why                                                                           | Source           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------- |
| Model pór                 | zawsze jedna pora (pełne miesiące), wydarzenia później                                                        | prosty kalendarz, ten sam mechanizm na później                                | Issue            |
| Pora roku                 | etykieta obiektu, nie osobny katalog                                                                          | choinka i pingwin zostają w zwykłych kategoriach cały rok                     | Issue            |
| Identyfikator w zapisie   | `pora-roku`, zawsze dozwolony przy odczycie                                                                   | pora zmienia się sama, a zapis nie jest przepisywany poza sezonem             | Research / Plan  |
| Katalog vs oferta         | katalog pełny zawsze, data zawęża tylko losowanie i pasek                                                     | walidacja „Skopiuj rysunek” i odczyt profili nie zależą od daty               | Research / Plan  |
| Pora w silnikach          | opcjonalne `season` tylko w zwracanych ustawieniach; brak = zakres `none`, pełny katalog tylko jawnie (`any`) | pominięcie pory nie pokaże bałwana w lipcu, testy katalogu nie zależą od daty | Review / Plan    |
| Stan hooka                | zapisywany kształt bez `season`, `withSeason` przy zwrocie                                                    | `cardSettingsOf` i zapisy nie czyszczą obcych kluczy                          | Review           |
| Kiedy karta pokazuje porę | wpis w tabeli, pilnowany testem progów                                                                        | zasada minimum bez liczenia nonogramów w czasie działania                     | Issue / Plan     |
| Wymuszenie                | `?pora=` poza hostem produkcyjnym, w `sessionStorage`                                                         | działa na stagingu, lokalnie i w e2e, nie na produkcji                        | Plan             |
| Postać po końcu pory      | zostaje wybrana i drukuje się, nie da się jej wybrać na nowo                                                  | profil nie znika; ważne: postać zostaje w dozwolonych cały rok                | Issue / Research |
| Kolejność prac            | PRD → makieta → mechanizm → obiekty → dyktando → e2e → postacie → wydruk                                      | nazwy przed kodem, rysunki po akceptacji makiety                              | Plan             |

## Scope

**In scope:** moduł pór roku i wymuszenie, kategoria pory roku na czterech kartach, etykieta zimy (choinka, pingwin), nowe obiekty zimy z makiety, kształty zimy w dyktandzie, mechanizm postaci pór roku, PRD, słownik, „Jak to działa”, e2e, wydruk próbny.

**Out of scope:** wiosna, lato, jesień, wydarzenia, „co nie pasuje do zimy”, skrypt WebP (#343), grafiki postaci, zmiany formatu zapisu poza nową wartością.

## Architecture / Approach

Czysty moduł `seasons.ts` (pory, tabela „pora → karty z kategorią”, `withSeason`) i cienka warstwa przeglądarkowa `current-season.ts` (odporna na zablokowany `sessionStorage`). Kategoria `pora-roku` jest rozstrzygana przy użyciu przez `resolveCategory`; silniki dostają opcjonalne `season` dokładane przez `useCardSettings` przy zwrocie i nigdy nie zapisywane. Funkcje katalogu przyjmują `scope` (`SeasonId`, domyślnie `none`, albo `any` = cały katalog). Lista wyborów paska jest osobna od zbioru dozwolonych identyfikatorów. Postacie pór roku zostają w katalogu i w dozwolonych, a filtruje się tylko wyświetlaną listę.

## Phases at a Glance

| Phase                     | What it delivers                                                                 | Key risk                                                                     |
| ------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 1. PRD i słownik          | US-31/32, FR-041/42, kalendarz, poprawki „jedenastu” i kolejności                | konflikt z równoległymi zmianami PRD (S-36, S-37)                            |
| 2. Makieta                | bałwan, czapka, igloo/rękawiczki, sanki, łyżwa, rękawiczka + podgląd             | rozpoznawalność w 4×12; igloo wąskie i niskie                                |
| 3. Mechanizm              | pory, wymuszenie, rozstrzyganie, lista paska, zapis; zima wyłączona              | `season` nie może trafić do magazynu; `pora-roku` nie może zniknąć z parsera |
| 4. Obiekty zimy + 3 karty | etykiety, nowe szablony, zima na symetrii/nonogramie/kopiuj                      | progi: nonogram ≥ 16 wariantów, uniqueness solver                            |
| 5. Dyktando               | pole `seasons`, 3 kształty, zima na dyktandzie                                   | obrysy bez styku rogiem, ≥ 8 obrysów na poziom                               |
| 6. Strona, e2e, staging   | zdanie w „Jak to działa”, `seasons.spec.ts`, opis w AGENTS.md                    | e2e zależne od zegara i hosta                                                |
| 7. Postacie: mechanizm    | `charactersOffered`, lista według pory, profil przeżywa                          | wybrana postać znika z listy paska po przełączeniu                           |
| 8. Postacie zimy          | Bałwan, Pingwin, Miś polarny                                                     | czeka na grafiki; kolejność względem #343                                    |
| 9. Domknięcie             | liczby w PRD, wydruk próbny iOS (Safari, Chrome, Brave), wydanie `main` → `prod` | druk 26–30 mm postaci i drobnych obiektów; termin 1.12                       |

**Prerequisites:** zatwierdzenie makiety (Faza 2) przed Fazą 4; grafiki postaci przed Fazą 8.
**Estimated effort:** ok. 6–8 sesji w 9 fazach; krytyczna ścieżka do 1.12: Fazy 2 → 4 → 5 → 6 (Fazy 1, 3 i 7 niezależne od makiety).

## Open Risks & Assumptions

- Siedem założeń do potwierdzenia przez użytkowniczkę (sekcja „Założenia do potwierdzenia” w planie), zwłaszcza: „Wszystkie” zimą zawiera obiekty wyłącznie zimowe; sanki/łyżwa/rękawiczka nie mają zwykłej kategorii; progi „dość wariantów” (4 obiekty, 8 obrysów, 16 wariantów).
- Karta, której pomiar nie osiągnie progu, zimy nie pokaże; nie blokuje to reszty.
- Dwie grupy testów zależą od zachowania dat: `page.clock` w e2e i jawny `scope` w testach bibliotek.
- Strona otwarta przez granicę pory trzyma porę z wejścia (świadomie bez odświeżania).
- Wydanie przed 1.12 wymaga scalenia Faz 2–6 do `main` z zapasem na test stagingu i PR `main` → `prod`; zatwierdzenie makiety (Faza 2) jest wąskim gardłem.
- Karta przeglądarki otwarta przed wdrożeniem może jednorazowo przepisać „Zima” na „Wszystkie”.

## Success Criteria (Summary)

- Od 1.12 do końca lutego „Zima” stoi zaraz po „Wszystkie” na symetrii, nonogramie, dyktandzie i „Skopiuj rysunek”, a Generuj daje na każdym poziomie inną kartę; poza tym okresem jej nie ma.
- Profil zapisany z kategorią pory roku wczytuje się poza sezonem jako „Wszystkie”, bez błędu i bez utraty zapisu.
- `npm test`, `npx astro check` i e2e zielone; wydruk próbny nowych obiektów czytelny na A4.
