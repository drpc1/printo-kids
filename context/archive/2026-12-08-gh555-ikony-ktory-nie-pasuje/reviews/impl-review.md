<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: „Który nie pasuje”: nowe ikony kategorii

- **Plan**: context/changes/gh555-ikony-ktory-nie-pasuje/plan.md
- **Scope**: Full plan
- **Reviewed phases**: 1, 2, 3
- **Date**: 2026-12-10
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warnings, 5 observations (triage: F1, F2, F4 fixed; F3, F5, F6 skipped)

Otwarte punkty Progress (poza przeglądem): 2.6 (sprawdzenie stron przez użytkowniczkę), 3.2 (e2e w CI, `workerd.exe` zablokowany lokalnie), 3.3 (wydruk próbny po merge).

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | PASS    |
| Architecture        | PASS    |
| Pattern Consistency | WARNING |
| Success Criteria    | WARNING |

## Findings

### F1 — Rower pogrubiony po zatwierdzeniu makiety

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: context/changes/gh555-ikony-ktory-nie-pasuje/icons-traced.json (rower), preview-rower.png
- **Detail**: Użytkowniczka zatwierdziła makietę (p1) z rowerem bez pogrubienia, bo zapis `edit` stał w złym miejscu skryptu. W p2 naprawiłam skrypt i rower w katalogu jest pogrubiony (współrzędne ok. 0,4 jednostki; plan zakładał pogrubienie). Podgląd `preview-rower.png` (stary nad nowym) powstał w p2 i użytkowniczka go nie widziała.
- **Fix**: Pokazać `preview-rower.png` użytkowniczce przed PR (wiersz 2.6) i w razie sprzeciwu wrócić do wersji z p1.
- **Decision**: FIXED — rower wrócił do wersji z zatwierdzonej makiety (pogrubienie odrzucone przez użytkowniczkę); skrypt śledzenia bez `edit` dla roweru

### F2 — Test źródeł rendererów używa ścieżek względem cwd

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/lib/odd-one-out/icons.test.ts (test evenodd, ok. linii 179-197)
- **Detail**: Test czyta `src/components/...` i `scripts/build-thumbnails.mjs` jako ścieżki względne od cwd, a `src/lib/sheet/print-contract.test.ts` rozwiązuje je od `repoRoot` przez `import.meta.url`. Działa z korzenia repo (`npm test`); filtruje też po dokładnych fragmentach źródła.
- **Fix**: Użyć tego samego wzorca `repoRoot` co `print-contract.test.ts`.
- **Decision**: FIXED — test czyta źródła od `repoRoot`

### F3 — Skrypt makiety ma ścieżkę `C:/Users/agapp/tmp-trace`

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: context/changes/gh555-ikony-ktory-nie-pasuje/trace-icons.mts:5,12,19
- **Detail**: Skrypt spoza produktu (lint go pomija) ma na sztywno katalog `potrace` poza repo. Nagłówek już mówi, że `potrace` leży poza repo.
- **Fix**: Opcjonalnie czytać ścieżkę ze zmiennej środowiskowej; można pominąć.
- **Decision**: SKIPPED — skrypt makiety poza produktem

### F4 — Ścieżki z wypełnieniem bez zamykającego `Z`

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: src/lib/odd-one-out/icons/types.ts, icons.test.ts (`reach`)
- **Detail**: Większość prześledzonych ścieżek nie kończy się `Z`; wypełnienie domyka je niejawnie, dziury `evenodd` działają. Komentarz w typach mówi „Absolute M, L, Q, C, A and Z only”, a `reach()` nie sprawdza domknięcia i nie czyta liczb typu `.5` (dane takich nie mają).
- **Fix**: Dopisać w `types.ts`, że wypełnione podścieżki mogą być otwarte.
- **Decision**: FIXED — komentarz w `types.ts`: wypełnione podścieżki mogą być otwarte

### F5 — `banan` zawyża swoją wysokość w „Od najmniejszego”

- **Severity**: 💡 OBSERVATION
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Architecture
- **Location**: src/lib/odd-one-out/icons/jedzenie.ts (banan), src/lib/size-order/layout.ts (`iconBounds`)
- **Detail**: Punkt kontrolny krzywej Q banana (y=112) daje `iconBounds` y1=112, choć ink sięga ok. y=71, więc karta „Od najmniejszego” traktuje banana jako wyższego o ok. 40 jednostek. Istniało przed tą zmianą (ab65c850) i nie jest jej skutkiem.
- **Fix**: Poza zakresem: osobno przerobić banana (ścieżka prześledzona albo podział krzywej).
- **Decision**: SKIPPED — pre-istniejące, poza zakresem GH 555 B

### F6 — Plan wymienia `.cjs`, pliki są `.mts`

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Adherence
- **Location**: context/changes/gh555-ikony-ktory-nie-pasuje/plan.md (Faza 1: nazwy skryptów i polecenia `node ...cjs`)
- **Detail**: Skrypty są `.mts` (zgodnie z precedensem repo), polecenia weryfikacji w planie mówią o `.cjs`. Treść zgodna z planem.
- **Fix**: Zostawić (opis historyczny planu, kroki i tytuły Progress są niezmienne).
- **Decision**: SKIPPED — historyczny opis planu
