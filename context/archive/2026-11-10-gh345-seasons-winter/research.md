---
date: 2026-11-09T23:30:00+01:00
researcher: Claude (Sonnet 5.5 / Opus 5.5, trzy wątki Explore + weryfikacja własna)
git_commit: 81b77e1
branch: claude/gh345-seasons-winter-d93874
repository: printo-kids
topic: "Pory roku na kartach i postaciach (GitHub 345): jak dziś działają kategorie obiektów, szablony, kształty dyktanda, zapis kategorii w profilu, lista postaci, data „dziś” i wymuszenie pory roku na stagingu"
tags: [research, codebase, object-categories, symmetry-templates, dictation-shapes, card-settings, characters, seasons]
status: complete
last_updated: 2026-11-09
last_updated_by: Claude
---

# Research: pory roku na kartach i postaciach (GitHub 345)

**Date**: 2026-11-09 · **Branch**: `claude/gh345-seasons-winter-d93874` (fast-forward do `origin/main` 81b77e1, czyli ze scalonym S-36) · **Repository**: printo-kids

## Research Question

Jak dziś działają kategorie obiektów (`symmetry/templates.ts`, `OBJECT_CATEGORY_CHOICES`, `object-categories.test.ts`), szablony obiektów, kształty dyktanda, `CategoryChoice`, zapis kategorii w profilu i ostatnich parametrach (`card-settings.ts`, `parseStoredCards`), lista postaci (`sheet/character.ts`), gdzie da się podstawić datę „dziś” i jak wymusić porę roku na stagingu; jak zmiana dotyka „Który nie pasuje” i „Skopiuj rysunek”. Cel: oprzeć plan issue #345 na faktach.

Zakres zbadany: `src/lib/symmetry`, `nonogram`, `dictation`, `copy-drawing`, `odd-one-out`, `card-settings.ts`, `last-used.ts`, `child-profiles.ts`, `card-summary.ts`, komponenty paska i postaci, `middleware`, `Layout.astro`, `wrangler.jsonc`, `package.json` (skrypt `test`), testy jednostkowe i e2e (grep), archiwum zmian GH 115/118/124/198. Nie uruchamiano testów.

## Summary

