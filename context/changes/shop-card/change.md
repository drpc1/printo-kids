---
change_id: shop-card
title: Karta „Sklepik” do druku (S-82)
status: impl_reviewed
created: 2026-12-29
updated: 2026-12-31
issue: 819
archived_at: null
---

## Notes

Karta „Sklepik” do druku (S-82, GitHub 819)

Slice S-82 (M-9, MS-09). Zakres i ryzyko: `context/foundation/roadmap.md`, „S-82: Karta „Sklepik””. Szkice: `context/changes/new-cards-mockups/sklepik-latwy.png` i `sklepik-trudny.png`.

Rozstrzygnięcia: `frame.md` (dla kogo jest karta) i `plan-brief.md` (tabela decyzji), 2026-12-29.

Faza 1 (2026-12-30): `makieta.pdf` (cztery poziomy w złotych bez kolorów i w kolorach, próbki w euro, dolarach i funtach) i `cennik.pdf` (48 towarów z cieniami i przedziałami cen w czterech walutach). Zasady w PRD: US-57, US-58, FR-070, FR-071, „Karta „Sklepik””, Open Questions 34.

Do oceny na wydruku:

- ceny z `towary.mts` to szacunki, bez sprawdzania w sklepach;
- bez kolorów trudno poznać linijkę, klej, gumkę i książkę, a obie piłki to samo czarne koło;
- ceny 39 i 49 $ nie mają kupki, która mieści się w ramce, więc nie występują;
- metka pisze walutę po liczbie („5 $”, „5 £”), a po angielsku pisze się „$5”, „£5”; w aplikacji zapis zależy od języka strony.

Rysunki (2026-12-30): użytkowniczka po obejrzeniu makiety zauważyła, że towary mieszają style. Z 111 rysunków listy 22 są w nowym stylu (`styl-1.png`). Do narysowania w Gemini jest 31 według `prompty-gemini.md`. Linijka i gumka dostają zamienniki (ekierka, pudełko kredek), niczego nie usuwamy bez podmiany. Po arkuszach: wycięcie, kolor i cień do akceptacji, potem nowa lista towarów, makieta i cennik.

Arkusze przyszły 2026-12-30 (`arkusze/`). Wycięte rysunki i cienie są w `rysunki/`, maski w `rysunki.data.mts`; makieta i cennik są przerysowane. Lista ma 49 towarów (doszedł wóz strażacki). Do poprawki: kredki (`prompty-gemini.md`, „Poprawka”).

Po akceptacji, w fazie 2: `node scripts/shadows-cutout.mjs context/changes/shop-card/arkusze sklepik` zapisuje rysunki do `public/drawings/`, a maski do `src/lib/shop/pictures.data.ts`. Nowe rysunki są tylko w „Sklepiku”; plan zakładał sam katalog `src/lib/drawings/`.

Więcej towarów (użytkowniczka, 2026-12-30): druga partia 24 rysunków (`prompty-gemini.md`, arkusze 5–7: piekarnia i słodycze, zabawki, ubrania). Bez generowania dochodzą z katalogu spodnie, sukienka, czapka, filiżanka i dzbanek. Towary zostają wymieszane, bez wyboru sklepu: w złotych na Poziomie 1 mieści się jedna zabawka i żadne ubranie, a na Poziomie 4 nic spożywczego.

Druga partia przyszła 2026-12-30: kredki poprawione, 24 nowe rysunki wycięte (razem 55 w `rysunki/`), lista ma 78 towarów. Aktualne pliki do druku to `makieta-v2.pdf` i `cennik-v2.pdf`; pliki bez „v2” są nieaktualne. Hulajnoga i kurtka są w złotych droższe niż 50 zł, więc pojawiają się tylko w euro, dolarach i funtach (Poziom 4). Beżowa czapka z „Cieni” ustąpiła nowej niebieskiej.

Użytkowniczka zaakceptowała makietę, ceny i zasady w PRD 2026-12-30, razem z zapisem ceny zależnym od języka strony. Co to zmienia w fazach 2–4: `plan.md`, „Ustalenia z fazy 1”.

Po akceptacji użytkowniczka dołożyła trzy pluszaki: kapibarę, leniwca i pandę (`arkusze/pluszaki.webp`, rodzina `pluszaki`). Lista ma 81 towarów, a rysunków tylko dla „Sklepiku” jest 58.

Po scaleniu `main` (2026-12-31) kurtka „Sklepiku” nazywa się `kurtka-zimowa-2`, bo `kurtka-2` to już inny rysunek w `public/drawings/`.

Faza 2 (2026-12-31): logika karty w `src/lib/shop/`. Rodzaj `sklepik` jest w silniku rzutowany na `CardKindId`, jak w „Cieniach”; faza 3 dopisuje go do `CARD_KINDS` i usuwa rzutowanie (`engine.ts`). Obie czapki mają `id` „czapka”, więc towar szuka się po rysunku (`goodOfPicture`). Podgląd z generatora: `podglad.mts` (`podglad-*.png`, `podglad.pdf`).

Po podglądzie z generatora (2026-12-31) użytkowniczka uznała, że na łączenie kropek jest mało miejsca: towar i metka przesunęły się w lewo, rysunek ma najwyżej 38 mm zamiast 42, odstęp między kropkami urósł z 24 do 32,5 mm. Kupki bez zmian. Obowiązują wartości z `src/lib/shop/sheet.ts`, nie z makiety.
