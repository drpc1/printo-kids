<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Karta „Sklepik” (S-82)

- **Plan**: context/changes/shop-card/plan.md
- **Scope**: Phase 3 of 4 (commity 36ecf4e9, bcb9a6ed)
- **Reviewed phases**: 3
- **Date**: 2026-12-31
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 4 observations

Przegląd zrobiła ta sama sesja, która napisała kod, bez osobnych agentów. To słabsze sprawdzenie niż świeże oko.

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

- `npm test`: 3854 zielone, 0 czerwonych, 1 pominięty
- `npm run lint`: 0 błędów
- `npm run depcruise`: bez naruszeń
- `npx astro check`: 0 błędów
- `npm run build`: przeszedł
- E2E (cztery projekty Chromium, port 4399): 2355 zielonych, 0 czerwonych (całość, po poprawkach angielskich speców)
- `npm run smoke`: przeszedł

Celowe zepsucie kodu (pominięte przy implementacji, zrobione teraz): brak domyślnej waluty „Sklepiku”, brak znaku waluty w podsumowaniu profilu i zła wysokość druku. Za każdym razem testy zrobiły się czerwone, a pliki wróciły do wersji z commita.

Punkty ręczne 3.5–3.7 czekają na użytkowniczkę.

## Findings

### F1 — „Złoty” w opisie po niemiecku i francusku inaczej niż na pasku

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/i18n/messages/de/pages.ts, src/i18n/messages/fr/pages.ts (`card.sklepik.description`)
- **Detail**: Nowy opis pisze „Złoty” i „le złoty”. Te języki wszędzie indziej piszą „Zloty” i „zloty” (nazwy walut i opis „Kto ma więcej”).
- **Fix**: Zmienić na „Zloty” i „le zloty”.
- **Decision**: FIXED (2026-12-31)

### F2 — Arkusz dla tłumacza nie wie, że ceny są też w „Sklepiku”

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: scripts/translation-review.mjs, `pageOf`, przypadki `money` i `currency`
- **Detail**: Skrypt podaje dla `money.*` i `currency.*` tylko stronę „Kto ma więcej”. Te same teksty są teraz na metkach i na pasku „Sklepiku”.
- **Fix**: `paths("pieniadze", "sklepik")`.
- **Decision**: FIXED (2026-12-31)

### F3 — Kształt metki jest zapisany dwa razy

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/components/ShopSheet.tsx (`tagPath`), scripts/build-thumbnails.mjs (sekcja „Shop card”)
- **Detail**: Ta sama ścieżka SVG jest w arkuszu i w miniaturze. Po zmianie metki w fazie 4 miniatura mogłaby zostać ze starym kształtem.
- **Fix**: Przenieść `tagPath` do `src/lib/shop/layout.ts` i użyć w obu miejscach.
- **Decision**: FIXED (2026-12-31)

### F4 — Test telefonu nie sprawdza rogu profilu

- **Severity**: 👁️ OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: tests/e2e/shop.spec.ts, „Generuj and Drukuj do not cover each other…”
- **Detail**: Testy innych kart sprawdzają też przycisk „Profil”. Ten spec tylko Generuj i Drukuj (tyle wymagał plan).
- **Fix**: Dodać „Profil” do sprawdzanych przycisków.
- **Decision**: FIXED (2026-12-31)