1. **Dziś żaden kod w `src/` nie czyta daty** (brak `new Date`, `Date.now`, `Intl` z datą). „Dzisiaj” trzeba wprowadzić od zera; wzorzec wstrzykiwania w repo to `mock.method(Math, "random")` (`src/lib/maze/generate.test.ts:241`). Brak też jakiegokolwiek odczytu parametrów adresu (`URLSearchParams`, `location.search`) w `src/`.
2. **Przeglądarka nie wie, czy to staging.** `ENVIRONMENT` jest tylko po stronie serwera (`src/middleware.ts`, `src/layouts/Layout.astro`); strony montują wyspy bez propsów (`<XGenerator client:only="react" />`), a `src/lib/sheet/print-contract.test.ts` przypina tę formę regexami. Wymuszenie pory roku wymaga więc sygnału czytanego w przeglądarce bez dokładania propsów (np. atrybut/meta z `Layout.astro` albo porównanie `location.hostname` z hostem produkcji).
3. **Lista wyborów kategorii jest dziś statyczna i jest zarazem zbiorem dozwolonym przy odczycie** (`card-settings.ts:198-199`). Gdyby „pora roku” była tylko wpisem listy widocznym w sezonie, **pierwszy dowolny zapis poza sezonem** (zmiana jakiegokolwiek ustawienia, akcja na profilu, wybór postaci) przepisałby ją na „Wszystkie” w całym profilu i w ostatnich parametrach. Identyfikator ogólny musi więc zostać w zbiorze akceptowanym przez parser przez cały rok; bieżący wynik (data → konkretny zbiór obiektów albo „Wszystkie”) liczy się w miejscu użycia.
4. **Postacie pór roku nie mogą znikać z `CHARACTER_CHOICES` / `ALLOWED_CHARACTER_IDS` poza sezonem**: profil z nieznaną postacią jest odrzucany przy odczycie (`child-profiles.ts:292-295`), a najbliższy zapis (`updateProfiles`) usuwa go z magazynu. Datą filtruje się tylko wyświetlaną listę (`CharacterChoiceRows`, `ProfileCorner.tsx:643`).
5. **Obiekt bez zwykłej kategorii łamie dziś test** (`templates.test.ts:38`: `categories.length > 0`; analogicznie `dictation/shapes.test.ts:26`). Etykieta pory roku wymaga osobnego pola szablonu i poluzowania tych asercji („co najmniej jedna kategoria zwykła albo co najmniej jedna pora roku”).
6. **Walidacja karty „Skopiuj rysunek”** szuka szablonu na liście „wszystkie” danego poziomu (`copy-drawing/card.ts:55`). Obiekty sezonowe muszą więc być w pełnej liście do **sprawdzania** karty niezależnie od daty; data dotyczy tylko tego, co się **oferuje** w losowaniu i na pasku.
7. **„Który nie pasuje” nie jest dotknięty**: ma własny zbiór 25 ikon w 5 kategoriach (`odd-one-out/icons.ts`), nie importuje `symmetry/` i nie ma pola kategorii w ustawieniach. Pytanie zlecenia o „obiekty z kilkoma kategoriami” nie dotyczy tej karty; dziś **żaden szablon nie ma więcej niż jednej kategorii**.
8. **Progi minimów już istnieją** i dobrze pasują do reguły „karta pokazuje porę roku tylko z dość wariantów”: ≥ 4 obiekty na kategorię w każdym rozmiarze (`templates.test.ts:47-55`), ≥ 2 poprawne warianty nonogramu i ≥ 2 różne obrysy dyktanda (`object-categories.test.ts:116,142`), ≥ 2 różne karty „Skopiuj rysunek” (`copy-drawing/generate.test.ts:22-31`).

## Detailed Findings

### 1. Katalog kategorii i szablonów

- `OBJECT_CATEGORIES` — 6 wpisów `as const` (`src/lib/symmetry/template-format.ts:6-13`); `ObjectCategoryId` z niego wyprowadzony (`:15`); `SymmetryTemplate.categories: readonly ObjectCategoryId[]` (`:42`); `SymmetryObjectSizes {half4, half6, half9}` (`:46-50`).
- `OBJECT_CATEGORY_CHOICES` = „Wszystkie” + `OBJECT_CATEGORIES` posortowane `localeCompare(…, "pl")` (`templates.ts:45-48`). „Zima zaraz po Wszystkie” jest wbrew sortowaniu alfabetycznemu, więc wymaga jawnego wstawienia (PRD US-20 mówi dziś „kategorie alfabetycznie” — do poprawki). `DEFAULT_OBJECT_CATEGORY_ID = "wszystkie"` (`:50`).
- `symmetryTemplatesFor(levelId, category)`: dla `"wszystkie"` zwraca całą listę poziomu, inaczej filtruje po `template.categories.includes(category)` (`templates.ts:53-62`). lat5 i lat6 dzielą te same szablony 6×15 (`:35-41`).
- Obiekt = trzy osobne stałe `SymmetryTemplate` (po jednej na rozmiar) z literałem `categories` powtórzonym trzy razy; `templates.test.ts:21-29` pilnuje zgodności. Przykłady: choinka `TREE_4/6/9` w `objects/przyroda.ts:7-131`, eksport `PRZYRODA` `:492-496`; pingwin `PENGUIN_4/6/9` w `objects/zwierzeta.ts:260-380`, eksport `:653-657`. Części: `parts: [{id, variants:[drawing(...)]}]`.
- Wąskie/niskie obiekty mają precedens w `objects/ksztalty.ts` (chmurka: ręcznie rysowane połowy 4×5, 6×7, 9×9, `figureTemplate` `:226-256`). Położenie niskiego obiektu: symetria — losowy offset wiersza (`symmetry/generate.ts:84`), nonogram — od góry (`nonogram/clues.ts:11-13,36-42`), kopiuj — wyśrodkowany (`copy-drawing/card.ts:28-46`), dyktando — wyśrodkowany (`dictation/generate.ts:167-176`). Szerokość nadal musi wynosić dokładnie 4 (lat4) i 6 (lat5/6), co najwyżej 9 (lat7) (`templates.test.ts:92-102`) — igloo jako „szerokie i niskie” zmieści się tylko jako wąska połowa o pełnej szerokości siatki, jak chmurka.
- Testy pilnujące katalogu, które zareagują na nowe obiekty: `templates.test.ts:21-45,47-55,92-117`; `symmetry/generate.test.ts:257-335` (m.in. „pierwsze trzy szablony to rakieta, robot, truskawka”, ≥ 2 części, ≥ 2 warianty na część); `nonogram/generate.test.ts:122-147` (brak „martwego” szablonu w średnim i trudnym); `object-categories.test.ts` (niżej).

