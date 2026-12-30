---
change_id: replace-simple-icons
title: Rysunki zamiast 60 prostych ikon w Od najmniejszego i Który nie pasuje
status: archived
created: 2026-12-29
updated: 2026-12-30
issue: null
archived_at: 2026-12-30T22:28:27Z
---

## Notes

Użytkowniczce nie podobają się proste, jednokolorowe ikony („Od najmniejszego” maluje całą ikonę kredką rzędu,
„Który nie pasuje” rysuje ją w stałych kolorach). Decyzje z 2026-12-29:

- Żadna ikona nie znika bez zamiennika; podmiana wszystkich 60 naraz, gdy będzie komplet.
- 40 ikon ma zamiennik wśród obecnych rysunków; pary z `zamienniki.ts` i `zamienniki.png` zatwierdzone.
- 20 brakujących rysunków powstało w Gemini według `prompty-gemini.md` (wzór stylu: arkusz warzyw z
  `redraw-flat-pictures`). Arkusze są w `arkusze/`, wycięte przez `scripts/shadows-cutout.mjs`, grupa „ikony”;
  do akceptacji w `do-akceptacji.png`.

- 20 rysunków zaakceptowanych. Czarne sylwetki bloku, iglo, sera i pisanki mają białe szczegóły
  (`SHADOW_DETAILS` w `scripts/shadows-cutout.mjs`), bo sam ich obrys trudno nazwać.

Stan: obie karty używają rysunków. „Ikona” to teraz jedna z 60 codziennych rzeczy wskazująca rysunek
(`src/lib/odd-one-out/icons.ts`). „Policz” i „Cienie” bez zmian. Zrzuty kart (`karty.mts`): `od-najmniejszego.png`,
`ktory-nie-pasuje.png`. Na Poziomie trudnym „Od najmniejszego” nie ma żółwia, auta, samolotu, UFO ani autobusu, bo są
za szerokie na widoczny krok wielkości. Do zrobienia: próbny wydruk.
