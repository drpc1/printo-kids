---
date: 2026-11-28T00:56:00+0100
researcher: Claude Sonnet 5.5
git_commit: 85dc40dfe58587b5adb223eb3e4df96ec822cf34
branch: claude/test-plan-m7
repository: printo-kids
topic: "Jak dodać nowe rodziny póz Poziomu 4 karty Cienie (koty, stracharze, bałwanki, rakiety)"
tags: [research, codebase, shadows, pozy]
status: complete
last_updated: 2026-11-28
last_updated_by: Claude Sonnet 5.5
---

# Research: nowe rodziny póz Poziomu 4 karty Cienie

## Research Question

Co w kodzie karty „Cienie” trzeba wiedzieć i zmienić, żeby dodać do Poziomu 4 rodziny póz z arkuszy użytkowniczki: koty, stracharze, bałwanki, rakiety.

## Summary

- Rodzina póz nie jest zbiorem 8 narysowanych obrazków, tylko jedną funkcją rysującą z trzema szczegółami obrysu po dwa stany (2×2×2 = 8 póz): `POSE_DEFINITIONS` i `poses()` w `src/lib/shadows/pictures/pozy.ts`. Arkusze 3×3 użytkowniczki (inne rysunki, nie warianty jednej bazy) mogą więc być tylko wzorem wyglądu; każdą rodzinę trzeba zaprojektować jako bazę i trzy przełączniki.
- Dodanie rodziny to jeden wpis w `POSE_DEFINITIONS`: generator (`generate.ts:28-33`), reguła karty (`card.ts`, `familiesFit`) i `families.ts` biorą rodziny z `POSE_FAMILIES` bez zmian w kodzie. W tej inspekcji jedyny test zależny od liczby rodzin to `pictures.test.ts:78` (`SHADOW_POSE_FAMILIES.length === 5`).
- Poziom 4 losuje jedną rodzinę z listy, więc po dodaniu czterech rodzin każda z dziewięciu ma równą szansę.
- Arkusz kotów dubluje istniejącą rodzinę `kot`; wymaga decyzji (patrz Open Questions).

## Detailed Findings

### Format rodziny i obrazka

- Obrazek to lista kształtów w pudełku 100×100; ścieżki tylko `M L H V C Q Z`; kształt z `detail: true` leży w obrysie i nie wchodzi do cienia (`picture-format.ts:1-5,50-57`).
- Paleta ma 23 nazwane kolory (`picture-format.ts:8-32`), każdy jako token `--picture-<name>` w `src/styles/global.css`; kolor nie wpływa na cień (cień to wszystkie kształty bez detali, `raster.ts`, `shadowMask`).
- `ShadowFamilyKind` ma wartość `"pozy"` (`picture-format.ts:77`).

### Jak działają pozy

- Definicja: `id`, `label`, nazwy trzech szczegółów, stany i `draw(a, b, c)` (`pozy.ts:16-24`). Pięć definicji: kot, pies, królik, ptak, miś (`pozy.ts:30-`).
- `poses()` składa osiem obrazków `<id>-<abc>` z bitów stanów (`pozy.ts:167-177`); `POSE_FAMILIES` mapuje definicje na rodziny `kind: "pozy"`.
- Komentarz w pliku wymaga, żeby każdy szczegół zmieniał się po jednej stronie rzeczy, bo inaczej pozy byłyby swoimi odbiciami (`pozy.ts:1-3`).

### Reguły i progi

- Poziom 4: 6 par, `familyRule: "pozy"`, pole 35 mm, próg różnicy cieni 0,025 (`levels.ts:64-73`; stała `levels.ts:29`). Próg to |A xor B| / |A or B| na masce 64×64 (`raster.ts`).
- Generator losuje jedną rodzinę z `SHADOW_POSE_FAMILIES`, tasuje jej obrazki i bierze 6 (`generate.ts:28-36`). Karta jest odrzucana, jeśli dwa wybrane cienie są bliżej niż próg (`card.ts`, `shadows-too-similar`).
- `familiesFit`: poziomy 1 (`dowolne`) wykluczają rodziny `pozy`; Poziom 4 wymaga jednej rodziny rodzaju `pozy` (`card.ts`).
- Test katalogu `pictures.test.ts:78-112`: dokładnie 5 rodzin, po 8 pozy, unikalne id, każde dwie pozy rodziny różnią się co najmniej o próg Poziomu 4, a odbicie żadnej nie jest bliższe niż próg innej pozie. Test sprawdza wszystkie 28 par rodziny, a generator tylko wybrane 6.
- Test 0,08 dla całego katalogu obejmuje `SHADOW_PICTURES` (rodziny poziomów 1–3), nie pozy (`pictures.test.ts:65-75`).

### Wnioski dla poszczególnych arkuszy (wnioskowanie z obrazów, nie z kodu)

- **Bałwanki**: ta sama baza (trzy kule, nos, guziki), różnice w czapce (cylinder, garnek, czapka z pomponem), rękach i miotle. Trzy kandydaci na przełączniki: czapka, prawa ręka, miotła/łopata. W środkowym wierszu arkusza bałwanki się stykają (jako wzór trzeba je rozdzielić).
- **Rakiety**: baza z oknem; płomień, boczne silniki i antena to osobne stany. Rakieta jest symetryczna, więc szczegół po jednej stronie albo przechylenie dają odbicie w zbiorze, jeśli dwa przełączniki działają po przeciwnych stronach.
- **Stracharze**: baza z krzyżem, rękami i kapeluszem; przełączniki: kapelusz, ręka (rozłożona/machająca/widły), wrona na ramieniu. Wrona na ramieniu jest osobną plamą tylko jeśli dotyka obrysu.
- **Koty**: arkusz pokazuje różne koty w różnych postawach (siedzi, idzie, skacze, myje łapę), nie jedną bazę z trzema przełącznikami; ma też psa (do usunięcia). Rodzina `kot` już jest w katalogu (`pozy.ts`, `id: "kot"`).