### 2. Karty i wybór szablonów po poziomie i kategorii

- Symetria: poziom bezpośrednio. Nonogram: `nonogram/sizes.ts:43,55,67` (łatwy → lat4, średni → lat5, trudny → lat7). Kopiuj: `copy-drawing/levels.ts:30-55` (rozmiar jak nonogram o tym samym id). Dyktando: `dictation/levels.ts:40,56,73` (lat5 → szablony lat4, lat6 → lat6, lat7 → lat7).
- Losowanie symetrii / nonogramu / kopiuj: `null` przy pustym filtrze, inaczej do `MAX_ATTEMPTS = 20` losowań, akceptacja gdy `card.key !== previousKey` i brak problemów (`symmetry/generate.ts:49-69`, `nonogram/generate.ts:38-64`, `copy-drawing/generate.ts:15-34`). Dyktando: równomiernie spośród kart katalogu o innym kluczu niż poprzednia (`dictation/generate.ts:60-71`); katalog liczony i buforowany po kluczu `${level.id}:${category}` (`:94`) — **klucz nie zawiera pory roku**, więc jeśli „pora-roku” będzie rozwiązywana do zbioru zależnego od daty, klucz musi dostać konkretną porę albo rozwiązanie musi nastąpić przed wywołaniem.
- Silniki zamieniają `null` na `CardExhausted` (`symmetry/engine.ts:83-89`, `nonogram/engine.ts:111-114`, `dictation/engine.ts:81`, `copy-drawing/engine.ts:86`); tekst dla rodzica: „Nie ma więcej różnych kart w kategorii „X” na poziomie „Y”. …” (`sheet-state.ts:101-111`). `contentKey` zawiera kategorię (`symmetry/engine.ts:71`, `nonogram/engine.ts:101`).
- Kształty dyktanda mają własne `categories` i własny filtr (`dictation/shapes.ts:16,404-413`): kosmos — statek, lokomotywa, helikopter, ciężarówka, łódka z masztem; zwierzęta — ryba, kaczka, dinozaur; przyroda — parasol; budowle — klucz poziomy/pionowy. Test `shapes.test.ts:26,174` zakłada niepuste `categories`. Sanki, łyżwa i rękawiczka z zakresu zimy nie mają jeszcze przypisanej zwykłej kategorii (patrz Open Questions).
- `copy-drawing/card.ts:55` — `expectedPattern` szuka szablonu w `symmetryTemplatesFor(…, "wszystkie")`; `card-engines.test.ts:83-110` wymaga niepustej legalnej karty dla każdej kategorii z `OBJECT_CATEGORY_CHOICES` na każdym poziomie (5 ziaren), dopuszczając wyczerpanie tylko poza „wszystkie”.

### 3. Testy minimów dla kategorii (`src/lib/object-categories.test.ts`)

