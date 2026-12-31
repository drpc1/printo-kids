<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Sklepik” (S-82)

- **Plan**: context/changes/shop-card/plan.md
- **Scope**: Phase 2 of 4 (commity 9e4e63f5, 09c66af7, f70471c4)
- **Reviewed phases**: 2
- **Date**: 2026-12-31
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warning, 2 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | PASS    |
| Success Criteria    | PASS    |

## Sprawdzone komendy

- `npm test`: 3829 zielonych, 0 czerwonych, 1 pominięty
- `npm run lint`: 0 błędów, 1 ostrzeżenie w starym pliku archiwum (`gh498`, spoza tej zmiany)
- `npm run depcruise`: bez naruszeń
- `npx astro check`: 0 błędów, 0 ostrzeżeń
- `npm run build`: przeszedł

## Co sprawdzono poza testami repo

- 48 000 kart (3000 na każdy z 4 poziomów i 4 walut), liczone osobno od reguł z kodu: suma kupki równa cenie, ceny różne, żadna kupka w swoim rzędzie, nominały z waluty i poziomu, ceny w przedziałach z `towary.mts`. Zero błędów, żadnego wyczerpania prób.
- 81 towarów w `goods.ts` ma te same ceny, rodziny, rysunki i znacznik drobiazgu co `towary.mts`. Dozwolone kupki są identyczne jak w `uklad.mts`. Jedyne ceny bez kupki to 39 i 49 $.
- Odstęp między środkami kropek to 32,5 mm na każdej karcie. Najciaśniejsza wylosowana kupka ma 1,7 mm zapasu w ramce (Poziom 2 w dolarach), pozostałe co najmniej 8 mm. Ramki i rysunki nie wychodzą za margines 10 mm.
- 28 celowych uszkodzeń `card.ts` (kopia poza repo): testy wykryły 27; pozostałe to F1.
- `public/drawings/` ma tylko nowe pliki (116), żaden istniejący się nie zmienił. Obrazki i maski są identyczne jak te w `rysunki/` i `rysunki.data.mts` z zaakceptowanej makiety.
- Wiersz 2.4 (podgląd jak makieta): użytkowniczka potwierdziła 2026-12-31.

## Findings

### F1 — Brak testu dla pojedynczej jedynki na Poziomie 1

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: src/lib/shop/card.test.ts, „5: Level 1 has a single piece worth more than 1”; reguła w src/lib/shop/card.ts:102
- **Detail**: Reguła 5 wymaga pojedynczej sztuki wartej więcej niż 1. Kod to robi dobrze, ale test sprawdza tylko kartę bez żadnej pojedynczej sztuki. Gdy w kodzie zamienić `pile[0] > 1` na `true`, testy reguł zostają zielone, a karta z kupkami 1, 1+1, 1+1+1, 1+1+1+1 przechodzi.
- **Fix**: Dodać do tego testu kartę z cenami 1, 2, 3, 4 (banan, gruszka, rogalik, lody) i samymi jedynkami, z oczekiwanym kodem `no-single-piece`. Sprawdzone: dzisiejszy kod daje ten kod, zepsuty nie daje żadnego.
- **Decision**: FIXED (2026-12-31)

### F2 — Nowy odstęp 32,5 mm jest tylko w `change.md`

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: src/lib/shop/sheet.ts:2, context/changes/shop-card/plan.md („Ustalenia z fazy 1”), src/lib/shop/layout.test.ts
- **Detail**: Komentarz w `sheet.ts` nadal mówi, że wartości pochodzą z makiety zaakceptowanej 2026-12-30, a rysunek, metka i kropki są już inne. Plan nie wspomina o zmianie, choć faza 3 czyta plan. PRD nie podaje milimetrów, więc jest zgodny. Makieta ma stare 24 mm i zostaje jako historia. Test układu wymaga tylko, żeby lewa kropka była na lewo od prawej, więc powrót do ciasnego odstępu nie zapaliłby go na czerwono.
- **Fix**: Poprawić komentarz, dopisać jedną linię do ustaleń w planie i dodać do testu układu odstęp co najmniej 30 mm.
- **Decision**: FIXED (2026-12-31)

### F3 — PRD i glosariusz opisują towary nieaktualnie

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/foundation/prd.md:1763, context/domain/glossary/karty.md:50
- **Detail**: PRD mówi, że „kapelusz albo lody bywają w kilku rodzinach”. Na zaakceptowanej liście obie rzeczy są w jednej rodzinie, a w dwóch jest tylko czapka. Glosariusz mówi, że rysunek towaru jest z katalogu rysunków, a 58 jest tylko dla „Sklepiku”.
- **Fix**: W PRD zmienić przykład na czapkę, w glosariuszu dopisać „albo narysowany tylko dla tej karty”.
- **Decision**: FIXED (2026-12-31)