### Miejsca poza katalogiem do sprawdzenia przy planie

- Opis Poziomu 4 w PRD (US-42, Business Logic „Pozy”) wylicza „kot, pies, królik, ptak, miś” jako startową listę (`context/foundation/prd.md`); nowe rodziny wymagają aktualizacji tego akapitu i Open Questions 22.
- W kodzie poza `src/lib/shadows` nie znaleziono odwołań do `POSE_*` (grep po `src`, rozszerzenia ts, tsx, astro); teksty UI i testy e2e nie były czytane.
- Archiwalne makiety: `context/archive/2026-11-22-shadows-poses-level/poses.mts` i `render.mts` renderują arkusz póz do SVG/PNG i nadają się jako narzędzie makiety (nie uruchamiane w tej inspekcji).

## Code References

- `src/lib/shadows/pictures/pozy.ts:1-24` - kontrakt definicji pozy i komentarz o jednej stronie
- `src/lib/shadows/pictures/pozy.ts:167-187` - `poses()` i `POSE_FAMILIES`
- `src/lib/shadows/families.ts:28-34` - `SHADOW_POSE_FAMILIES`, `SHADOW_POSE_PICTURES`
- `src/lib/shadows/generate.ts:21-37` - losowanie rodziny i 6 póz
- `src/lib/shadows/card.ts` - `familiesFit`, `shadows-too-similar`
- `src/lib/shadows/levels.ts:25-29,64-73` - Poziom 4 i próg 0,025
- `src/lib/shadows/pictures.test.ts:77-112` - testy rodzin póz (m.in. liczba rodzin = 5)
- `src/lib/shadows/picture-format.ts:8-85` - paleta, format, `ShadowFamilyKind`

## Architecture Insights

- Pozy są procedurami, nie bitmapami: nowe rodziny kosztują projekt trzech przełączników na rodzinę, nie osiem rysunków.
- Cień zależy tylko od kształtów bez `detail`, więc kolory z arkuszy nie są potrzebne do poprawności; paleta służy rysunkowi na ekranie i wydruku.
- Profile i ostatnie parametry pamiętają tylko poziom Cieni (`levelId`), nie obrazki, więc nowe rodziny nie wymagają migracji danych (wniosek z `ShadowsCard` w `card.ts` i planu archiwalnego: „migracja danych poza zakresem”).

## Historical Context (from prior changes)

- `context/archive/2026-11-22-shadows-poses-level/plan-brief.md` - decyzje: Poziom 4 z pozami, osobna lista `SHADOW_POSE_FAMILIES`, próg 0,025 z potwierdzeniem na wydruku (OQ 22), brak odbić.
- `context/archive/2026-11-20-shadows-card/` - karta „Cienie”, katalog i poziomy 1–3.

## Related Research

Nie dotyczy (w archiwum nie czytano `research.md` tych zmian).

## Open Questions

1. Koty: pominąć arkusz (rodzina `kot` już jest), zaprojektować drugą rodzinę kotów z innymi trzema szczegółami, czy zastąpić obecną? Decyzja użytkowniczki.
2. Dla każdej rodziny: które trzy szczegóły stają się przełącznikami (propozycje wyżej to wnioski z obrazów).
3. Czy tylko rodziny pozy z arkuszy, czy też zmiana tekstów PRD i „Jak to działa” (nie sprawdzono, co mówią teksty o kocie, psie itd.)?
4. Czy próg 0,025 przepuści szczegóły bałwanka i rakiety (płomień, antena to małe plamy); sprawdza to test katalogu, więc wynik poznamy dopiero przy makiecie.

## Follow-up 2026-11-28: korekta (użytkowniczka)

Poprzednie wnioski o „bazie i trzech przełącznikach” były za wąskie. `ShadowFamily.pictures` (`picture-format.ts:79-85`) to zwykła lista obrazków, a warunki Poziomu 4 to: 8 obrazków w rodzinie, każde dwa różnią się co najmniej o 0,025, odbicie żadnego nie jest bliższe niż próg innemu (`pictures.test.ts:77-112`). Procedura 3×2 w `pozy.ts` to tylko sposób, w jaki powstały obecne rodziny. Nowe rodziny mogą być listą 8 osobno narysowanych póz wprost z arkuszy użytkowniczki (decyzja: koty = 8 kotów z arkusza po usunięciu psa, jako druga rodzina obok `kot`).

Decyzje po rozmowie: najpierw makieta do akceptacji, potem kod; jeden PR z czterema rodzinami.

## Follow-up 2026-11-28 (2): obrazki rastrowe

Wektorowe przerysowanie arkuszy odrzuciła użytkowniczka (makieta zbyt uproszczona). Plan v2 używa oryginałów jako PNG z przezroczystym tłem; cień to czarna kopia, a porównanie cieni liczy się z maski 64×64 z kanału alfa (`shadowMask`, `raster.ts:160-176`, można rozszerzyć o obrazek rastrowy bez zmiany progu). Precedens rastrowych obrazków na karcie: `src/lib/money/colors.ts`, wczytywanie z góry w `MoneyGenerator.tsx:57`. Rysowanie obrazka: `ShadowsSheet.tsx:78-110`. Arkusz kotów ma 6 kotów i psa (pies odpada), więc rodzina kotów startuje z 6 pozami.