- `DRAWS = 40` (`:22`); pętla po `OBJECT_CATEGORIES` (`:23`), nie po liście wyborów.
- `:52-64` przypina dokładną listę etykiet: `["Wszystkie","Domy i budowle","Jedzenie","Kosmos i maszyny","Kształty","Przyroda","Zwierzęta"]` — do zmiany, gdy „Zima” stanie na 2. miejscu.
- `:66-78` kategoria to niepusty, właściwy podzbiór „Wszystkie” na każdym poziomie symetrii.
- `:84-94` symetria: 40 losowań, nigdy `null`, tylko z kategorii, bez powtórzenia klucza.
- `:109-124` nonogram: ≥ 2 poprawne warianty na kategorię × rozmiar (`:116`), potem 40 losowań.
- `:140-153` dyktando: ≥ 2 różne obrysy (`:142`), 40 losowań; `:157-164` każda kategoria ma ściśle mniej obrysów niż „Wszystkie”.
- Plik jest w skrypcie `test` w `package.json`; `src/lib/test-script.test.ts:12-37` wymusza, żeby każdy nowy `*.test.ts` był tam wpisany.

### 4. Zapis kategorii w profilu i ostatnich parametrach

- `CardSettingsMap` (`card-settings.ts:72-82`); pole `category` w symetrii `:31-35`, nonogramie `:57-60`, dyktandzie `:62-65`, kopiuj `:67-70`; domyślne `"wszystkie"` (`:103-113`).
- Odczyt: `parseStoredCards` `:160-178` → `parseCardSettings` `:138-152` (tylko znane karty) → `parseCard` `:184-192` (tylko znane pola) → `fieldValue` `:194-212`; dla `category`: `OBJECT_CATEGORY_CHOICES.some(id === value) ? value : fallback` (`:198-199`). Nieznany identyfikator wraca cicho do `"wszystkie"` (test `card-settings.test.ts:27-35,115-116`). Ten sam odczyt jest stosowany do profili (`child-profiles.ts:310`) i ostatnich parametrów (`last-used.ts:76-82`).
- **Odczyt sam nie zapisuje** (testy „does not write”, `child-profiles.test.ts:29-110`). **Każdy zapis serializuje dane już sparsowane**: `writeLastUsed` (`last-used.ts:38-51`), `writeLastUsedCards` (`:54-64`, zapisuje `cards` z wyniku `readLastUsed`), `updateProfiles` (`child-profiles.ts:80-98`, przepisuje całą listę, wywoływany z `useCardSettings.ts:99`, `useFavoriteCharacter.ts:32`, `ProfileCorner.tsx:184,244,302`). Zmiana ustawienia jednej karty przepisuje więc też kategorie pozostałych kart.
- Konsekwencja (zweryfikowane w kodzie): jeśli parser odrzuca `"pora-roku"` poza sezonem, stan z grudnia zostanie nadpisany pierwszym zapisem w marcu. Jeśli parser akceptuje je zawsze, wartość się zachowuje — a „wczytuje się jako Wszystkie” musi być wynikiem rozwiązania w miejscu użycia.
- Miejsca użycia kategorii, które dziś zakładają, że id jest w liście wyborów: `CategoryChoice.tsx:22` (nieznane id → pokazuje „Wszystkie”, ale ustawienie zostaje), cztery generatory — etykieta do `failureReason` (`SymmetryGenerator.tsx:127`, `NonogramGenerator.tsx:132`, `DictationGenerator.tsx:127`, `CopyDrawingGenerator.tsx:111`), `card-summary.ts:152-154` (nieznane id → surowy identyfikator w oknie profilu), filtry generatorów (nieznane id → `null` → `CardExhausted` z 0 prób, `symmetry/engine.test.ts:50-57`). Plakietki katalogu pokazują tylko poziom, nie kategorię (`catalog-badges.ts:32-37`, `card-summary.ts:148-150`), a `how-it-works.astro` mówi o kategorii tylko ogólnie.
- Strona otwarta przez granicę pory roku trzyma stan sparsowany przy wejściu (`useChildProfileVisit.ts:141-159`, `useCardSettings.ts:87`); to przypadek brzegowy, bez wpływu na plan poza uwagą w testach.

### 5. Postacie

- `CHARACTER_CHOICES` = „Brak” + 11 wierszy `{id,label,src,contentLeft,contentRight}` (`sheet/character.ts:3-52`); `ALLOWED_CHARACTER_IDS` = identyfikatory katalogu + `"wlasne"` (`:103`); `characterChoice` zwraca `"none"` dla nieznanej (`:106-116`); `characterRow` i `characterSheetSrc` rozwiązują wiersz (`:72-92`).
- Odczyt: ostatnio użyta postać spoza dozwolonych → `"none"` (`last-used.ts:29`); profil z postacią spoza dozwolonych jest **odrzucany w całości** (`child-profiles.ts:292-295`, test `child-profiles.test.ts:45,106`); `withFavorite` odrzuca niedozwolone id (`:117`). Dlatego postać pory roku **musi zostać w katalogu przez cały rok** (patrz Summary 4).
- Lista renderowana w jednym miejscu: `CharacterChoiceRows` w `ProfileCorner.tsx:599-707` (`CHARACTER_CHOICES.map` w `:643`), używana przez pasek (`CharacterChoiceControl.tsx:70-80`, zaznaczona = postać paska), listę ulubionej w oknie profilu (`ProfileCorner.tsx:382-392`) i szkic nowego profilu. Pasek: `useBarCharacter.ts:31-51`; labirynt powiela tę logikę w `WorksheetGenerator.tsx:47-96`; oferta „Ustaw jako ulubioną”: `useFavoriteCharacter.ts:21-44` → `favoriteDiffers` (`child-profiles.ts:178-184`).
- Ograniczenie propozycji „już wybrana zostaje”: w liście paska, po przełączeniu paska z Bałwana na Kota w tej samej wizycie, Bałwan znika z listy do następnej wizyty (zostaje, jeśli jest ulubiony), bo „zaznaczona” to postać paska. Do rozstrzygnięcia, czy lista paska ma też zawsze pokazywać ulubioną profilu i ostatnio użytą. `withFavorite` nadal przyjmie id sezonowe poza sezonem — zasada „nie można nowo wybrać” byłaby wymuszona tylko przez UI.
- Testy przypinające listę: `character.test.ts:19-40` (dokładna lista, „Brak i jedenaście”), `:63-72` (pliki istnieją w `public`), `:74-86`, `:94-97`, `:114-121` (kolejność), `:124-138` (marginesy > 0); `speech.test.ts:30,50-94` (każda postać mieści się w każdym dymku). E2E przypinają nazwy i ścieżki wybranych postaci (`character-speaks.spec.ts:31-46`, `own-image.spec.ts:56-116`, `favorite-character.spec.ts:128`, `money.spec.ts:71`, `odd-one-out.spec.ts:82`, `copy-drawing.spec.ts:98`); żaden nie liczy wierszy. „Jedenaście” występuje w PRD (`prd.md` US-03, FR-012, Business Logic, Open Questions), `roadmap.md`, `glossary.md:56`, `01-domain-distillation.md:50`.
- Obrazki: 11 plików PNG 1024×1024 RGBA, 185–594 KB (`public/characters/`). `contentLeft`/`contentRight` to ułamki boku, więc zostają poprawne po zmianie rozmiaru (używane w labiryncie `WorksheetGenerator.tsx:214-235` i dymku `speech.ts:71-84`). Nie ma katalogowych zasobów WebP ani obsługi WebP dla obrazków katalogu (WebP jest tylko w uploadzie własnego obrazka, `own-image.ts`); `character.test.ts:63-72` jest niezależny od rozszerzenia. **Issue #343** (WebP 512 px, skrypt w `scripts/`, zmiana `src` w `CHARACTER_CHOICES`) nie ma jeszcze zmiany w repo; plan #345 powinien dopuszczać oba formaty (PNG/WebP) w nowych wierszach albo zakładać kolejność z #343.

### 6. Data „dziś” i wymuszanie pory roku

- Brak zegara i brak odczytu parametrów adresu w `src/` (grep po `Date`, `Intl`, `URLSearchParams`, `location.*`, `searchParams`); jedyne użycie adresu to `Astro.url.hostname` po stronie serwera (`Layout.astro:13`).
- Środowisko: `wrangler.jsonc` `env.staging` → `vars.ENVIRONMENT = "staging"`, produkcja bez zmiennej; `CLOUDFLARE_ENV` wybiera środowisko przy budowie (`AGENTS.md`). Serwer czyta `env.ENVIRONMENT` z `cloudflare:workers` (`middleware.ts`, `Layout.astro`, `lib/robots.ts`, `lib/analytics.ts:1,12`). Stała `PRODUCTION_HOSTNAME` w `analytics.ts` nie jest eksportowana. `npm run preview` i e2e działają bez `CLOUDFLARE_ENV` (zmienna niezdefiniowana), więc bramka „ENVIRONMENT === staging” zablokowałaby override lokalnie i w e2e; bramka „host ≠ produkcja” zadziała na localhost i stagingu.
- Wyspy: wszystkie strony kart montują `<XGenerator client:only="react" />` bez propsów (`pages/maze.astro:10`, `symmetry.astro:10`, `sudoku.astro:10`, `sequences.astro:10`, `nonogram.astro:10`, `money.astro:13`, `dictation.astro:13`, `odd-one-out.astro:13`, `copy-drawing.astro:13`); `print-contract.test.ts:159,183,205,228,264,290,346,374` przypina tę formę. Odczyt pory roku w bibliotece/hooku (nie w propsach strony) omija te testy.
- Testy: skrypt `test` w `package.json` wylicza pliki wprost; `test-script.test.ts` to egzekwuje. Brak `mock.timers` i `page.clock`; `@playwright/test ^1.64` ma `page.clock.setFixedTime`. E2E seedują `localStorage` przez `page.addInitScript` z guardem „seed once” (`how-it-works.spec.ts:12-23`, `card-settings.spec.ts:119-124`). `playwright.config.ts`: projekty chromium, phone-360, pixel-7, tablet-768 (+ iphone-13 na żądanie), serwer `npm run build && npm run preview` na 4321.
- Strona „Jak to działa”: `src/pages/how-it-works.astro:6-27` — tablica `sections` (Poziomy, Profil dziecka, Ulubiona postać, Postać na karcie, Twoje dane); zdanie o porach roku pasuje jako nowa sekcja albo zdanie w „Poziomy”/„Postać na karcie”; `tests/e2e/how-it-works.spec.ts:46-53` sprawdza nagłówki i frazy (do aktualizacji). Opisy rodzajów kart: `cards.ts:10-83`.

### 7. „Który nie pasuje”

- Własne ikony: `IconCategory` (zwierzęta, jedzenie, przyroda, kosmos, budowle; bez kształtów) `odd-one-out/icons.ts:7`, 25 ikon po 5 na kategorię, jedna kategoria na ikonę (`:39`), własna „choinka” (`:222`); `generate.ts` i `rules.ts` nie importują `symmetry/`. Ustawienia karty nie mają pola kategorii (`card-settings.ts:48-51`). Nowa pozycja w `OBJECT_CATEGORIES` ani etykieta pory roku nie zmieniają tej karty; „co nie pasuje do zimy” zostaje pomysłem na później (poza #345).

### 8. Precedensy w archiwum (kształt planu)

- GH 115, 118, 124, 198 mają wspólny wzorzec: **faza makiety/pomiaru** (JSON z bitmapami, `check-mockup.mts`, `render-preview.mts`, podglądy SVG/PNG w folderze zmiany) → **bramka akceptacji makiety przez użytkowniczkę** → mechanizm → treść → faza końcowa „PRD i sprawdzenie na wydruku” (US/FR/BL/OQ11 + `npx prettier --check context/foundation/prd.md` + wydruk próbny A4 i szerokość 360 px). Ścieżki: `context/archive/2026-10-30-gh115-non-symetric-shapes/plan.md`, `…gh118-car-bus/plan.md`, `…gh124-more-symetric-shapes/plan.md` (Faza 1 `:40-83` z jawną bramką), `…gh198-shape-category/plan.md` (Faza 1 `:37-93`, Faza 3 `:142-195`); SVG-owe makiety rozmiarów 4×12/6×15/9×24: `context/archive/2026-10-25-template-object-catalog/`.

## Code References

- `src/lib/symmetry/template-format.ts:6-15,42,46-50` — `OBJECT_CATEGORIES`, `categories`, `SymmetryObjectSizes`
- `src/lib/symmetry/templates.ts:32-62` — katalog, `OBJECT_CATEGORY_CHOICES`, `symmetryTemplatesFor`
- `src/lib/symmetry/objects/przyroda.ts:7-131,492-496` (choinka), `zwierzeta.ts:260-380,653-657` (pingwin), `ksztalty.ts:112-256` (chmurka)
- `src/lib/dictation/shapes.ts:16,404-413`, `dictation/generate.ts:60-71,93-126`
- `src/lib/copy-drawing/card.ts:55`, `copy-drawing/generate.ts:15-34`
- `src/lib/card-settings.ts:72-113,138-212`, `last-used.ts:29,38-64,76-82`, `child-profiles.ts:80-98,117,178-184,279-320`
- `src/lib/card-summary.ts:71,90,98,127,152-154`, `sheet-state.ts:101-111`
- `src/components/CategoryChoice.tsx:22-28`, `ProfileCorner.tsx:599-707`, `CharacterChoiceControl.tsx:70-80`
- `src/lib/sheet/character.ts:3-116`
- `src/lib/object-categories.test.ts:22,52-64,66-171`, `symmetry/templates.test.ts:21-55,92-117`, `card-engines.test.ts:39,83-110`, `copy-drawing/generate.test.ts:20-31`, `dictation/shapes.test.ts:26,98-153,174`, `sheet/character.test.ts:19-138`, `sheet/print-contract.test.ts:159-374`, `test-script.test.ts:12-37`
- `src/middleware.ts:1-10`, `src/layouts/Layout.astro:2,12-15,30`, `src/lib/analytics.ts:1,12`, `wrangler.jsonc` (`env.staging`), `src/pages/how-it-works.astro:6-55`

## Architecture Insights

- **Rozdziel „katalog” od „oferty”.** Katalog (wszystkie szablony, wszystkie postacie) musi być pełny przez cały rok: walidacja kart (`copy-drawing/card.ts:55`), odczyt profili (`child-profiles.ts:292-295`), testy i miniatury z niego korzystają. Data zawęża tylko ofertę: co losuje „Wszystkie” (bałwan poza zimą nie wypada), jakie wiersze ma pasek kategorii i lista postaci.
- **Rozwiązanie „dziś” w jednym czystym module** (`seasonFor(date)`, `currentSeason(now)`, wymuszenie z adresu dla hostów nieprodukcyjnych), wstrzykiwany do filtrów i do list; testy podstawiają datę parametrem, e2e `page.clock`/parametrem adresu.
- **Identyfikator ogólny „pora-roku”** parsowany zawsze; konkretny filtr (obiekty z etykietą bieżącej pory) i etykieta „Zima” liczone w jednym resolwerze używanym przez generatory, `CategoryChoice`, `card-summary` i tekst `failureReason`, a klucz bufora dyktanda dostaje konkretną porę.
- **Etykieta pory roku jako osobne pole szablonu/kształtu** (np. `seasons`), obok `categories`; reguła „co najmniej jedna kategoria zwykła lub pora roku” zastępuje `length > 0`. „Zasada minimum” (dość wariantów na każdym poziomie) da się wyrazić istniejącymi progami testowymi, liczonymi dla każdej pory roku, która ma wejść na pasek.
- Wzorzec planu z GH 115–198: makieta + bramka akceptacji **przed** kodowaniem szablonów; mechanizm testowalny osobno od rysunków.

## Historical Context (from prior changes)

- `context/archive/2026-10-30-gh115-non-symetric-shapes/plan.md`, `…gh118-car-bus/plan.md`, `…gh124-more-symetric-shapes/plan.md`, `…gh198-shape-category/plan.md` — wzorzec faz (makieta → mechanizm → treść → PRD i wydruk), opisany wyżej.
- `context/archive/2026-10-25-template-object-catalog/` — SVG-owe makiety rozmiarów 4×12, 6×15, 9×24 i `mockup-drawings.json`.
- `context/foundation/prd.md` (Business Logic „Katalog szablonów obiektów”) — zapowiedź „Sezonowa kategoria (święta, pory roku) … czekają na więcej obiektów”.
- `context/foundation/lessons.md` — wydruk mierzy się osobno w Safari, Chrome iOS i Brave iOS (dotyczy wydruku próbnego nowych obiektów).

## Related Research

- `context/changes/pattern-lines-card/` (S-36) — równolegle zmienia `prd.md` i `glossary.md`; ryzyko konfliktu przy scaleniu zmian dokumentów. Najbliższe wolne numery: **US-31**, **FR-041** (ostatnie to US-30 i FR-040).
- GitHub #343 (WebP 512 px) — osobna zmiana, jeszcze bez folderu w `context/changes/`.

## Open Questions

1. **Czy „Wszystkie” zimą zawiera bałwana i czapkę?** Issue: „pojawia się tylko w swojej porze”; najprostsza i spójna interpretacja to „tak, w zimie wchodzą też do Wszystkich”, ale to decyzja produktowa do potwierdzenia przez użytkowniczkę.
2. **Do jakich zwykłych kategorii należą choinka i pingwin?** Mają je dziś (przyroda, zwierzęta) i zostają w nich cały rok z etykietą zimy — zgodnie z issue. Sanki, łyżwa i rękawiczka (kształty dyktanda) nie mają jeszcze zwykłej kategorii: czy są wyłącznie sezonowe (poza zimą znikają, także z „Wszystkie”), czy np. „Kosmos i maszyny”/„Zwierzęta”? Bałwan i czapka są wyłącznie zimowe (issue).
3. **Zasada minimum dla dyktanda przy małej puli kształtów**: czy próg liczymy na różnych obrysach (≥ 2 jak dziś, czy wyżej) — plan zaproponuje próg, użytkowniczka potwierdza.
4. **Lista postaci na pasku**: czy poza sezonem ma pokazywać też ulubioną profilu i ostatnio użytą (dodatkowy prop w `CharacterChoiceControl`), czy tylko aktualnie wybraną postać paska?
5. **Wymuszenie pory roku na stagingu**: parametr w adresie (np. `?pora=zima`) czytany w przeglądarce; gdzie przechowywać sygnał „to nie produkcja” (atrybut/meta w `Layout.astro` albo porównanie hosta) — rozstrzygnięcie w planie; ma działać na localhost i stagingu, nie na produkcji.
6. **Kolejność zmian względem #343 (WebP)**: grafiki postaci pór roku czekają na właścicielkę; plan zakłada, że mechanizm i obiekty wchodzą bez nich, a wiersze postaci dochodzą po grafice (PNG albo WebP zależnie od stanu #343).
7. **Czy `how-it-works` i `cards.ts` dostają zdanie o porach roku w tej zmianie** (issue: tak, jedno zdanie) — tak, wystarczy nowa sekcja lub zdanie w istniejącej.
